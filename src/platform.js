export function appleBrowser(nav=navigator){
 const ua=nav.userAgent||'';
 return /iPad|iPhone|iPod/.test(ua)||(/Mac/.test(nav.platform||'')&&nav.maxTouchPoints>1)||(/AppleWebKit/.test(ua)&&!/(Chrome|Chromium|Edg|OPR|Android)/.test(ua));
}
export function recordingMime(Recorder,apple=false){
 if(!Recorder)return null;
 const mp4=['video/mp4;codecs=avc1.42E01E','video/mp4'],webm=['video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm'];
 return (apple?[...mp4,...webm]:[...webm,...mp4]).find(type=>typeof Recorder.isTypeSupported==='function'?Recorder.isTypeSupported(type):type==='video/mp4')||null;
}
