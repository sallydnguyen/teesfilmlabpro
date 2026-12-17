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
  const sensorWarm={iphone:-1,samsung:1,pixel:-.5,other:0}[sensor]||0;const warmth=(film.warm||0)+(Number(adjust.warmth)||0)+sensorWarm, sat=film.bw?0:Math.max(0,film.saturation*100);
  const contrast=contrastFor(film.contrast+(Number(adjust.fade)||0)*-.004);
  ctx.filter=`brightness(${exposure}) contrast(${contrast}) saturate(${sat}%) sepia(${Math.max(0,warmth)*.22}%) hue-rotate(${(film.tint||0)*2.1}deg)`;
  const original=document.createElement('canvas');original.width=canvas.width;original.height=canvas.height;
  const octx=original.getContext('2d',{alpha:false});octx.drawImage(canvas,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(original,0,0);ctx.filter='none';
  if(warmth<0){ctx.globalAlpha=Math.min(.12,Math.abs(warmth)/250);ctx.fillStyle='#5b91b2';ctx.globalCompositeOperation='soft-light';ctx.fillRect(0,0,outW,outH);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  const fade=(Number(adjust.fade)||0)/100+(film.fade||0)/100;
  if(fade>0){ctx.globalAlpha=Math.min(.22,fade*.22);ctx.fillStyle='#e3d8c4';ctx.globalCompositeOperation='screen';ctx.fillRect(0,0,outW,outH);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  const focal=Number(focalLength)||50;const lensFalloff=(focal<35?.045:focal>70?.025:0)+Math.max(0,(3.5-fNum)*.025);const vignette=ctx.createRadialGradient(outW*.5,outH*.46,Math.min(outW,outH)*.25,outW*.5,outH*.5,Math.max(outW,outH)*.72);
  vignette.addColorStop(.5,'rgba(0,0,0,0)');vignette.addColorStop(1,`rgba(20,12,6,${.18+lensFalloff+(Number(adjust.vignette)||0)*.01})`);ctx.fillStyle=vignette;ctx.fillRect(0,0,outW,outH);
  addGrain(ctx,outW,outH,Math.max(0,Math.min(35,(film.grain||0)+(Number(adjust.grain)||0)-12)));
  if(Number(adjust.focus)>0)addFocusFalloff(ctx,outW,outH,Number(adjust.focus));
  if(adjust.dateStamp!==false){ctx.save();ctx.font=`bold ${Math.max(15,Math.round(outW*.013))}px monospace`;ctx.textAlign='right';ctx.shadowColor='#0009';ctx.shadowBlur=3;ctx.fillStyle='#ff794f';const d=new Date();const label=`'${String(d.getFullYear()).slice(-2)} ${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getDate()).padStart(2,'0')}`;ctx.fillText(label,outW-24,outH-22);ctx.restore();}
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
  const sensorWarm={iphone:-1,samsung:1,pixel:-.5,other:0}[settings.sensor]||0;const warmth=(film.warm||0)+(Number(settings.adjust?.warmth)||0)+sensorWarm, sat=film.bw?0:film.saturation*100;
  const isoStops=Math.log2(Math.max(25,Number(settings.iso)||film.iso)/film.iso),shutter=settings.shutter||'1/125';
  const shutterMatch=shutter==='B'?2:shutter.endsWith('s')?Number(shutter.replace('s','')):1/(Number(shutter.split('/')[1])||125);
  const speedStops=Math.max(-2.5,Math.min(2.5,Math.log2(Math.max(.0001,shutterMatch)/(1/125))));
  const fNum=Number(String(settings.aperture||'f/2.8').replace('f/',''))||2.8;
  const apertureStops=Math.max(-2,Math.min(2,2*Math.log2(2.8/fNum)));
  const exposure=Math.max(.55,Math.min(1.55,2**Math.max(-1.4,Math.min(1.4,((Number(settings.ev)||0)+isoStops+speedStops+apertureStops)*.42))));
  ctx.filter=`brightness(${exposure}) contrast(${film.contrast}) saturate(${sat}%) sepia(${Math.max(0,warmth)*.22}%) hue-rotate(${(film.tint||0)*2.1}deg)`;
  const copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(canvas,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(copy,0,0);ctx.filter='none';
  addGrain(ctx,w,h,(film.grain||0));
  if(settings.dateStamp!==false){ctx.font='bold 14px monospace';ctx.textAlign='right';ctx.fillStyle='#ff794f';const d=new Date();ctx.fillText(`'${String(d.getFullYear()).slice(-2)} ${String(d.getMonth()+1).padStart(2,'0')} ${String(d.getDate()).padStart(2,'0')}`,w-14,h-16);}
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
