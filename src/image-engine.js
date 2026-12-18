function sourceCanvas(source, width, height, ratio, orientation='landscape', zoom=1){
  const w=source.videoWidth||source.naturalWidth||source.width;
  const h=source.videoHeight||source.naturalHeight||source.height;
  if(!w||!h)throw new Error('The camera frame is not ready yet.');
  let drawable=source, sw=w, sh=h;
  if(orientation==='landscape'&&h>w){
    const rotated=document.createElement('canvas');rotated.width=h;rotated.height=w;
    const rctx=rotated.getContext('2d',{alpha:false});rctx.translate(h,0);rctx.rotate(Math.PI/2);rctx.drawImage(source,0,0,w,h);
    drawable=rotated;sw=h;sh=w;
  }
  let cropW=sw,cropH=sh;
  if(sw/sh>ratio)cropW=sh*ratio;else cropH=sw/ratio;
  const zoomFactor=Math.max(1,Math.min(2,Number(zoom)||1));cropW/=zoomFactor;cropH/=zoomFactor;
  const sx=(sw-cropW)/2,sy=(sh-cropH)/2;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(drawable,sx,sy,cropW,cropH,0,0,width,height);
  return canvas;
}
function contrastFor(value){return Math.max(.7,Math.min(1.3,value));}
const IDENTITY_MATRIX=[1,0,0,0,1,0,0,0,1];
const clamp01=value=>Math.max(0,Math.min(1,value));
let previewGrainTile=null;
function applyFilmResponse(ctx,width,height,film,adjust={},sensor='automatic'){
  const frame=ctx.getImageData(0,0,width,height),pixels=frame.data;
  const matrix=film.matrix||IDENTITY_MATRIX,shadow=film.shadowTint||[0,0,0],highlight=film.highlightTint||[0,0,0],mix=film.bwMix||[.2126,.7152,.0722];
  const matrixStrength=Number(film.lookStrength)||2.25;
  const warmth=Number(film.warm||0)+Number(adjust.warmth||0)+({iphone:-1,samsung:1,pixel:-.5,other:0}[sensor]||0);
  const tint=Number(film.tint||0)+Number(adjust.tint||0),saturation=film.bw?0:Number(film.saturation??1),blackLift=Number(film.blackLift||0),shoulder=Math.max(0,Number(film.shoulder||0));
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255,luma=.2126*r+.7152*g+.0722*b,shadowWeight=(1-luma)**2,highlightWeight=luma*luma;
    if(film.bw){
      const gray=clamp01(r*mix[0]+g*mix[1]+b*mix[2]+blackLift*shadowWeight);
      const rolled=shoulder&&gray>.72?.72+(gray-.72)/(1+shoulder*(gray-.72)*5):gray;
      const value=Math.round(clamp01(rolled)*255);pixels[i]=pixels[i+1]=pixels[i+2]=value;continue;
    }
    const mappedR=r*matrix[0]+g*matrix[1]+b*matrix[2],mappedG=r*matrix[3]+g*matrix[4]+b*matrix[5],mappedB=r*matrix[6]+g*matrix[7]+b*matrix[8];
    const baseR=r+(mappedR-r)*matrixStrength,baseG=g+(mappedG-g)*matrixStrength,baseB=b+(mappedB-b)*matrixStrength;
    const warm=warmth*.00135,magenta=tint*.0009;
    let rr=baseR+warm+magenta+shadow[0]*shadowWeight*1.3+highlight[0]*highlightWeight*1.3+blackLift*shadowWeight;
    let gg=baseG-mathSign(tint)*Math.abs(tint)*.001+shadow[1]*shadowWeight*1.3+highlight[1]*highlightWeight*1.3+blackLift*shadowWeight;
    let bb=baseB-warm+magenta+shadow[2]*shadowWeight*1.3+highlight[2]*highlightWeight*1.3+blackLift*shadowWeight;
    const mappedLuma=.2126*rr+.7152*gg+.0722*bb;
    rr=mappedLuma+(rr-mappedLuma)*saturation;gg=mappedLuma+(gg-mappedLuma)*saturation;bb=mappedLuma+(bb-mappedLuma)*saturation;
    if(shoulder){rr=rr>.72?.72+(rr-.72)/(1+shoulder*(rr-.72)*5):rr;gg=gg>.72?.72+(gg-.72)/(1+shoulder*(gg-.72)*5):gg;bb=bb>.72?.72+(bb-.72)/(1+shoulder*(bb-.72)*5):bb;}
    pixels[i]=Math.round(clamp01(rr)*255);pixels[i+1]=Math.round(clamp01(gg)*255);pixels[i+2]=Math.round(clamp01(bb)*255);
  }
  ctx.putImageData(frame,0,0);
}
function mathSign(value){return value<0?-1:1;}
function addHalation(ctx,width,height,strength){
  const amount=Math.max(0,Math.min(.65,Number(strength)||0));if(!amount)return;
  const w=Math.max(1,Math.round(width/12)),h=Math.max(1,Math.round(height/12)),glow=document.createElement('canvas');glow.width=w;glow.height=h;
  const gctx=glow.getContext('2d',{willReadFrequently:true});gctx.drawImage(ctx.canvas,0,0,w,h);const frame=gctx.getImageData(0,0,w,h),pixels=frame.data;
  for(let i=0;i<pixels.length;i+=4){const luma=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2],energy=Math.max(0,Math.min(1,(luma-202)/53));pixels[i]=255;pixels[i+1]=72;pixels[i+2]=38;pixels[i+3]=Math.round(energy*255);}
  gctx.putImageData(frame,0,0);ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=amount;ctx.filter=`blur(${Math.max(4,Math.min(18,Math.min(width,height)*.008))}px)`;ctx.drawImage(glow,0,0,width,height);ctx.restore();
}
export function renderLivePreview(source,target,{film,iso,shutter,aperture,ev=0,adjust={},sensor='automatic'}={}){
  const sourceWidth=source.videoWidth||source.naturalWidth||source.width,sourceHeight=source.videoHeight||source.naturalHeight||source.height;
  if(!sourceWidth||!sourceHeight||!film)return;
  const scale=Math.min(480/sourceWidth,480/sourceHeight,1),width=Math.max(1,Math.round(sourceWidth*scale)),height=Math.max(1,Math.round(sourceHeight*scale));
  if(target.width!==width||target.height!==height){target.width=width;target.height=height;}
  const ctx=target.getContext('2d',{alpha:false,willReadFrequently:true});
  const isoStops=Math.log2(Math.max(25,Number(iso)||film.iso)/film.iso),speed=shutter==='B'?2:String(shutter||'1/125').endsWith('s')?Number(String(shutter).replace('s','')):1/(Number(String(shutter||'1/125').split('/')[1])||125);
  const speedStops=Math.max(-2.5,Math.min(2.5,Math.log2(Math.max(.0001,speed)/(1/125)))),fNum=Number(String(aperture||'f/2.8').replace('f/',''))||2.8;
  const apertureStops=Math.max(-2,Math.min(2,2*Math.log2(2.8/fNum))),exposure=Math.max(.55,Math.min(1.55,2**Math.max(-1.4,Math.min(1.4,(Number(ev)+Number(adjust.exposure||0)+isoStops+speedStops+apertureStops)*.42))));
  ctx.filter=`brightness(${exposure}) contrast(${contrastFor(film.contrast+(Number(adjust.fade)||0)*-.004)})`;
  ctx.drawImage(source,0,0,width,height);ctx.filter='none';applyFilmResponse(ctx,width,height,film,adjust,sensor);
  applyVignette(ctx,width,height,.18);
  addPreviewGrain(ctx,width,height,film.grain||0);
  if(adjust.frameBorder)applyFrameBorder(ctx,width,height);
}
function applyVignette(ctx,width,height,amount){
  const gradient=ctx.createRadialGradient(width*.5,height*.46,Math.min(width,height)*.2,width*.5,height*.5,Math.max(width,height)*.72);
  gradient.addColorStop(.48,'rgba(0,0,0,0)');gradient.addColorStop(1,`rgba(18,12,8,${amount})`);ctx.save();ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);ctx.restore();
}
function addPreviewGrain(ctx,width,height,amount){
  if(!amount)return;
  if(!previewGrainTile){previewGrainTile=document.createElement('canvas');previewGrainTile.width=96;previewGrainTile.height=96;const g=previewGrainTile.getContext('2d'),data=g.createImageData(96,96);for(let i=0;i<data.data.length;i+=4){const n=105+Math.random()*45;data.data[i]=n;data.data[i+1]=n;data.data[i+2]=n;data.data[i+3]=255;}g.putImageData(data,0,0);}
  ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=Math.min(.13,.025+amount/180);ctx.fillStyle=ctx.createPattern(previewGrainTile,'repeat');ctx.fillRect(0,0,width,height);ctx.restore();
}
function applyFrameBorder(ctx,width,height){
  const source=document.createElement('canvas');source.width=width;source.height=height;source.getContext('2d').drawImage(ctx.canvas,0,0);
  const margin=Math.max(5,Math.round(Math.min(width,height)*.028)),innerX=margin,innerY=margin,innerW=width-margin*2,innerH=height-margin*2;
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle='#171613';ctx.fillRect(0,0,width,height);ctx.drawImage(source,innerX,innerY,innerW,innerH);
  ctx.strokeStyle='rgba(231,218,190,.72)';ctx.lineWidth=Math.max(1,Math.round(Math.min(width,height)*.002));ctx.strokeRect(innerX+.5,innerY+.5,innerW-1,innerH-1);
  ctx.restore();
}
export function developFrame(source,{film,iso,shutter,aperture,ev=0,adjust={},sensor="automatic",focalLength=50}){
  const width=source.videoWidth||source.naturalWidth||source.width, height=source.videoHeight||source.naturalHeight||source.height;
  const ratio=3/2;const longEdge=Math.min(2600,Math.max(1400,Math.max(width,height)));
  const outW=longEdge,outH=Math.round(longEdge/ratio);
  const canvas=sourceCanvas(source,outW,outH,ratio,'landscape');
  const ctx=canvas.getContext('2d',{alpha:false});
  const isoStops=Math.log2(Math.max(25,iso)/film.iso);
  const shutterMatch=shutter==='B'?2:shutter.endsWith('s')?Number(shutter.replace('s','')):1/(Number(shutter.split('/')[1])||125);
  const speedStops=Math.max(-2.5,Math.min(2.5,Math.log2(Math.max(.0001,shutterMatch)/(1/125))));
  const fNum=Number(aperture.replace('f/',''))||2.8;
  const apertureStops=Math.max(-2,Math.min(2,2*Math.log2(2.8/fNum)));
  const extraEv=Number(adjust.exposure||0);
  const exposure=Math.max(.55,Math.min(1.55,2**Math.max(-1.4,Math.min(1.4,(ev+extraEv+isoStops+speedStops+apertureStops)*.42))));
  const contrast=contrastFor(film.contrast+(Number(adjust.fade)||0)*-.004);
  ctx.filter=`brightness(${exposure}) contrast(${contrast})`;
  const original=document.createElement('canvas');original.width=canvas.width;original.height=canvas.height;
  const octx=original.getContext('2d',{alpha:false});octx.drawImage(canvas,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(original,0,0);ctx.filter='none';
  applyFilmResponse(ctx,outW,outH,film,adjust,sensor);
  const fade=(Number(adjust.fade)||0)/100+(film.fade||0)/100;
  if(fade>0){ctx.globalAlpha=Math.min(.22,fade*.22);ctx.fillStyle='#e3d8c4';ctx.globalCompositeOperation='screen';ctx.fillRect(0,0,outW,outH);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  addHalation(ctx,outW,outH,film.halation);
  const focal=Number(focalLength)||50;const lensFalloff=(focal<35?.045:focal>70?.025:0)+Math.max(0,(3.5-fNum)*.025);const vignette=ctx.createRadialGradient(outW*.5,outH*.46,Math.min(outW,outH)*.25,outW*.5,outH*.5,Math.max(outW,outH)*.72);
  vignette.addColorStop(.5,'rgba(0,0,0,0)');vignette.addColorStop(1,`rgba(20,12,6,${.035+lensFalloff+(Number(adjust.vignette)||0)*.01})`);ctx.fillStyle=vignette;ctx.fillRect(0,0,outW,outH);
  addGrain(ctx,outW,outH,Math.max(0,Math.min(35,(film.grain||0)+(Number(adjust.grain)||0))));
  if(Number(adjust.focus)>0)addFocusFalloff(ctx,outW,outH,Number(adjust.focus));
  if(adjust.dateStamp!==false){ctx.save();ctx.font=`bold ${Math.max(15,Math.round(outW*.013))}px monospace`;ctx.textAlign='right';ctx.shadowColor='#0009';ctx.shadowBlur=3;ctx.fillStyle='#ff794f';const d=new Date();const label=`'${String(d.getFullYear()).slice(-2)} ${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getDate()).padStart(2,'0')}`;ctx.fillText(label,outW-24,outH-22);ctx.restore();}
  if(adjust.frameBorder)applyFrameBorder(ctx,outW,outH);
  return canvas;
}
function addGrain(ctx,w,h,amount){
  if(!amount)return;
  const tile=document.createElement('canvas');tile.width=128;tile.height=128;
  const t=tile.getContext('2d');const data=t.createImageData(128,128);
  for(let i=0;i<data.data.length;i+=4){const n=110+Math.random()*35;data.data[i]=n;data.data[i+1]=n;data.data[i+2]=n;data.data[i+3]=Math.round(amount*2.8);}
  t.putImageData(data,0,0);ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.45;ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,w,h);ctx.restore();
}
export function developPortrait(source,settings){
  const film=settings.film;const w=900,h=1200;const canvas=sourceCanvas(source,w,h,3/4,'portrait');
  const image=developFrameFromCanvas(canvas,settings);return image;
}
function developFrameFromCanvas(input,settings){
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;const ctx=canvas.getContext('2d',{alpha:false});
  const temp=developFrame(input,{...settings});
  // Half-frame single exposures use the portrait crop as-is, resized to one 3:4 frame.
  ctx.drawImage(temp,0,0,canvas.width,canvas.height);return canvas;
}
export function halfPortrait(source,settings){
  const film=settings.film;const w=900,h=1200;const canvas=sourceCanvas(source,w,h,3/4,'portrait');const ctx=canvas.getContext('2d',{alpha:false});
  const isoStops=Math.log2(Math.max(25,Number(settings.iso)||film.iso)/film.iso),shutter=settings.shutter||'1/125';
  const shutterMatch=shutter==='B'?2:shutter.endsWith('s')?Number(shutter.replace('s','')):1/(Number(shutter.split('/')[1])||125);
  const speedStops=Math.max(-2.5,Math.min(2.5,Math.log2(Math.max(.0001,shutterMatch)/(1/125))));
  const fNum=Number(String(settings.aperture||'f/2.8').replace('f/',''))||2.8;
  const apertureStops=Math.max(-2,Math.min(2,2*Math.log2(2.8/fNum)));
  const exposure=Math.max(.55,Math.min(1.55,2**Math.max(-1.4,Math.min(1.4,((Number(settings.ev)||0)+isoStops+speedStops+apertureStops)*.42))));
  ctx.filter=`brightness(${exposure}) contrast(${film.contrast})`;
  const copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(canvas,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(copy,0,0);ctx.filter='none';
  applyFilmResponse(ctx,w,h,film,settings.adjust||{},settings.sensor||'automatic');addHalation(ctx,w,h,film.halation);
  addGrain(ctx,w,h,Math.max(0,Math.min(35,(film.grain||0)+(Number(settings.adjust?.grain)||0))));
  if(settings.dateStamp!==false){ctx.font='bold 14px monospace';ctx.textAlign='right';ctx.fillStyle='#ff794f';const d=new Date();ctx.fillText(`'${String(d.getFullYear()).slice(-2)} ${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getDate()).padStart(2,'0')}`,w-14,h-16);}
  if(settings.adjust?.frameBorder)applyFrameBorder(ctx,w,h);
  return canvas;
}
export function joinHalfFrames(left,right){
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#101010';ctx.fillRect(0,0,1800,1200);ctx.drawImage(left,0,0,898,1200);ctx.drawImage(right,902,0,898,1200);ctx.fillStyle='#d6c7a1';ctx.fillRect(898,0,4,1200);return canvas;
}
export function canvasBlob(canvas,type='image/jpeg',quality=.94){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not create image file')),type,quality));}
export async function loadImage(blob){return createImageBitmap(blob);}

export function rawFrame(source,ratio=3/2,orientation='landscape',width=2400,zoom=1){return sourceCanvas(source,width,Math.round(width/ratio),ratio,orientation,zoom);}


function addFocusFalloff(ctx,w,h,amount){
  const blur=document.createElement('canvas');blur.width=w;blur.height=h;const bctx=blur.getContext('2d');
  bctx.filter=`blur(${Math.min(5,amount*.045)}px)`;bctx.drawImage(ctx.canvas,0,0);bctx.filter='none';
  const mask=document.createElement('canvas');mask.width=w;mask.height=h;const m=mask.getContext('2d');
  const gradient=m.createRadialGradient(w*.5,h*.44,Math.min(w,h)*.18,w*.5,h*.5,Math.max(w,h)*.65);
  gradient.addColorStop(0,'rgba(255,255,255,0)');gradient.addColorStop(.45,`rgba(255,255,255,${Math.min(.4,amount*.004)})`);gradient.addColorStop(1,`rgba(255,255,255,${Math.min(.72,amount*.01)})`);
  m.fillStyle=gradient;m.fillRect(0,0,w,h);bctx.globalCompositeOperation='destination-in';bctx.drawImage(mask,0,0);ctx.drawImage(blur,0,0);
}
export function blendExposures(first,second){
  const canvas=document.createElement('canvas');canvas.width=first.width;canvas.height=first.height;const ctx=canvas.getContext('2d',{alpha:false});ctx.drawImage(first,0,0);ctx.globalCompositeOperation='screen';ctx.globalAlpha=.55;ctx.drawImage(second,0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;return canvas;
}
