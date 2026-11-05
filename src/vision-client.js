import {appleBrowser} from './platform.js';
export class VisionClient{
 constructor(){this.mode=null;this.worker=null;this.runtime=null;this.pending=null;this.closed=false;}
 async init(){
  if(!appleBrowser()&&typeof Worker!=='undefined'&&typeof createImageBitmap==='function'){
   try{await this.initWorker();this.mode='worker';return;}catch(e){this.worker?.terminate();this.worker=null;console.info('Using DOM vision fallback:',e.message);}
  }
  await this.initMain();
 }
 initWorker(){return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./vision-worker.js',import.meta.url));this.worker=worker;
  const timer=setTimeout(()=>reject(Error('Vision worker startup timeout')),30000);
  worker.onerror=()=>{clearTimeout(timer);if(this.pending){clearTimeout(this.pending.timer);this.pending.reject(Error('Vision worker failed'));this.pending=null;}reject(Error('Vision worker unavailable'));};
  worker.onmessage=({data})=>{
   if(data.type==='ready'){clearTimeout(timer);resolve();}
   else if(data.type==='error'){clearTimeout(timer);reject(Error(data.message));}
   else if(this.pending){const pending=this.pending;this.pending=null;clearTimeout(pending.timer);data.type==='result'?pending.resolve(data):pending.reject(Error(data.message));}
  };worker.postMessage({type:'init'});
 });}
 async initMain(){
  const {createVisionRuntime}=await import('./vision-runtime.js');const runtime=createVisionRuntime();
  await runtime.init();if(this.closed){runtime.close();throw Error('Vision closed');}this.runtime=runtime;this.mode='main';
 }
 async analyze(canvas,options){
  if(this.closed)throw Error('Vision closed');
  if(this.mode==='main')return this.runtime.analyze(canvas,options);
  try{
   const bitmap=await createImageBitmap(canvas);
   if(this.closed){bitmap.close();throw Error('Vision closed');}
   return await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{this.pending=null;reject(Error('Vision frame timeout'));},20000);this.pending={resolve,reject,timer};
    try{this.worker.postMessage({type:'frame',bitmap,...options},[bitmap]);}catch(e){clearTimeout(timer);this.pending=null;bitmap.close();reject(e);}
   });
  }catch(e){
   if(this.closed)throw e;
   this.worker?.terminate();this.worker=null;await this.initMain();return this.runtime.analyze(canvas,options);
  }
 }
 close(){this.closed=true;this.worker?.terminate();if(this.pending){clearTimeout(this.pending.timer);this.pending.reject(Error('Vision closed'));this.pending=null;}this.runtime?.close();}
}
