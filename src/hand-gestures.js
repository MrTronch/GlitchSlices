// Joint angles and palm-relative distances work with either mirrored hand.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function angle(a,b,c){const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z];const dot=u.reduce((s,x,i)=>s+x*v[i],0),length=Math.hypot(...u)*Math.hypot(...v);return length?Math.acos(Math.max(-1,Math.min(1,dot/length)))*180/Math.PI:0;}
export function countRaisedFingers(hand,aspect=1){
 if(!hand||hand.length<21||hand.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))return 0;
 const h=hand.map(p=>({x:p.x*aspect,y:p.y,z:(p.z||0)*aspect}));
 let count=0;
 for(const [mcp,pip,dip,tip] of [[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){
  if(angle(h[mcp],h[pip],h[dip])>155&&angle(h[pip],h[dip],h[tip])>150&&distance(h[0],h[tip])>distance(h[0],h[pip])*1.12)count++;
 }
 if(angle(h[1],h[2],h[3])>140&&angle(h[2],h[3],h[4])>150&&distance(h[4],h[5])>distance(h[3],h[5])*1.1&&distance(h[0],h[4])>distance(h[0],h[2])*1.25)count++;
 return count;
}
export function totalRaisedFingers(hands,aspect=1){return Math.min(10,(hands||[]).slice(0,2).reduce((n,h)=>n+countRaisedFingers(h,aspect),0));}
