let runtime;
self.onmessage=async({data})=>{
 if(data.type==='init'){try{const {createVisionRuntime}=await import('./vision-runtime.js');runtime=createVisionRuntime();await runtime.init();self.postMessage({type:'ready'});}catch(e){self.postMessage({type:'error',message:String(e.message)});}return;}
 try{self.postMessage(await runtime.analyze(data.bitmap,data));}catch(e){self.postMessage({type:'frame-error',message:String(e.message),time:data.time});}finally{data.bitmap?.close();}
};
