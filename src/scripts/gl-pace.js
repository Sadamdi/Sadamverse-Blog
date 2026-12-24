// Keeps a three.js scene light: while nothing is happening it draws at a lower frame rate,
// and when frames come in slow it lowers the pixel ratio a step at a time (never raises it again,
// so it can't flip back and forth). Idea from pmndrs' "scaling performance" guide.
// cap(n) limits every frame to n a second (0 lifts it), ratio(n) sets the pixel ratio the steps start from.
export function pacer(renderer,{min=1,idleFps=30}={}){
 let max=0,pr=renderer.getPixelRatio(),acc=0,n=0,last=0,lastIdle=true,lastDraw=0;
 return {
  // call at the start of a frame; false means skip drawing this one
  draw(now,idle){const lim=idle?(max?Math.min(max,idleFps):idleFps):max;if(lim&&now-lastDraw<1000/lim-3)return false;
   const gap=now-last;if(last&&!idle&&!lastIdle&&gap<100){acc+=gap;n++}
   last=lastDraw=now;lastIdle=idle;
   if(n>=90){const avg=acc/n;acc=n=0;if(avg>(max?1000/max+8:24)&&pr>min){pr=Math.max(min,Math.round((pr-.25)*100)/100);renderer.setPixelRatio(pr)}}
   return true},
  cap(n){max=n},setRatio(v){if(v===pr)return;pr=v;acc=n=0;renderer.setPixelRatio(v)},
  get ratio(){return pr}}}
