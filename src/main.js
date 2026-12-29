import { bodies, lenses, films, shutters, apertures, byId, lensesFor } from './catalog.js';
import { addPhoto, getPhotos, getPhoto, removePhoto, clearPhotos, savePendingHalf, getPendingHalf, clearPendingHalf, readPreferences, writePreferences, updatePhoto } from './storage.js';
import { developFrame, halfPortrait, joinHalfFrames, rawFrame, canvasBlob, loadImage, blendExposures, renderLivePreview } from './image-engine.js';

const $=selector=>document.querySelector(selector);
const els={video:$('#cameraVideo'),preview:$('#previewCanvas'),viewfinder:$('#viewfinder'),placeholder:$('#cameraPlaceholder'),body:$('#bodySelect'),lens:$('#lensSelect'),film:$('#filmSelect'),shutter:$('#shutterSlider'),shutterValue:$('#shutterValue'),aperture:$('#apertureSlider'),apertureValue:$('#apertureValue'),iso:$('#isoSlider'),isoValue:$('#isoValue'),ev:$('#exposureSlider'),evValue:$('#exposureValue'),advanced:$('#advancedPanel'),shutterButton:$('#shutterButton'),wind:$('#windButton'),switchCamera:$('#switchCameraButton'),cameraState:$('#cameraState'),frameMask:$('#frameMask'),gearSummary:$('#gearSummary'),meter:$('#meterPill'),mechanicalMeter:$('#mechanicalMeter'),meterNeedle:$('#meterNeedle'),meterReading:$('#meterReading'),meterAperture:$('#meterAperture'),meterShutter:$('#meterShutter'),rangefinderMeter:$('#rangefinderMeter'),rfFocalReadout:$('#rfFocalReadout'),compactShutter:$('#compactShutter'),compactIso:$('#compactIso'),grid:$('#photoGrid'),empty:$('#emptyState'),rollCount:$('#rollCount'),toast:$('#toast'),input:$('#photoInput'),editPreview:$('#editPreview'),guide:$('#guideDialog')};
const defaults={bodyId:'nikon-fm2',lensId:'nikkor-50-14',filmId:'portra-400',iso:400,shutter:'1/125',aperture:'f/2.8',ev:0,timer:0,dateStamp:true,frameBorder:false,facing:'environment',sensor:'automatic'};
const state={...defaults,...readPreferences(),stream:null,roll:[],latestId:null,selectedPhoto:null,adjustments:{exposure:0,warmth:0,fade:0,grain:0},windRequired:false,halfPending:null,multipleFrame:null,multipleExposure:false,dofPreview:false,aeLock:null,cameraFacing:'environment'};
let toastTimer=0,cameraStartPromise=null,cameraRequestId=0;state.cameraFacing=readPreferences().facing||'environment';let rollUrls=[];let previewURL=null,previewRAF=0,lastPreviewFrame=0,lastMeterFrame=0,meterCanvas=null,viewerURL=null,viewerPhotoId=null,viewerIndex=0,viewerZoom=1;
function toast(message){els.toast.textContent=message;els.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>els.toast.classList.remove('show'),2400);}
function body(){return byId(bodies,state.bodyId)}function film(){return byId(films,state.filmId)}function focalLength(){return Number((lenses.find(x=>x.id===state.lensId)?.name.match(/(\d{2,3})mm/i)||[])[1]||50)}
// Convert body formats to 35mm-equivalent focal length, then scale from the 28mm phone-wide baseline.
function lensZoom(){const selected=body(),equivalentFactor=selected.id==='hasselblad-500cm'?.55:selected.halfFrame?1.44:1;return Math.max(1,Math.min(2,focalLength()*equivalentFactor/28))}
function persist(){writePreferences({bodyId:state.bodyId,lensId:state.lensId,filmId:state.filmId,iso:state.iso,shutter:state.shutter,aperture:state.aperture,ev:state.ev,timer:state.timer,dateStamp:state.dateStamp,frameBorder:state.frameBorder,sensor:state.sensor,facing:state.cameraFacing});}
function optionList(select,items,current,label){select.replaceChildren(...items.map(item=>{const option=document.createElement('option');option.value=item.id||item;option.textContent=label?label(item):item.name;return option;}));select.value=current;}
function setDial(slider,valueLabel,items,current){const index=Math.max(0,items.indexOf(current));slider.min=0;slider.max=items.length-1;slider.value=index;valueLabel.textContent=items[index];paintDial(slider);}
function paintDial(slider){const max=Number(slider.max)||1;slider.style.setProperty('--dial-fill',`${Number(slider.value)/max*100}%`);}
function initSelectors(){
  optionList(els.body,bodies,state.bodyId,item=>item.name);
  optionList(els.film,films,state.filmId,item=>`${item.name} · ${item.iso}`);
  setLensOptions();els.iso.value=state.iso;els.isoValue.textContent=state.iso;setDial(els.shutter,els.shutterValue,shutters,state.shutter);setDial(els.aperture,els.apertureValue,apertures,state.aperture);els.ev.value=state.ev;$('#exposureValue').textContent=`${Number(state.ev)>0?'+':''}${Number(state.ev).toFixed(1)} EV`;
  $('#timerSelect').value=state.timer;$('#dateStampToggle').checked=state.dateStamp;$('#frameBorderToggle').checked=state.frameBorder;
  const pending=getPendingHalf();pending.then(row=>{state.halfPending=row||null;if(row){state.windRequired=true;els.wind.classList.add('needs-wind');toast('Half Frame 1 of 2 is waiting in your roll.');}});
  updateGear();
}
function setLensOptions(){const compatible=lensesFor(body());optionList(els.lens,compatible,compatible.some(item=>item.id===state.lensId)?state.lensId:body().lens,item=>item.name);state.lensId=els.lens.value;}
function updateFinder(){const selected=body();els.viewfinder.dataset.finder=selected.finder||'compact';els.viewfinder.dataset.body=selected.id;els.mechanicalMeter.hidden=selected.metering!=='needle';els.rangefinderMeter.hidden=selected.metering!=='led';els.rfFocalReadout.textContent=`${focalLength()}mm · ${selected.id==='leica-m6'?'0.72×':'0.77×'}`;els.compactShutter.textContent=state.shutter;els.compactIso.textContent=`ISO ${state.iso}`;updateMechanicalMeter();}
function updateMechanicalMeter(){
  els.meterAperture.textContent=state.aperture;els.meterShutter.textContent=state.shutter;
  if(!state.stream||els.video.readyState<2){els.meterReading.textContent='— EV';els.meterNeedle.style.left='50%';els.rangefinderMeter.dataset.state='ok';return;}
  if(!meterCanvas){meterCanvas=document.createElement('canvas');meterCanvas.width=24;meterCanvas.height=18;}
  const ctx=meterCanvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(els.video,0,0,24,18);const pixels=ctx.getImageData(0,0,24,18).data;let total=0;
  for(let i=0;i<pixels.length;i+=4)total+=(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2])/255;
  const sceneEV=Math.log2(Math.max(.02,total/(pixels.length/4))/.18),shutter=state.shutter==='B'?2:state.shutter.endsWith('s')?Number(state.shutter.replace('s','')):1/(Number(state.shutter.split('/')[1])||125),fNum=Number(state.aperture.replace('f/',''))||2.8;
  const settingsEV=Math.log2(Math.max(25,Number(state.iso)||film().iso)/film().iso)+Math.log2(Math.max(.0001,shutter)/(1/125))+2*Math.log2(2.8/fNum)+Number(state.ev||0),offset=Math.max(-2,Math.min(2,sceneEV+settingsEV));
  els.meterNeedle.style.left=`${50-offset*20}%`;els.meterReading.textContent=`${offset>0?'+':''}${offset.toFixed(1)} EV`;els.rangefinderMeter.dataset.state=Math.abs(offset)<.35?'ok':offset<0?'under':'over';
}
function updateExposureSummary(){const shutter=$('#cameraShutterReadout'),aperture=$('#cameraApertureReadout'),iso=$('#cameraIsoReadout'),ev=$('#cameraEvReadout');if(!shutter)return;shutter.textContent=state.shutter;aperture.textContent=state.aperture;iso.textContent=state.iso;ev.textContent=`${Number(state.ev)>0?'+':''}${Number(state.ev).toFixed(1)}`;}
function updateGear(){const b=body(),l=lenses.find(x=>x.id===state.lensId)||lenses[0],f=film(),zoom='scale('+lensZoom()+')';els.video.style.transform=zoom;els.preview.style.transform=zoom;els.gearSummary.textContent=`${b.name} · ${l.name.replace(/^(Nikkor|Canon FD|Summicron-M|Zeiss|SMC Pentax|Zuiko|Rokkor|F.Zuiko|Fujinon) /,'')} · ${f.name.replace(/^(Kodak|Fujifilm|Fujicolor|CineStill|Ilford) /,'')}`;els.frameMask.classList.remove('active');els.cameraState.textContent=state.stream?(state.halfPending?'HALF FRAME · 2/2 NEXT':'LIVE VIEW'):'';els.meter.textContent=`EV ${Number(state.ev)>0?'+':''}${Number(state.ev).toFixed(1)} EV`;els.meter.style.color=f.bw?'#dfe2e3':'var(--gold)';updateFinder();updateExposureSummary();if(state.stream&&els.video.readyState>=2)renderLivePreview(els.video,els.preview,{...settings(),adjust:{...state.adjustments,frameBorder:state.frameBorder}});persist();}
function fillGear(){setLensOptions();els.lens.value=state.lensId;updateGear();}
function switchScreen(name){
  document.querySelectorAll('.screen').forEach(screen=>screen.classList.toggle('active',screen.id===`${name}Screen`));
  document.querySelectorAll('.nav-button').forEach(button=>button.classList.toggle('active',button.dataset.screen===name));
  if(name!=='camera')stopCamera();else startCamera();
  if(name==='lab')renderRoll();
}
async function startCamera(){
  if(state.stream)return;
  if(cameraStartPromise)return cameraStartPromise;
  if(!navigator.mediaDevices?.getUserMedia){toast('Camera needs HTTPS or the installed app.');return;}
  const requestId=++cameraRequestId;
  cameraStartPromise=(async()=>{let stream=null;try{
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:state.cameraFacing},width:{ideal:1920},height:{ideal:1440}}});
    if(requestId!==cameraRequestId||document.hidden||!$('#cameraScreen').classList.contains('active')){stream.getTracks().forEach(track=>track.stop());return;}
    state.stream=stream;els.video.srcObject=stream;await els.video.play();
    if(requestId!==cameraRequestId||state.stream!==stream){stream.getTracks().forEach(track=>track.stop());return;}
    els.video.hidden=false;els.preview.hidden=true;els.viewfinder.classList.add('is-live');els.cameraState.textContent=state.halfPending?'HALF FRAME · 2/2 NEXT':'LIVE VIEW';startLivePreview();
    const track=stream.getVideoTracks()[0];const capabilities=track.getCapabilities?.();
    if(capabilities?.exposureCompensation){try{await track.applyConstraints({advanced:[{exposureCompensation:Number(state.ev)}]});}catch{}}
  }catch(error){stream?.getTracks().forEach(track=>track.stop());if(state.stream===stream)state.stream=null;els.video.srcObject=null;els.cameraState.textContent='';if(requestId===cameraRequestId)toast(error.name==='NotAllowedError'?'Allow camera access to use the viewfinder.':'Could not open camera. Check that it is not being used by another app.');}finally{cameraStartPromise=null;if(requestId!==cameraRequestId&&!document.hidden&&$('#cameraScreen').classList.contains('active')&&!state.stream)queueMicrotask(()=>void startCamera());}})();
  return cameraStartPromise;
}
function startLivePreview(){cancelAnimationFrame(previewRAF);lastPreviewFrame=0;lastMeterFrame=0;let gpuPreview=false;const draw=now=>{if(!state.stream||document.hidden||!els.viewfinder.classList.contains('is-live'))return;const interval=gpuPreview?50:100;if(now-lastPreviewFrame>=interval){gpuPreview=renderLivePreview(els.video,els.preview,{...settings(),adjust:{...state.adjustments,frameBorder:state.frameBorder},maxEdge:gpuPreview?640:280});els.video.hidden=true;els.preview.hidden=false;lastPreviewFrame=now;}if(now-lastMeterFrame>=350){updateMechanicalMeter();lastMeterFrame=now;}previewRAF=requestAnimationFrame(draw);};previewRAF=requestAnimationFrame(draw);}
function stopCamera(){cameraRequestId++;cancelAnimationFrame(previewRAF);previewRAF=0;if(state.stream){state.stream.getTracks().forEach(track=>track.stop());state.stream=null;}els.video.pause();els.video.srcObject=null;els.video.hidden=false;els.preview.hidden=true;els.viewfinder.classList.remove('is-live');els.cameraState.textContent='';}
function settings(extra={}){return {film:film(),iso:Number(state.iso),shutter:state.shutter,aperture:state.aperture,ev:state.aeLock??Number(state.ev),dateStamp:state.dateStamp,sensor:state.sensor||'automatic',focalLength:focalLength(),adjust:{...state.adjustments,dateStamp:state.dateStamp,frameBorder:state.frameBorder,focus:state.dofPreview?Math.max(0,(5.6-Number(state.aperture.slice(2)))*7):0,...extra}};}
function fileName(photo){const d=new Date(photo.createdAt);return `TeesLab-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}-${photo.id.slice(-5)}.jpg`;}
function makePhotoRecord(blob,originalBlob,halfFrame=false){return {id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,blob,originalBlob,createdAt:Date.now(),body:body().name,lens:lenses.find(x=>x.id===state.lensId)?.name||'',film:film().name,iso:Number(state.iso),halfFrame,adjustments:{...state.adjustments}};}
async function takePhoto(){
  if(!state.stream){await startCamera();return;}
  if(state.windRequired){toast('Advance the film before the next frame.');return;}
  const timer=Number($('#timerSelect').value);if(timer){for(let n=timer;n>0;n--){els.cameraState.textContent=`${n}…`;await new Promise(resolve=>setTimeout(resolve,1000));if(!state.stream)return;}}
  els.shutterButton.disabled=true;
  try{
    await playShutterSound(body().sound);
    const isHalf=body().halfFrame;if(isHalf&&(state.multipleExposure||state.multipleFrame)){toast('Double exposure is not available with Half Frame.');return;}
    if(isHalf){
      const pending=await getPendingHalf();
      if(pending&&(pending.bodyId!==state.bodyId||pending.lensId!==state.lensId||pending.filmId!==state.filmId)){toast('Finish this pair with the same body, lens and film, or cancel it in Advanced.');return;}
      const raw=rawFrame(els.video,3/4,'portrait',900,lensZoom());const processed=halfPortrait(raw,{...settings(),dateStamp:$('#dateStampToggle').checked});
      const developedBlob=await canvasBlob(processed),originalFrame=await canvasBlob(raw);
      if(!pending){await savePendingHalf({blob:developedBlob,originalBlob:originalFrame,createdAt:Date.now(),body:body().name,bodyId:state.bodyId,lens:lenses.find(x=>x.id===state.lensId)?.name||'',lensId:state.lensId,film:film().name,filmId:state.filmId,iso:state.iso,shutter:state.shutter,aperture:state.aperture,ev:state.ev,sensor:state.sensor});state.halfPending=true;toast('Frame 1 saved. Wind the film, then take frame 2.');}
      else{
        const left=await loadImage(pending.blob),right=await loadImage(developedBlob),rawLeft=await loadImage(pending.originalBlob),rawRight=await loadImage(originalFrame);
        const composed=joinHalfFrames(left,right),rawComposed=joinHalfFrames(rawLeft,rawRight);
        const record=makePhotoRecord(await canvasBlob(composed),await canvasBlob(rawComposed),true);record.body=pending.body;record.lens=pending.lens;record.film=pending.film;record.iso=pending.iso;record.shutter=pending.shutter;record.aperture=pending.aperture;record.ev=pending.ev;record.sensor=pending.sensor;await addPhoto(record);state.latestId=record.id;await clearPendingHalf();state.halfPending=null;toast('Half Frame pair developed and added to your roll.');
      }
    }else{
      if(state.multipleFrame&&(state.multipleFrame.bodyId!==state.bodyId||state.multipleFrame.lensId!==state.lensId||state.multipleFrame.filmId!==state.filmId)){toast('Finish the double exposure with the same body, lens and film, or cancel it.');return;}
      const raw=rawFrame(els.video,3/2,'landscape',2600,lensZoom());const developed=developFrame(raw,settings());
      if(state.multipleFrame){
        const prevRaw=await loadImage(state.multipleFrame.raw),prevDeveloped=await loadImage(state.multipleFrame.developed);
        const rawPair=blendExposures(prevRaw,raw),developedPair=blendExposures(prevDeveloped,developed);
        const record=makePhotoRecord(await canvasBlob(developedPair),await canvasBlob(rawPair));await addPhoto(record);state.latestId=record.id;state.multipleFrame=null;state.multipleExposure=false;$('#multipleExposureButton').classList.remove('active');toast('Double exposure developed and added to your roll.');
      }else if(state.multipleExposure){state.multipleFrame={raw:await canvasBlob(raw),developed:await canvasBlob(developed),bodyId:state.bodyId,lensId:state.lensId,filmId:state.filmId};toast('First exposure held. Wind the film, then take the second.');}
      else{const record=makePhotoRecord(await canvasBlob(developed),await canvasBlob(raw));await addPhoto(record);state.latestId=record.id;toast('Frame developed and added to your roll.');}
    }
    state.windRequired=true;els.wind.classList.add('needs-wind');els.cameraState.textContent=state.halfPending?'WIND · FRAME 2 READY':'WIND FILM';await renderRoll();
  }catch(error){console.error(error);toast(error.message||'Could not develop this frame.');}
  finally{els.shutterButton.disabled=false;}
}
async function importPhoto(file){
  if(!file)return;
  try{const bitmap=await loadImage(file);const raw=rawFrame(bitmap,3/2,'landscape',2600,lensZoom());bitmap.close?.();const developed=developFrame(raw,settings());const record=makePhotoRecord(await canvasBlob(developed),await canvasBlob(raw));record.body='Phone photo';await addPhoto(record);state.latestId=record.id;await renderRoll();switchScreen('lab');toast('Photo added to Film Roll.');}
  catch(error){toast(error.message||'Could not import this photo.');}
}
async function renderRoll(){
  rollUrls.forEach(url=>URL.revokeObjectURL(url));rollUrls=[];state.roll=await getPhotos();els.rollCount.textContent=`${state.roll.length} ${state.roll.length===1?'photo':'photos'}`;els.empty.hidden=state.roll.length>0;els.grid.replaceChildren();
  for(const photo of state.roll){const card=document.createElement('article');card.className=`photo-card${photo.halfFrame?' is-half':''}`;card.dataset.id=photo.id;const img=document.createElement('img');const imageUrl=URL.createObjectURL(photo.blob);rollUrls.push(imageUrl);img.src=imageUrl;img.alt=`${photo.film} film frame`;const meta=document.createElement('div');meta.className='photo-meta';const title=document.createElement('strong');title.textContent=photo.halfFrame?'Half Frame pair':photo.film;title.title=`${photo.body} · ISO ${photo.iso}`;const actions=document.createElement('div');actions.className='photo-actions';actions.innerHTML='<button class="edit-photo" type="button">Edit</button><button class="save-photo" type="button">Save</button>';meta.append(title,actions);card.append(img,meta);els.grid.append(card);}
}
function renderPhotoViewer(){const photo=state.roll[viewerIndex];if(!photo)return;const image=$('#photoViewerImage');if(viewerPhotoId!==photo.id){if(viewerURL)URL.revokeObjectURL(viewerURL);viewerURL=URL.createObjectURL(photo.blob);viewerPhotoId=photo.id;image.src=viewerURL;}image.alt=`Full-size ${photo.film} film photo`;image.style.transform=`scale(${viewerZoom})`;$('#photoViewerTitle').textContent=photo.halfFrame?'Half Frame pair':photo.film;$('#photoViewerCounter').textContent=`${viewerIndex+1} / ${state.roll.length}`;$('#photoViewerFilm').textContent=`${photo.body} · ${photo.film} · ISO ${photo.iso}`;$('#photoViewerPrev').disabled=viewerIndex<=0;$('#photoViewerNext').disabled=viewerIndex>=state.roll.length-1;$('#photoViewerZoomReset').textContent=`${Math.round(viewerZoom*100)}%`;}
function openPhotoView(photo){const index=state.roll.findIndex(item=>item.id===photo.id);if(index<0)return;viewerIndex=index;viewerZoom=1;renderPhotoViewer();$('#photoViewerDialog').showModal();}
function closePhotoView(){if($('#photoViewerDialog').open)$('#photoViewerDialog').close();}
async function savePhoto(photo){
  if(!photo)return toast('Take or choose a photo first.');
  const filename=fileName(photo),plugin=window.Capacitor?.Plugins?.TeesPhotoAlbum;
  try{
    if(plugin?.saveToAlbum){const bytes=new Uint8Array(await photo.blob.arrayBuffer());let binary='';const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));await plugin.saveToAlbum({base64:btoa(binary),albumName:"Tee's Lab Pro",filename});toast("Saved to the Tee's Lab Pro album.");return;}
    const shareFile=new File([photo.blob],filename,{type:'image/jpeg'});
    if(navigator.canShare?.({files:[shareFile]})&&navigator.share){await navigator.share({files:[shareFile],title:"Tee's Lab Pro photo"});toast('Choose Save Image in the share sheet.');return;}
    const url=URL.createObjectURL(photo.blob),link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Photo downloaded. Use your browser to save it to Photos.');
  }catch(error){if(error.name!=='AbortError')toast(`Could not save photo: ${error.message||'check Photos permission'}`);}
}
function openEdit(photo){state.selectedPhoto=photo;state.adjustments={exposure:0,warmth:0,fade:0,grain:0};$('#rollPane').classList.remove('active');$('#rollPane').hidden=true;$('#adjustPane').hidden=false;$('#adjustPane').classList.add('active');document.querySelectorAll('[data-lab-tab]').forEach(b=>b.classList.toggle('active',b.dataset.labTab==='adjust'));previewAdjustment();}
let previewTimer=0;
async function previewAdjustment(){clearTimeout(previewTimer);previewTimer=setTimeout(async()=>{if(!state.selectedPhoto)return;try{const bitmap=await loadImage(state.selectedPhoto.originalBlob||state.selectedPhoto.blob);const adj=Object.fromEntries([...document.querySelectorAll('[data-adjust]')].map(input=>[input.dataset.adjust,Number(input.value)]));const canvas=developFrame(bitmap,{...settings(),film:films.find(item=>item.name===state.selectedPhoto.film)||film(),iso:state.selectedPhoto.iso,adjust:{...adj,dateStamp:$('#dateStampToggle').checked,frameBorder:state.frameBorder}});bitmap.close?.();if(previewURL)URL.revokeObjectURL(previewURL);previewURL=URL.createObjectURL(await canvasBlob(canvas));els.editPreview.replaceChildren(Object.assign(document.createElement('img'),{src:previewURL,alt:'Adjusted film photo preview'}));}catch{els.editPreview.textContent='Could not preview this frame.';}},100);}
async function applyAdjustment(){if(!state.selectedPhoto)return toast('Select a photo from your roll first.');try{const bitmap=await loadImage(state.selectedPhoto.originalBlob||state.selectedPhoto.blob);const adj=Object.fromEntries([...document.querySelectorAll('[data-adjust]')].map(input=>[input.dataset.adjust,Number(input.value)]));const canvas=developFrame(bitmap,{...settings(),film:films.find(item=>item.name===state.selectedPhoto.film)||film(),iso:state.selectedPhoto.iso,adjust:{...adj,dateStamp:$('#dateStampToggle').checked,frameBorder:state.frameBorder}});bitmap.close?.();state.selectedPhoto.blob=await canvasBlob(canvas);state.selectedPhoto.adjustments=adj;await updatePhoto(state.selectedPhoto);await renderRoll();toast('Adjustments applied to this copy.');}
  catch(error){toast(error.message||'Could not apply adjustments.');}}
function resetAdjustments(){document.querySelectorAll('[data-adjust]').forEach(input=>input.value='0');previewAdjustment();}
async function playShutterSound(profile){
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  try{
    const ctx=playShutterSound.ctx||(playShutterSound.ctx=new AudioCtx());if(ctx.state==='suspended')await ctx.resume();
    const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=12;compressor.ratio.value=7;compressor.attack.value=.002;compressor.release.value=.2;const master=ctx.createGain();master.gain.value=1;compressor.connect(master);master.connect(ctx.destination);
    const profiles={fm2:{body:.23,mirror:720,curtain:3200,return:1680,level:1.25},f2:{body:.28,mirror:520,curtain:2850,return:1350,level:1.35},ae1:{body:.16,mirror:890,curtain:3650,return:2100,level:1.12},m6:{body:.09,mirror:0,curtain:1480,return:1250,level:.95},t2:{body:.06,mirror:0,curtain:4100,return:2900,level:.92},rollei:{body:.12,mirror:0,curtain:2300,return:1750,level:1.05},hasselblad:{body:.34,mirror:410,curtain:2450,return:1050,level:1.4},half:{body:.18,mirror:1380,curtain:3350,return:2200,level:1.12},slr:{body:.2,mirror:650,curtain:3100,return:1550,level:1.18},rangefinder:{body:.08,mirror:0,curtain:1800,return:1400,level:1}};
    const sound=profiles[profile]||profiles.slr,now=ctx.currentTime+.004,level=sound.level;
    const makeNoise=(at,duration,frequency,peak,q=1.1,endFrequency=frequency*.68)=>{const count=Math.ceil(ctx.sampleRate*.24),buffer=ctx.createBuffer(1,count,ctx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<count;i++)samples[i]=(Math.random()*2-1)*(1-i/count);const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type='bandpass';filter.Q.value=q;filter.frequency.setValueAtTime(frequency,at);filter.frequency.exponentialRampToValueAtTime(Math.max(80,endFrequency),at+duration);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(peak*level,at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);source.connect(filter);filter.connect(gain);gain.connect(compressor);source.start(at,Math.random()*.05,duration+.01);source.stop(at+duration+.012);};
    const knock=(at,duration,from,to,peak)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(peak*level,at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain);gain.connect(compressor);osc.start(at);osc.stop(at+duration+.01);};
    // Match Tee's Lab's mechanical sequence: release click, mirror slap, curtain travel, and return clack.
    makeNoise(now,.009,3900,.22,1.5,2700);
    if(sound.mirror){makeNoise(now+.006,.035,sound.mirror,.42,.85,sound.mirror*.62);knock(now+.006,.052,sound.body*640,sound.body*330,.2);}
    makeNoise(now+.018,.025,sound.curtain,.34,1.05,sound.curtain*.76);
    const closeAt=now+.07;makeNoise(closeAt,.025,sound.curtain*.86,.3,1.1,sound.curtain*.62);knock(closeAt,.03,sound.body*520,sound.body*290,.11);
    const returnAt=closeAt+.035;makeNoise(returnAt,.022,sound.return,.23,1,sound.return*.7);knock(returnAt,.04,sound.body*590,sound.body*320,.13);
  }catch{}}

initSelectors();
els.body.addEventListener('change',()=>{state.bodyId=els.body.value;state.lensId=body().lens;fillGear();});
els.lens.addEventListener('change',()=>{state.lensId=els.lens.value;updateGear();});
els.film.addEventListener('change',()=>{state.filmId=els.film.value;state.iso=film().iso;els.iso.value=state.iso;els.isoValue.textContent=state.iso;updateGear();toast(`ISO set to ${state.iso} for ${film().name}.`);});
els.iso.addEventListener('input',()=>{state.iso=Number(els.iso.value);els.isoValue.textContent=state.iso;updateExposureSummary();persist();});
els.shutter.addEventListener('input',()=>{state.shutter=shutters[Number(els.shutter.value)];els.shutterValue.textContent=state.shutter;paintDial(els.shutter);updateExposureSummary();persist();});els.aperture.addEventListener('input',()=>{state.aperture=apertures[Number(els.aperture.value)];els.apertureValue.textContent=state.aperture;paintDial(els.aperture);updateExposureSummary();persist();});
const dialsDialog=$('#dialsDialog');$('#dialsButton').addEventListener('click',()=>dialsDialog.showModal());$('#closeDialsButton').addEventListener('click',()=>dialsDialog.close());$('#doneDialsButton').addEventListener('click',()=>dialsDialog.close());dialsDialog.addEventListener('click',event=>{if(event.target===dialsDialog)dialsDialog.close();});
els.ev.addEventListener('input',()=>{state.ev=Number(els.ev.value);$('#exposureValue').textContent=`${state.ev>0?'+':''}${state.ev.toFixed(1)} EV`;updateExposureSummary();updateGear();});
$('#timerSelect').addEventListener('change',event=>{state.timer=Number(event.target.value);persist();});$('#dateStampToggle').addEventListener('change',event=>{state.dateStamp=event.target.checked;persist();});
$('#frameBorderToggle').addEventListener('change',event=>{state.frameBorder=event.target.checked;persist();if(state.stream&&els.video.readyState>=2)renderLivePreview(els.video,els.preview,{...settings(),adjust:{...state.adjustments,frameBorder:state.frameBorder}});toast(state.frameBorder?'Film frame border enabled.':'Film frame border disabled.');});
els.placeholder.addEventListener('click',startCamera);$('#advancedButton').addEventListener('click',()=>{els.advanced.hidden=!els.advanced.hidden;$('#advancedButton').querySelector('span').textContent=els.advanced.hidden?'⌄':'⌃';});els.shutterButton.addEventListener('click',takePhoto);
els.wind.addEventListener('click',()=>{if(!state.windRequired){toast('Film is ready. Take a frame first.');return;}state.windRequired=false;els.wind.classList.remove('needs-wind');els.cameraState.textContent=state.stream?(state.halfPending?'HALF FRAME · 2/2 NEXT':'LIVE VIEW'):'';toast(state.halfPending?'Frame advanced. Ready for frame 2.':'Film advanced. Ready to shoot.');});
els.switchCamera.addEventListener('click',async()=>{state.cameraFacing=state.cameraFacing==='environment'?'user':'environment';persist();stopCamera();await startCamera();});
document.querySelectorAll('.nav-button').forEach(button=>button.addEventListener('click',()=>switchScreen(button.dataset.screen)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>switchScreen(button.dataset.go)));
document.querySelectorAll('[data-lab-tab]').forEach(button=>button.addEventListener('click',()=>{const tab=button.dataset.labTab;document.querySelectorAll('[data-lab-tab]').forEach(b=>b.classList.toggle('active',b===button));$('#rollPane').hidden=tab!=='roll';$('#adjustPane').hidden=tab!=='adjust';$('#rollPane').classList.toggle('active',tab==='roll');$('#adjustPane').classList.toggle('active',tab==='adjust');}));
$('#importPhotoButton').addEventListener('click',()=>els.input.click());els.input.addEventListener('change',event=>{importPhoto(event.target.files?.[0]);event.target.value='';});
els.grid.addEventListener('click',async event=>{const card=event.target.closest('.photo-card');if(!card)return;const photo=await getPhoto(card.dataset.id);if(!photo)return;if(event.target.closest('.save-photo'))return savePhoto(photo);if(event.target.closest('.edit-photo'))return openEdit(photo);if(event.target.closest('img'))return openPhotoView(photo);});
$('#photoViewerClose').addEventListener('click',closePhotoView);$('#photoViewerDialog').addEventListener('click',event=>{if(event.target.id==='photoViewerDialog')closePhotoView();});$('#photoViewerDialog').addEventListener('close',()=>{if(viewerURL)URL.revokeObjectURL(viewerURL);viewerURL=null;viewerPhotoId=null;viewerZoom=1;});
$('#photoViewerPrev').addEventListener('click',()=>{if(viewerIndex>0){viewerIndex--;viewerZoom=1;renderPhotoViewer();}});$('#photoViewerNext').addEventListener('click',()=>{if(viewerIndex<state.roll.length-1){viewerIndex++;viewerZoom=1;renderPhotoViewer();}});
$('#photoViewerZoomIn').addEventListener('click',()=>{viewerZoom=Math.min(3,viewerZoom+.5);renderPhotoViewer();});$('#photoViewerZoomOut').addEventListener('click',()=>{viewerZoom=Math.max(1,viewerZoom-.5);renderPhotoViewer();});$('#photoViewerZoomReset').addEventListener('click',()=>{viewerZoom=1;renderPhotoViewer();});$('#photoViewerImage').addEventListener('dblclick',()=>{viewerZoom=viewerZoom>1?1:2;renderPhotoViewer();});
$('#clearRollButton').addEventListener('click',async()=>{if(!state.roll.length||!confirm('Clear all photos from this app roll? Saved copies in Photos will stay on your phone.'))return;await clearPhotos();await renderRoll();toast('Film Roll cleared.');});
$('#resetAdjustButton').addEventListener('click',resetAdjustments);$('#applyAdjustButton').addEventListener('click',applyAdjustment);document.querySelectorAll('[data-adjust]').forEach(input=>input.addEventListener('input',previewAdjustment));
$('#quickSaveButton').addEventListener('click',async()=>{const photos=await getPhotos();await savePhoto(photos[0]);});
$('#aeLockButton').addEventListener('click',event=>{state.aeLock=state.aeLock===null?Number(state.ev):null;event.currentTarget.classList.toggle('active',state.aeLock!==null);toast(state.aeLock===null?'AE Lock released.':'AE locked at the current exposure.');});
$('#dofButton').addEventListener('click',event=>{state.dofPreview=!state.dofPreview;event.currentTarget.classList.toggle('active',state.dofPreview);els.viewfinder.classList.toggle('dof-preview',state.dofPreview);toast(state.dofPreview?'Approximate depth-of-field preview enabled.':'Depth-of-field preview off.');});
$('#multipleExposureButton').addEventListener('click',event=>{if(body().halfFrame){toast('Choose a full-frame body for double exposure.');return;}if(state.multipleFrame){if(confirm('Discard the first held exposure?')){state.multipleFrame=null;state.multipleExposure=false;event.currentTarget.classList.remove('active');toast('Held exposure discarded. Wind the film before shooting again.');}return;}state.multipleExposure=!state.multipleExposure;event.currentTarget.classList.toggle('active',state.multipleExposure);toast(state.multipleExposure?'Double exposure armed: two frames will combine.':'Double exposure off.');});
$('#guideButton').addEventListener('click',()=>els.guide.showModal());$('#guideDoneButton').addEventListener('click',()=>els.guide.close());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera();else if($('#cameraScreen').classList.contains('active'))startCamera();});window.addEventListener('pagehide',stopCamera);window.addEventListener('beforeunload',stopCamera);
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));

const sensorSelect=document.getElementById('sensorSelect');
sensorSelect.value=state.sensor||'automatic';
sensorSelect.addEventListener('change',event=>{state.sensor=event.target.value;persist();toast('Phone sensor balance updated.');});
$('#cancelHalfButton').addEventListener('click',async()=>{const pending=await getPendingHalf();if(!pending){toast('No Half Frame pair is waiting.');return;}if(confirm('Discard the first Half Frame exposure?')){await clearPendingHalf();state.halfPending=null;state.windRequired=false;els.wind.classList.remove('needs-wind');els.cameraState.textContent=state.stream?'LIVE VIEW':'';toast('Half Frame pair cancelled.');}});

startCamera();
