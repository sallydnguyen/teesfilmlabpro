function sourceCanvas(source, width, height, ratio, orientation='landscape', zoom=1){
  const w=source.videoWidth||source.naturalWidth||source.width;
  const h=source.videoHeight||source.naturalHeight||source.height;
  if(!w||!h)throw new Error('The camera frame is not ready yet.');
  // Keep the camera sensor's displayed orientation. Do not rotate captures just
  // because the device reports portrait video dimensions while the viewfinder is landscape.
  const drawable=source, sw=w, sh=h;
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
  const mid=film.midTint||[0,0,0],matrixStrength=Number(film.matrixMix??.7),tintStrength=.7;
  const warmth=Number(film.warm||0)+Number(adjust.warmth||0)+({iphone:-1,samsung:1,pixel:-.5,other:0}[sensor]||0);
  const tint=Number(film.tint||0)+Number(adjust.tint||0),saturation=film.bw?0:Number(film.saturation??1),blackLift=Number(film.blackLift||0),shoulder=Math.max(0,Number(film.shoulder||0));
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255,luma=.299*r+.587*g+.114*b,shadowWeight=(1-luma)**2,midWeight=4*luma*(1-luma),highlightWeight=luma*luma;
    if(film.bw){
      const gray=(r*mix[0]+g*mix[1]+b*mix[2])*255+blackLift*255*shadowWeight;
      const rr=gray+(shadow[0]*shadowWeight+mid[0]*midWeight+highlight[0]*highlightWeight)*tintStrength;
      const gg=gray+(shadow[1]*shadowWeight+mid[1]*midWeight+highlight[1]*highlightWeight)*tintStrength;
      const bb=gray+(shadow[2]*shadowWeight+mid[2]*midWeight+highlight[2]*highlightWeight)*tintStrength;
      let nr=clamp01(rr/255),ng=clamp01(gg/255),nb=clamp01(bb/255);if(shoulder){if(nr>.72)nr=.72+(nr-.72)/(1+shoulder*(nr-.72)*5);if(ng>.72)ng=.72+(ng-.72)/(1+shoulder*(ng-.72)*5);if(nb>.72)nb=.72+(nb-.72)/(1+shoulder*(nb-.72)*5);}pixels[i]=Math.round(clamp01(nr)*255);pixels[i+1]=Math.round(clamp01(ng)*255);pixels[i+2]=Math.round(clamp01(nb)*255);continue;
    }
    const inR=r*255,inG=g*255,inB=b*255;
    const mappedR=inR*matrix[0]+inG*matrix[1]+inB*matrix[2],mappedG=inR*matrix[3]+inG*matrix[4]+inB*matrix[5],mappedB=inR*matrix[6]+inG*matrix[7]+inB*matrix[8];
    let rr=inR+(mappedR-inR)*matrixStrength,gg=inG+(mappedG-inG)*matrixStrength,bb=inB+(mappedB-inB)*matrixStrength;
    const lum=clamp01((.299*rr+.587*gg+.114*bb)/255),wS=(1-lum)**2,wM=4*lum*(1-lum),wH=lum*lum;
    rr+=(shadow[0]*wS+mid[0]*wM+highlight[0]*wH)*tintStrength;gg+=(shadow[1]*wS+mid[1]*wM+highlight[1]*wH)*tintStrength;bb+=(shadow[2]*wS+mid[2]*wM+highlight[2]*wH)*tintStrength;
    const foliage=film.foliageShift;if(foliage&&gg>rr&&gg>bb){const dominance=Math.min(1,(gg-Math.max(rr,bb))/62);rr+=foliage.rShift*.7*dominance;gg+=foliage.gBoost*.7*dominance;bb+=foliage.bShift*.7*dominance;const gray=.299*rr+.587*gg+.114*bb,scale=1+(foliage.satScale-1)*dominance*.7;rr=gray+(rr-gray)*scale;gg=gray+(gg-gray)*scale;bb=gray+(bb-gray)*scale;}
    const sky=film.skyShift;if(sky&&bb>rr*1.05&&bb>gg){const dominance=Math.min(1,(bb-Math.max(rr,gg))/68);gg+=sky.cyanBoost*.7*dominance;bb+=sky.bDepth*.7*dominance;}
    const redShift=Number(film.redHueShift||0)*.7;if(redShift&&rr>gg*1.12&&rr>bb*1.15){const dominance=Math.min(1,(rr-Math.max(gg,bb))/72);gg-=redShift*.65*dominance;bb+=redShift*.85*dominance;}
    if(film.skinProtect&&inR>inG&&inG>inB&&(inR-inB)>14&&lum>.18&&lum<.88){const skin=Math.max(0,1-Math.abs((inR-inG)-28)/48)*film.skinProtect*.48,warmSkin=Number(film.skinWarmth||0)*.7;rr+=(inR*1.03+warmSkin*.85-rr)*skin;gg+=(inG*.99+warmSkin*.38-gg)*skin;bb+=(inB*.94-warmSkin*.35-bb)*skin;}
    if(film.saturation!==undefined||film.vibrance){const gray=.299*rr+.587*gg+.114*bb,max=Math.max(rr,gg,bb),min=Math.min(rr,gg,bb),current=Math.min(1,(max-min)/210),hiDesat=lum>.72?(lum-.72)*.42:0,scale=Math.max(0,(1+((Number(film.saturation??1)-1)*.76)+Number(film.vibrance||0)*.7*(1-current*.85))*(1-hiDesat));rr=gray+(rr-gray)*scale;gg=gray+(gg-gray)*scale;bb=gray+(bb-gray)*scale;}
    const warm=warmth*.00135,magenta=tint*.0009;rr=rr/255+warm+magenta+blackLift*shadowWeight;gg=gg/255-Math.sign(tint)*Math.abs(tint)*.001+blackLift*shadowWeight;bb=bb/255-warm+magenta+blackLift*shadowWeight;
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
let liveGpuState=undefined;
function createLiveGpuState(){
  try{
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    if(!gl)return null;
    const vertex=gl.createShader(gl.VERTEX_SHADER);gl.shaderSource(vertex,`#version 300 es
      precision highp float;
      out vec2 vUv;
      void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}
    `);gl.compileShader(vertex);if(!gl.getShaderParameter(vertex,gl.COMPILE_STATUS))return null;
    const fragment=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(fragment,`#version 300 es
      precision highp float;
      in vec2 vUv;out vec4 outColor;uniform sampler2D uImage;uniform vec3 uMatrixR;uniform vec3 uMatrixG;uniform vec3 uMatrixB;
      uniform vec3 uShadow;uniform vec3 uMid;uniform vec3 uHighlight;uniform vec2 uSize;
      uniform float uMatrixMix;uniform float uWarm;uniform float uTint;uniform float uSaturation;uniform float uExposure;
      uniform float uBlackLift;uniform float uShoulder;uniform float uGrain;uniform float uVignette;uniform float uBW;
      uniform vec3 uBwMix;uniform float uBorder;
      float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec2 uv=vUv;vec3 original=texture(uImage,uv).rgb;vec3 mapped=vec3(dot(original,uMatrixR),dot(original,uMatrixG),dot(original,uMatrixB));
        vec3 c=mix(original,mapped,uMatrixMix);float y=dot(c,vec3(.299,.587,.114));float ws=(1.0-y)*(1.0-y),wh=y*y,wm=4.0*y*(1.0-y);
        c+=uShadow*ws+uMid*wm+uHighlight*wh;c.r+=uWarm+uTint;c.g-=uTint*.7;c.b-=uWarm-uTint;
        float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSaturation);c=mix(c,vec3(dot(c,uBwMix))+uShadow*ws+uMid*wm+uHighlight*wh,uBW);
        c=(c-.5)*uExposure+.5+uBlackLift*ws;
        if(uShoulder>0.0)c=mix(c,vec3(.72)+(c-vec3(.72))/(1.0+uShoulder*max(c-vec3(.72),vec3(0.0))*5.0),step(vec3(.72),c));
        vec2 q=(uv-.5)*vec2(uSize.x/uSize.y,1.0);float edge=smoothstep(.2,.95,length(q));c*=1.0-uVignette*edge;
        c+=(noise(gl_FragCoord.xy)-.5)*uGrain;
        if(uBorder>.5){float d=min(min(uv.x,1.0-uv.x),min(uv.y,1.0-uv.y));if(d<.025)c=mix(vec3(.07,.065,.055),c,smoothstep(.018,.025,d));}
        outColor=vec4(clamp(c,0.0,1.0),1.0);
      }
    `);gl.compileShader(fragment);if(!gl.getShaderParameter(fragment,gl.COMPILE_STATUS))return null;
    const program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    return {canvas,gl,program,texture};
  }catch{return null;}
}
function drawLiveGpu(source,width,height,film,settings,exposure){
  if(liveGpuState===undefined)liveGpuState=createLiveGpuState()||false;
  if(!liveGpuState)return false;
  const {canvas,gl,program,texture}=liveGpuState;canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.useProgram(program);
  try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);}catch{return false;}
  const loc=name=>gl.getUniformLocation(program,name),matrix=film.matrix||IDENTITY_MATRIX,shadow=film.shadowTint||[0,0,0],mid=film.midTint||[0,0,0],highlight=film.highlightTint||[0,0,0];
  gl.uniform1i(loc('uImage'),0);gl.uniform3f(loc('uMatrixR'),matrix[0],matrix[1],matrix[2]);gl.uniform3f(loc('uMatrixG'),matrix[3],matrix[4],matrix[5]);gl.uniform3f(loc('uMatrixB'),matrix[6],matrix[7],matrix[8]);
  gl.uniform3f(loc('uShadow'),shadow[0]/255,shadow[1]/255,shadow[2]/255);gl.uniform3f(loc('uMid'),mid[0]/255,mid[1]/255,mid[2]/255);gl.uniform3f(loc('uHighlight'),highlight[0]/255,highlight[1]/255,highlight[2]/255);
  gl.uniform2f(loc('uSize'),width,height);gl.uniform1f(loc('uMatrixMix'),Number(film.matrixMix??.7));gl.uniform1f(loc('uWarm'),(Number(film.warm||0)+Number(settings.adjust?.warmth||0))*.00135);gl.uniform1f(loc('uTint'),Number(film.tint||0)*.0009);
  gl.uniform1f(loc('uSaturation'),film.bw?0:Number(film.saturation??1));gl.uniform1f(loc('uExposure'),exposure);gl.uniform1f(loc('uBlackLift'),Number(film.blackLift||0));gl.uniform1f(loc('uShoulder'),Math.max(0,Number(film.shoulder||0)));
  gl.uniform1f(loc('uGrain'),Math.min(.035,Number(film.grain||0)/1400));gl.uniform1f(loc('uVignette'),.18);gl.uniform1f(loc('uBW'),film.bw?1:0);gl.uniform3f(loc('uBwMix'),...(film.bwMix||[.2126,.7152,.0722]));gl.uniform1f(loc('uBorder'),settings.adjust?.frameBorder?1:0);
  gl.drawArrays(gl.TRIANGLES,0,3);return true;
}
export function renderLivePreview(source,target,{film,iso,shutter,aperture,ev=0,adjust={},sensor='automatic',maxEdge=480}={}){
  const sourceWidth=source.videoWidth||source.naturalWidth||source.width,sourceHeight=source.videoHeight||source.naturalHeight||source.height;if(!sourceWidth||!sourceHeight||!film)return false;
  const edge=Math.max(240,Number(maxEdge)||480),scale=Math.min(edge/sourceWidth,edge/sourceHeight,1),width=Math.max(1,Math.round(sourceWidth*scale)),height=Math.max(1,Math.round(sourceHeight*scale));
  if(target.width!==width||target.height!==height){target.width=width;target.height=height;}
  const isoStops=Math.log2(Math.max(25,Number(iso)||film.iso)/film.iso),speed=shutter==='B'?2:String(shutter||'1/125').endsWith('s')?Number(String(shutter).replace('s','')):1/(Number(String(shutter||'1/125').split('/')[1])||125);
  const speedStops=Math.max(-2.5,Math.min(2.5,Math.log2(Math.max(.0001,speed)/(1/125)))),fNum=Number(String(aperture||'f/2.8').replace('f/',''))||2.8,apertureStops=Math.max(-2,Math.min(2,2*Math.log2(2.8/fNum)));
  const exposure=Math.max(.55,Math.min(1.55,2**Math.max(-1.4,Math.min(1.4,(Number(ev)+Number(adjust.exposure||0)+isoStops+speedStops+apertureStops)*.42))));
  const gpu=drawLiveGpu(source,width,height,film,{adjust},exposure),ctx=target.getContext('2d',{alpha:false,willReadFrequently:!gpu});
  if(gpu){ctx.drawImage(liveGpuState.canvas,0,0,width,height);return true;}
  const fallbackEdge=Math.min(edge,280),fallbackScale=Math.min(fallbackEdge/sourceWidth,fallbackEdge/sourceHeight,1),fw=Math.max(1,Math.round(sourceWidth*fallbackScale)),fh=Math.max(1,Math.round(sourceHeight*fallbackScale));
  if(target.width!==fw||target.height!==fh){target.width=fw;target.height=fh;}
  ctx.filter=`brightness(${exposure}) contrast(${contrastFor(film.contrast+(Number(adjust.fade)||0)*-.004)})`;ctx.drawImage(source,0,0,fw,fh);ctx.filter='none';applyFilmResponse(ctx,fw,fh,film,adjust,sensor);applyVignette(ctx,fw,fh,.18);addPreviewGrain(ctx,fw,fh,film.grain||0);if(adjust.frameBorder)applyFrameBorder(ctx,fw,fh);return false;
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
