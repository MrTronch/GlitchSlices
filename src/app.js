import {performanceProfile,FrameClock} from './performance.js';
import {InterfaceRecording} from './interface-recording.js';
import {totalRaisedFingers} from './hand-gestures.js';
import {VisionClient} from './vision-client.js';
import {appleBrowser,recordingMime} from './platform.js';
import {EffectsEngine,names} from './effects.js';
import {cover,pointOnStage,DwellSelector} from './geometry.js';
import {icons,effectIcons} from './icons.js';
const $=id=>document.getElementById(id),video=$('video'),output=$('output'),stage=$('stage'),source=document.createElement('canvas'),input=source.getContext('2d');
const canvasFilterSupported='filter' in input;
const apple=appleBrowser();
const mobile=matchMedia("(pointer:coarse)").matches||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
const state={light:false,filter:true,mode:1,autoSeconds:8,auto:false,mirror:true,gestures:!mobile,gestureMode:'fingers',stream:null,active:false,recording:false,facing:'user',vision:null,lastVision:0,nextMode:0,worker:null,workerReady:false,busy:false,lastInference:0,lastVideoTime:-1,frames:0,fps:0};
$('filter').checked=state.filter;
$('light-mode').checked=state.light;
$('gestures').checked=state.gestures;
$('gesture-mode').value=state.gestureMode;
document.body.classList.toggle('desktop-controls',!mobile);
const effectOrder=[2,3,1,4,5,6,7,8,9,10];
const interfaceVideo=new InterfaceRecording($('experience'),output),lightClock=new FrameClock(12);
const engine=new EffectsEngine(),dwell=new DwellSelector(900),fingerDwell=new DwellSelector(850);let visionClient=null,savedFile=null,savedName=null,recorder=null,chunks=[],recordStart=0,recordShape=null,toastTimer,exitTimer,initPromise,lastTick=performance.now(),lockedBlobURL=null;

const buttons=effectOrder.map((original,i)=>{const button=document.createElement('button');button.type='button';button.className='effect';button.dataset.mode=i+1;button.setAttribute('aria-label',`EFECTO ${i+1}: ${names[original-1]}`);button.setAttribute('aria-pressed',String(i===0));button.innerHTML=`<span>${i+1}</span>${effectIcons[original-1]}`;button.addEventListener('click',()=>select(i+1));$('effects').append(button);return button;});
for(const id of ['camera','options','fullscreen'])$(id==='options'?'options-button':id).innerHTML=icons[id];
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200);}
function reset(){engine.reset();state.vision=null;state.lastVision=0;dwell.reset();fingerDwell.reset();buttons.forEach(b=>b.style.removeProperty('--progress'));$('pointer').hidden=true;}
function select(mode,manual=true){if(manual){state.auto=false;$('auto').checked=false;}if(state.mode===mode)return;state.mode=mode;engine.reset();buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode-1)));const active=buttons[mode-1];active.classList.remove('select-pop');void active.offsetWidth;active.classList.add('select-pop');}
function acceptVision(data){
 if(data.time<state.lastReset)return;
 const previous=state.vision,now=performance.now();
 if(data.mesh){state.lastFace=now;if(previous?.mesh?.length===data.mesh.length)data.mesh=data.mesh.map((p,i)=>({...p,x:previous.mesh[i].x*.55+p.x*.45,y:previous.mesh[i].y*.55+p.y*.45}));}
 else if(previous?.mesh&&now-(state.lastFace||0)<650)data.mesh=previous.mesh;
 if(data.mask&&previous?.mask?.width===data.mask.width&&previous.mask.height===data.mask.height){for(let i=0;i<data.mask.data.length;i++)data.mask.data[i]=previous.mask.data[i]*.7+data.mask.data[i]*.3;}
 state.vision=data;state.lastVision=now;state.visionError=null;
}
async function workerInit(){
 if(state.workerReady)return;if(initPromise)return initPromise;
 const client=new VisionClient();visionClient=client;
 initPromise=client.init().then(()=>{if(visionClient===client)state.workerReady=true;}).catch(e=>{client.close();if(visionClient===client){visionClient=null;state.workerReady=false;initPromise=null;}throw Error('No se pudo iniciar la detección. Comprueba la conexión e inténtalo otra vez. '+e.message);});
 return initPromise;
}
function errorMessage(e){if(e.name==='NotAllowedError')return 'PERMISO DENEGADO. HABILITA LA CÁMARA EN EL NAVEGADOR Y REINTENTA.';if(e.name==='NotFoundError')return 'NO SE ENCONTRÓ UNA CÁMARA.';if(e.name==='NotReadableError')return 'LA CÁMARA ESTÁ OCUPADA. CIERRA LA OTRA APLICACIÓN Y REINTENTA.';if(e.name==='OverconstrainedError')return 'ESTA CÁMARA NO ADMITE EL FORMATO SOLICITADO.';return String(e.message||'NO SE PUDO INICIAR LA CÁMARA.').toUpperCase();}
async function openCamera(deviceId){
 if(!navigator.mediaDevices?.getUserMedia)throw Error('La cámara necesita HTTPS o localhost y un navegador compatible.');
 if(state.recording)stopRecording();
 const previous=state.stream;
 const constraints={audio:false,video:{width:{ideal:mobile?640:1280},height:{ideal:mobile?480:720},frameRate:{ideal:30,max:30},...(deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:state.facing}})}};
 // WebKit may only allow one camera capture session; release before switching.
 if(previous&&(apple||mobile)){state.active=false;previous.getTracks().forEach(t=>t.stop());state.stream=null;video.srcObject=null;}
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia(constraints);}
 catch(e){if(e.name==='OverconstrainedError'){stream=await navigator.mediaDevices.getUserMedia({audio:false,video:deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:state.facing}}});}else throw e;}
 try{video.muted=true;video.playsInline=true;video.srcObject=stream;await video.play();}
 catch(e){stream.getTracks().forEach(t=>t.stop());throw e;}
 state.stream=stream;if(previous!==stream)previous?.getTracks().forEach(t=>t.stop());state.active=true;state.lastReset=performance.now();reset();
 stream.getVideoTracks()[0].onended=()=>{if(state.stream!==stream)return;state.active=false;if(state.recording)stopRecording();$('welcome').hidden=false;$('status').textContent='SE PERDIÓ LA CÁMARA. REINTENTA PARA CONECTARLA.';$('start').disabled=false;$('record').disabled=true;};
 try{await enumerateCameras();}catch(e){console.info('Camera labels unavailable:',e.message);}
}
async function enumerateCameras(){const devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');const current=state.stream?.getVideoTracks()[0].getSettings?.().deviceId;$('device').replaceChildren(...devices.map((d,i)=>{const option=document.createElement('option');option.value=d.deviceId;option.textContent=(d.label||`CÁMARA ${i+1}`).toUpperCase();option.selected=d.deviceId===current;return option;}));}
async function start(){if(state.loading)return;state.loading=true;$('start').disabled=true;$('status').textContent='PREPARANDO CÁMARA Y DETECCIÓN…';try{await Promise.all([workerInit(),openCamera()]);$('welcome').hidden=true;$('record').disabled=typeof MediaRecorder==='undefined'||!output.captureStream;try{await fetch('./assets/logo.png',{method:'HEAD'}).then(async r=>{if(!r.ok)return;$('intro-logo').src='./assets/logo.png';$('intro').hidden=false;setTimeout(()=>{$('intro').classList.add('fade');setTimeout(()=>$('intro').hidden=true,700);},1000);});}catch{} }catch(e){state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;state.active=false;$('status').textContent=errorMessage(e);$('start').disabled=false;}finally{state.loading=false;}}
function ensureSize(){const rect=stage.getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height);let w,h;if(state.recording&&recordShape){[w,h]=recordShape;}else{const profile=performanceProfile(state.light,mobile);w=Math.min(profile.width,Math.max(320,Math.round(rect.width)));h=Math.round(w/aspect);const cap=profile.height;if(h>cap){w=Math.round(w*cap/h);h=cap;}}if(output.width!==w||output.height!==h){output.width=w;output.height=h;source.width=w;source.height=h;state.lastReset=performance.now();reset();}}
const grain=document.createElement('canvas');grain.width=grain.height=128;const gx=grain.getContext('2d'),noise=gx.createImageData(128,128);for(let i=0;i<noise.data.length;i+=4){const v=Math.random()> .5?255:0;noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;noise.data[i+3]=10;}gx.putImageData(noise,0,0);function applyGrain(){const ctx=output.getContext('2d');
 // Apply the look after the effects so reflections and temporal slices stay monochrome too.
 if(canvasFilterSupported){ctx.save();ctx.filter='grayscale(1) contrast(1.16)';ctx.drawImage(output,0,0);ctx.restore();}
 else{const frame=ctx.getImageData(0,0,output.width,output.height),d=frame.data;for(let i=0;i<d.length;i+=4){const l=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]-127.5)*1.16+127.5;d[i]=d[i+1]=d[i+2]=l;}ctx.putImageData(frame,0,0);}
 ctx.save();ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,output.width,output.height);ctx.restore();}
function drawSource(){const t=cover(video.videoWidth,video.videoHeight,source.width,source.height);input.save();input.clearRect(0,0,source.width,source.height);if(state.mirror){input.translate(source.width,0);input.scale(-1,1);}input.drawImage(video,t.x,t.y,video.videoWidth*t.scale,video.videoHeight*t.scale);input.restore();}
function handSelection(now){
 buttons.forEach(b=>b.style.setProperty('--progress','0'));
 const hands=state.vision?.hands||[],hint=$('gesture-status');
 hint.hidden=mobile||!state.gestures||!state.active;
 if(mobile||!state.gestures||!hands.length||now-state.lastVision>400){dwell.reset();fingerDwell.reset();$('pointer').hidden=true;if(!hint.hidden)hint.textContent=state.gestureMode==='fingers'?'MUESTRA DE 1 A 10 DEDOS':'APUNTA A UN EFECTO CON EL ÍNDICE';return;}
 if(state.gestureMode==='fingers'){
  $('pointer').hidden=true;dwell.reset();
  const count=totalRaisedFingers(hands,output.width/output.height),selected=fingerDwell.update(count||null,now);
  hint.textContent=count?`${count} ${count===1?'DEDO':'DEDOS'} · MANTÉN UN MOMENTO`:'MUESTRA DE 1 A 10 DEDOS';
  if(count)buttons[count-1].style.setProperty('--progress',String(fingerDwell.progress));
  if(selected)select(selected);return;
 }
 fingerDwell.reset();hint.textContent='APUNTA A UN EFECTO CON EL ÍNDICE';
 const rect=stage.getBoundingClientRect();let target=null,point=null;
 for(const hand of hands){const p=pointOnStage(hand[8],output,rect);const hit=buttons.find(b=>{const r=b.getBoundingClientRect();return p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;});if(hit){target=Number(hit.dataset.mode);point=p;break;}point=p;}
 $('pointer').hidden=!point;if(point){$('pointer').style.left=`${point.x-rect.left}px`;$('pointer').style.top=`${point.y-rect.top}px`;}
 const selected=dwell.update(target,now);if(target)buttons[target-1].style.setProperty('--progress',String(dwell.progress));if(selected)select(selected);
}
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden||!state.active||!state.workerReady||!video.videoWidth||video.readyState<2)return;
 ensureSize();
 if(state.auto&&now>=state.nextMode){select(state.mode%10+1,false);state.nextMode=now+state.autoSeconds*1000;}
 const profile=performanceProfile(state.light,mobile),renderDue=!state.light||lightClock.due(now),inferenceDue=!state.busy&&now-state.lastInference>=profile.inferenceMs&&video.currentTime!==state.lastVideoTime;
 if(renderDue||inferenceDue)drawSource();
 if(renderDue){const fresh=now-state.lastVision<800?state.vision:null;engine.light=state.light;engine.render(source,output,fresh,effectOrder[state.mode-1],now,1.5);if(state.filter)applyGrain();if(state.recording)interfaceVideo.draw();state.fps=state.fps*.9+1000/Math.max(1,now-lastTick)*.1;lastTick=now;state.frames++;}
 // Gesture selection is checked on every animation frame, independent of effect redraws.
 handSelection(now);
 if(inferenceDue){state.busy=true;state.lastInference=now;state.lastVideoTime=video.currentTime;visionClient.analyze(source,{time:now,mode:effectOrder[state.mode-1],gestures:state.gestures,mobile,light:state.light}).then(acceptVision).catch(e=>{state.visionError=e.message;console.warn('Vision frame:',e.message);}).finally(()=>{state.busy=false;});}
 if(state.recording){const elapsed=Math.floor((now-recordStart)/1000);$('record-time').textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(elapsed%60).padStart(2,'0')}`;}
}
function downloadRecording(){if(!lockedBlobURL)return;const link=document.createElement('a');link.href=lockedBlobURL;link.download=savedName;document.body.append(link);link.click();link.remove();}
async function startRecording(){
 if(!state.active||state.recording||state.preparingRecord)return;
 const mime=recordingMime(globalThis.MediaRecorder,apple);
 if(!mime||typeof output.captureStream!=='function'){toast('ESTE NAVEGADOR NO ADMITE GRABAR EL VIDEO.');return;}
 let stream;state.preparingRecord=true;$('light-mode').disabled=true;
 try{
  const capture=await interfaceVideo.prepare(mobile,state.light);if(!state.active)throw Error('LA CÁMARA SE DETUVO. REINTENTA.');
  recordShape=[output.width,output.height];stream=capture.captureStream(performanceProfile(state.light,mobile).fps);
  const instance=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:state.light?(mobile?1200000:1800000):(mobile?2000000:4000000)});recorder=instance;
  const parts=[];
  instance.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
  instance.onerror=()=>{toast('NO SE PUDO COMPLETAR LA GRABACIÓN.');stopRecording();};
  instance.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());
   if(!parts.length){toast('NO SE PUDO GUARDAR EL VIDEO. REINTENTA.');return;}
   const type=instance.mimeType||mime,blob=new Blob(parts,{type});savedName=`glitch-slices-${Date.now()}.${type.includes('mp4')?'mp4':'webm'}`;
   if(lockedBlobURL)URL.revokeObjectURL(lockedBlobURL);lockedBlobURL=URL.createObjectURL(blob);
   savedFile=typeof File==='function'?new File([blob],savedName,{type}):null;
   $('saved-preview').src=lockedBlobURL;$('share-video').hidden=!(savedFile&&navigator.canShare?.({files:[savedFile]}));
   $('saved-dialog').showModal();if(!apple)downloadRecording();
  };
  instance.start(1000);state.recording=true;recordStart=performance.now();$('record').setAttribute('aria-pressed','true');$('record').setAttribute('aria-label','Detener y guardar video');$('record-time').hidden=false;
 }catch(e){stream?.getTracks().forEach(t=>t.stop());recordShape=null;toast(errorMessage(e));}finally{state.preparingRecord=false;$('light-mode').disabled=state.recording;}
}
function stopRecording(){if(state.recording)interfaceVideo.draw();if(recorder&&recorder.state!=='inactive')recorder.stop();state.recording=false;recordShape=null;$('light-mode').disabled=false;$('record').setAttribute('aria-pressed','false');$('record').setAttribute('aria-label','Grabar video');$('record-time').hidden=true;}
$('download-video').addEventListener('click',downloadRecording);
$('share-video').addEventListener('click',async()=>{if(!savedFile)return;try{await navigator.share({files:[savedFile],title:'GLITCH SLICES'});}catch(e){if(e.name!=='AbortError')toast('USA DESCARGAR PARA GUARDAR EL VIDEO.');}});
function immersive(enabled){document.body.classList.toggle('immersive',enabled);$('exit').hidden=!enabled;}
async function full(){if(document.body.classList.contains('immersive')){if(document.fullscreenElement)await document.exitFullscreen();else if(document.webkitFullscreenElement)await document.webkitExitFullscreen();immersive(false);return;}immersive(true);try{const request=stage.requestFullscreen||stage.webkitRequestFullscreen;if(request)await request.call(stage);}catch{toast('VISTA INMERSIVA ACTIVADA. DOBLE TAP PARA SALIR.');}}
$('start').addEventListener('click',start);
$('auto').addEventListener('change',e=>{state.auto=e.target.checked;state.nextMode=performance.now()+state.autoSeconds*1000;dwell.reset();});
$('auto-seconds').addEventListener('input',e=>{state.autoSeconds=Number(e.target.value);$('auto-value').textContent=state.autoSeconds+' S';if(state.auto)state.nextMode=performance.now()+state.autoSeconds*1000;});
$('light-mode').addEventListener('change',e=>{state.light=e.target.checked;lightClock.reset();engine.reset();if(state.active)ensureSize();});
$('filter').addEventListener('change',e=>{state.filter=e.target.checked;engine.reset();});
$('mirror').addEventListener('change',e=>{state.mirror=e.target.checked;state.lastReset=performance.now();reset();});
$('gestures').addEventListener('change',e=>{state.gestures=e.target.checked;dwell.reset();fingerDwell.reset();$('pointer').hidden=true;});
$('gesture-mode').addEventListener('change',e=>{state.gestureMode=e.target.value;dwell.reset();fingerDwell.reset();$('pointer').hidden=true;});
$('record').addEventListener('click',()=>state.recording?stopRecording():startRecording());
$('options-button').addEventListener('click',()=>{const opened=$('options').hidden;$('options').hidden=!opened;$('options-button').setAttribute('aria-expanded',String(opened));});
$('camera').addEventListener('click',async()=>{try{if(!state.stream){await start();return;}if(matchMedia('(pointer:coarse)').matches){state.facing=state.facing==='user'?'environment':'user';await openCamera();}else{await enumerateCameras();$('camera-dialog').showModal();}}catch(e){toast(errorMessage(e));}});
$('use-camera').addEventListener('click',async()=>{try{$('use-camera').disabled=true;await openCamera($('device').value);$('camera-dialog').close();}catch(e){toast(errorMessage(e));}finally{$('use-camera').disabled=false;}});
$('fullscreen').addEventListener('click',full);$('exit').addEventListener('click',full);
stage.addEventListener('dblclick',e=>{if(!e.target.closest('button'))full();});
stage.addEventListener('click',e=>{if(document.body.classList.contains('immersive')&&!e.target.closest('button')){$('exit').hidden=false;clearTimeout(exitTimer);exitTimer=setTimeout(()=>$('exit').hidden=true,2200);}});
document.addEventListener('fullscreenchange',()=>immersive(Boolean(document.fullscreenElement)));
document.addEventListener('webkitfullscreenchange',()=>immersive(Boolean(document.webkitFullscreenElement)));
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||$('camera-dialog').open||$('saved-dialog').open)return;if(/^[0-9]$/.test(e.key)){e.preventDefault();select(e.key==='0'?10:Number(e.key));}if(e.key==='Escape'){if(!document.fullscreenElement)immersive(false);}if(e.key.toLowerCase()==='f'){$('mirror').click();}if(e.key.toLowerCase()==='t'){$('auto').click();}});
new ResizeObserver(()=>{if(state.active)ensureSize();}).observe(stage);
window.addEventListener('pagehide',()=>{if(state.recording)stopRecording();state.active=false;state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;visionClient?.close();visionClient=null;state.workerReady=false;state.busy=false;initPromise=null;});
window.addEventListener('pageshow',()=>{if(!state.active){$('welcome').hidden=false;$('start').disabled=false;$('record').disabled=true;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state.recording)stopRecording();}else if(state.active){video.play().catch(()=>{state.active=false;$('welcome').hidden=false;$('start').disabled=false;});}});
const reduced=matchMedia('(prefers-reduced-motion:reduce)');let glitchTimer;function titleGlitch(){glitchTimer=setTimeout(()=>{if(!reduced.matches&&!document.hidden){document.querySelector('h1').classList.add('glitch');setTimeout(()=>document.querySelector('h1').classList.remove('glitch'),1100);}titleGlitch();},4000+Math.random()*4000);}titleGlitch();requestAnimationFrame(tick);
// Read-only diagnostics for local acceptance tests; no camera imagery is exposed.
window.glitchDiagnostics=()=>({mode:state.mode,light:state.light,targetFps:state.light?12:null,recordingFps:state.light?12:30,renderedFrames:state.frames,recording:state.recording,streamId:state.stream?.id,canvas:[output.width,output.height],visionReady:state.workerReady,visionBackend:visionClient?.mode,visionError:state.visionError,hasFace:Boolean(state.vision?.mesh),hasPose:Boolean(state.vision?.pose),handsCount:state.vision?.hands?.length||0,mask:Boolean(state.vision?.mask),history:engine.history.length,stats:{...engine.stats}});



