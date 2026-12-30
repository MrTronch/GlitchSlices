export function performanceProfile(light,mobile){return light?{fps:12,width:mobile?480:640,height:mobile?480:640,inferenceMs:mobile?135:100,glassSize:mobile?24:32,glassMs:200,recordLimit:mobile?720:960}:{fps:30,width:mobile?640:960,height:mobile?640:1280,inferenceMs:mobile?135:100,glassSize:mobile?40:80,glassMs:mobile?100:65,recordLimit:mobile?960:1440};}
// Advance deadlines rather than discarding the fractional remainder (12 FPS on 60 Hz).
export class FrameClock{
 constructor(fps=12){this.interval=1000/fps;this.reset();}
 reset(){this.next=null;}
 due(now){if(this.next===null){this.next=now+this.interval;return true;}if(now+.01<this.next)return false;this.next+=this.interval;if(this.next<=now)this.next=now+this.interval;return true;}
}
