// Keeps a three.js scene light: while nothing is happening it draws at a lower frame rate,
// and when frames come in slow it lowers the pixel ratio a step at a time (never raises it again,
// so it can't flip back and forth). Idea from pmndrs' "scaling performance" guide.
export function pacer(renderer,{min=1,idleFps=30}={}){
 let pr=renderer.getPixelRatio(),acc=0,n=0,last=0,lastIdle=true,lastDraw=0;
 return {
  // call at the start of a frame; false means skip drawing this one
  draw(now,idle){if(idle&&now-lastDraw<1000/idleFps-3)return false;
   const gap=now-last;if(last&&!idle&&!lastIdle&&gap<100){acc+=gap;n++}
   last=lastDraw=now;lastIdle=idle;
   if(n>=90){const avg=acc/n;acc=n=0;if(avg>24&&pr>min){pr=Math.max(min,Math.round((pr-.25)*100)/100);renderer.setPixelRatio(pr)}}
   return true},
  get ratio(){return pr}}}
