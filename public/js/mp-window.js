// music player as a movable, resizable widget. One anchor for both: the pill sits at it, the card opens from it.
(()=>{const mp=document.getElementById('mp'),pill=document.getElementById('mpPill');if(!mp||!pill)return;
 const K=document.body.dataset.mpLay||'sv-mp-lay2',vw=()=>document.documentElement.clientWidth,vh=()=>innerHeight,M=10,mob=()=>vw()<=860;let L={};try{L=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const rz=document.createElement('div');rz.className='mp-rz';rz.title='drag to resize';rz.setAttribute('aria-hidden','true');mp.appendChild(rz);
 const fitCls=()=>{placeYt();if(mp.classList.contains('mini'))return;const r=mp.getBoundingClientRect();if(!r.width)return;const sz=mp.classList.contains('sized');mp.classList.toggle('w-s',r.width<340);mp.classList.toggle('w-xs',r.width<270);if(!mp.classList.contains('h-s'))mp._h0=r.height;const H=mp._h0||r.height;mp.classList.toggle('h-s',sz&&H<250);mp.classList.toggle('h-xs',sz&&H<190)};
 new ResizeObserver(fitCls).observe(mp);
 // anchor: which side, and whether it hangs from the top or stands on the bottom
 const A=()=>L.a||{side:'l',v:'b',y:1};
 function putP(){const a=A(),w=pill.offsetWidth||200,h=pill.offsetHeight||44;if(!L.a){pill.style.cssText='';return}
  const x=a.side==='r'?vw()-w-M:M,y=a.v==='t'?a.y*vh():a.y*vh()-h;Object.assign(pill.style,{left:cl(x,M,vw()-w-M)+'px',top:cl(y,M,vh()-h-M)+'px',right:'auto',bottom:'auto'})}
 function putW(){const a=A(),W=cl(L.w?L.w.w:(mob()?vw()-16:Math.min(400,vw()-32)),240,vw()-2*M);mp.style.width=W+'px';mp.style.right='auto';mp.style.bottom='auto';
  if(L.w&&L.w.h){mp.style.height=cl(L.w.h,150,vh()-2*M)+'px';mp.classList.add('sized')}else{mp.style.height='';mp.classList.remove('sized')}
  if(!L.a){mp.style.left=mp.style.top='';mp.style.right=mp.style.bottom='';if(mob()){mp.style.width=''}mp.style.transformOrigin='0 100%';fitCls();return}
  const H=mp.offsetHeight||480,pr={x:a.side==='r'?vw()-M:M,y:a.y*vh()};
  mp.style.left=cl(a.side==='r'?pr.x-W:pr.x,M,vw()-W-M)+'px';mp.style.top=cl(a.v==='t'?pr.y:pr.y-H,M,vh()-H-M)+'px';
  mp.style.transformOrigin=(a.side==='r'?'100% ':'0 ')+(a.v==='t'?'0':'100%');fitCls()}
 // remember an anchor from any box on screen: nearest side, nearest edge
 const anchorFrom=r=>{const top=r.top+r.height/2<vh()/2;L.a={side:r.left+r.width/2>vw()/2?'r':'l',v:top?'t':'b',y:(top?r.top:r.bottom)/vh()};save()};
 const drag=(el,on)=>el.addEventListener('pointerdown',e=>{if(e.button>0)return;on(e)});
 const track=(mv,up)=>{const u=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);up()};addEventListener('pointermove',mv,{passive:true});addEventListener('pointerup',u);addEventListener('pointercancel',u)};
 drag(mp.querySelector('.mp-bar'),e=>{if(e.target.closest('button'))return;e.preventDefault();const r=mp.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;let moved=0,raf=0,lx=0,ly=0;
  track(ev=>{lx=ev.clientX;ly=ev.clientY;if(!moved){moved=1;mp.classList.add('drag')}if(!raf)raf=requestAnimationFrame(()=>{raf=0;mp.style.left=cl(lx-ox,M,vw()-r.width-M)+'px';mp.style.top=cl(ly-oy,M,vh()-mp.offsetHeight-M)+'px'})},
   ()=>{mp.classList.remove('drag');if(moved){mp.classList.add('snap');setTimeout(()=>mp.classList.remove('snap'),550);const h=mp.offsetHeight,x=cl(lx-ox,M,vw()-r.width-M),y=cl(ly-oy,M,vh()-h-M);anchorFrom({left:x,top:y,width:r.width,height:h,right:x+r.width,bottom:y+h});putW();putP()}})});
 // resize from any edge or corner
 const edges=['n','s','e','w','nw','ne','sw'].map(d=>{const h=document.createElement('div');h.className='mp-eg '+d;h.dataset.d=d;h.setAttribute('aria-hidden','true');mp.appendChild(h);return h});
 const sizer=(el,d)=>drag(el,e=>{e.preventDefault();e.stopPropagation();const r=mp.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;mp.classList.remove('mini');mp.classList.add('drag','sized');mp._h0=0;
  Object.assign(mp.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});let raf=0,lx=sx,ly=sy;
  const apply=()=>{raf=0;const dx=lx-sx,dy=ly-sy;let L0=r.left,T0=r.top,W0=r.width,H0=r.height;
   if(d.includes('e'))W0=cl(r.width+dx,240,vw()-r.left-M);if(d.includes('w')){W0=cl(r.width-dx,240,r.right-M);L0=r.right-W0}
   if(d.includes('s'))H0=cl(r.height+dy,150,vh()-r.top-M);if(d.includes('n')){H0=cl(r.height-dy,150,r.bottom-M);T0=r.bottom-H0}
   Object.assign(mp.style,{left:L0+'px',top:T0+'px',width:W0+'px',height:H0+'px'})};
  track(ev=>{lx=ev.clientX;ly=ev.clientY;if(!raf)raf=requestAnimationFrame(apply)},()=>{apply();mp.classList.remove('drag');const q=mp.getBoundingClientRect();L.w={w:q.width,h:q.height};anchorFrom(q);putW();putP()})});
 sizer(rz,'se');edges.forEach(h=>sizer(h,h.dataset.d));
 // the three dots work like window buttons: close, minimise to a mini player, zoom
 const dots=mp.querySelectorAll('.mp-bar i');const tl=['Close','Minimise','Zoom'];dots.forEach((d,i)=>{d.setAttribute('role','button');d.setAttribute('aria-label',tl[i]+' player');d.title=tl[i].toLowerCase();d.tabIndex=0});
 const act=i=>{if(i===0){document.getElementById('mpX').click();return}if(i===1){mp.classList.toggle('mini');L.mini=mp.classList.contains('mini');save();putW();setTimeout(placeYt,0);return}
  mp.classList.remove('mini','h-s','h-xs');mp._h0=0;L.mini=false;if('big' in L){L.w=L.big;delete L.big}else{L.big=L.w||null;L.w={w:Math.min(vw()-2*M,mob()?vw():560),h:vh()-2*M}}if(!L.w)delete L.w;save();putW();setTimeout(placeYt,0)};
 dots.forEach((d,i)=>{d.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('click',e=>{e.stopPropagation();act(i)});d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act(i)}})});
 if(L.mini)mp.classList.add('mini');
 mp.querySelector('.mp-bar').addEventListener('dblclick',e=>{if(e.target.closest('button'))return;delete L.w;save();putW()});
 let eat=0,snT=0;pill.addEventListener('click',e=>{if(eat){e.stopImmediatePropagation();e.preventDefault();eat=0}},true);
 pill.querySelectorAll('img').forEach(i=>i.draggable=false);pill.addEventListener('dragstart',e=>e.preventDefault());
 drag(pill,e=>{e.preventDefault();const r=pill.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top,sx=e.clientX,sy=e.clientY;let moved=0,raf=0,lx=0,ly=0;
  track(ev=>{lx=ev.clientX;ly=ev.clientY;if(!moved&&Math.hypot(lx-sx,ly-sy)<7)return;if(!moved){moved=1;pill.classList.remove('snap');pill.classList.add('drag')}
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;Object.assign(pill.style,{left:cl(lx-ox,0,vw()-r.width)+'px',top:cl(ly-oy,0,vh()-r.height)+'px',right:'auto',bottom:'auto'})})},
   ()=>{if(!moved)return;eat=1;setTimeout(()=>eat=0,350);pill.classList.remove('drag');pill.classList.add('snap');clearTimeout(snT);snT=setTimeout(()=>pill.classList.remove('snap'),550);const x=cl(lx-ox,0,vw()-r.width),y=cl(ly-oy,0,vh()-r.height);anchorFrom({left:x,top:y,width:r.width,height:r.height,bottom:y+r.height});putP()})});
 new ResizeObserver(()=>{if(!pill.classList.contains('drag'))putP()}).observe(pill);
 new MutationObserver(()=>{if(!mp.hidden)putW()}).observe(mp,{attributes:true,attributeFilter:['hidden']});
 let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{putP();putW()},120)});
 putP();putW()})();
