// The music player's box. On a wide screen it is a window: drag it by its bar, resize it from any edge, corner or with the
// arrow keys. On a phone it is a sheet at the bottom with three heights: small, half and full. player.js does the music.
// One anchor for the window and the pill: the pill sits at it, the window opens from it.
(()=>{
 const mp=document.getElementById('mp'),pill=document.getElementById('mpPill');if(!mp||!pill)return;
 const K=document.body.dataset.mpLay||'sv-mp-lay2',M=10,MINW=280,MINH=200;
 const vw=()=>document.documentElement.clientWidth,vh=()=>innerHeight,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>typeof v==='number'&&isFinite(v);
 const bar=mp.querySelector('.mp-bar'),grab=mp.querySelector('.mp-grab'),now=mp.querySelector('.mp-now'),coarse=matchMedia('(pointer:coarse)');

 // ---------- what is remembered on this device
 //   a   anchor of the pill and the window: side l/r, v = hangs from the top or stands on the bottom, y = share of the height
 //   w   size of the window {w,h} · big: the size before a zoom · mini: only the controls
 //   sh  height of the sheet held upright (s, h or f) · sl: the same on its side
 let L={};try{L=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 if(typeof L!=='object'||Array.isArray(L))L={};
 if(L.a&&!(num(L.a.y)&&/^[lr]$/.test(L.a.side)&&/^[tb]$/.test(L.a.v)))delete L.a;
 for(const k of['w','big'])if(L[k]&&!(num(L[k].w)&&num(L[k].h)))delete L[k];
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}};
 const sheet=()=>vw()<=860||(coarse.matches&&vh()<=500),short=()=>vh()<460,sk=()=>vw()>vh()?'sl':'sh';

 // ---------- the layout follows the size. offsetWidth and offsetHeight don't see transforms: the opening turn squashes the
 // box to nothing on screen, and measuring that once left the player stuck without its tabs. Nothing is kept from an
 // earlier size, only 10px of slack so a class doesn't flicker at its limit.
 function fit(){
  const W=mp.offsetWidth,H=mp.offsetHeight,c=mp.classList;if(!W||!H)return;
  const set=(k,on)=>c.toggle(k,on),under=(k,v,lim)=>v<lim+(c.contains(k)?10:0),mini=c.contains('mini');
  const wide=!mini&&W>=620&&H>=210&&under('wide',H,440);
  const s=!mini&&!wide&&under('h-s',H,300);
  set('wide',wide);set('h-s',s);set('w-s',W<340);
  set('h-v',!mini&&under('h-v',H,wide?262:s?236:420));set('h-c',!mini&&under('h-c',H,wide?300:c.contains('sheet')?600:420));
  if(window.placeYt)placeYt();
 }
 new ResizeObserver(fit).observe(mp);

 // ---------- places
 const A=()=>L.a||{side:'l',v:'b',y:1};
 function putP(){const a=A(),w=pill.offsetWidth||200,h=pill.offsetHeight||44;if(!L.a){pill.style.cssText='';return}
  const x=a.side==='r'?vw()-w-M:M,y=a.v==='t'?a.y*vh():a.y*vh()-h;Object.assign(pill.style,{left:cl(x,M,vw()-w-M)+'px',top:cl(y,M,vh()-h-M)+'px',right:'auto',bottom:'auto'})}
 const clear=()=>['left','top','right','bottom','width','height','transformOrigin'].forEach(k=>mp.style[k]='');
 const level=()=>{const s=L[sk()];return s==='s'||s==='f'?s:short()?'f':'h'};
 function putW(){
  const c=mp.classList,on=sheet();c.toggle('sheet',on);clear();
  if(on){const s=level();c.remove('mini','sized');for(const k of['s','h','f'])c.toggle('sh-'+k,k===s);
   grab.setAttribute('aria-label','Player height: '+{s:'small',h:'half',f:'full'}[s]);fit();return}
  c.remove('sh-s','sh-h','sh-f');c.toggle('mini',!!L.mini);c.toggle('sized',!!L.w&&!L.mini);
  if(L.w){mp.style.width=cl(L.w.w,MINW,vw()-2*M)+'px';if(!L.mini)mp.style.height=cl(L.w.h,MINH,vh()-2*M)+'px'}
  if(L.a){const a=L.a,W=mp.offsetWidth,H=mp.offsetHeight,y=a.y*vh();
   Object.assign(mp.style,{right:'auto',bottom:'auto',left:cl(a.side==='r'?vw()-M-W:M,M,Math.max(M,vw()-W-M))+'px',top:cl(a.v==='t'?y:y-H,M,Math.max(M,vh()-H-M))+'px',transformOrigin:(a.side==='r'?'100% ':'0 ')+(a.v==='t'?'0':'100%')})}
  fit()}
 let snT=0;const glide=()=>{mp.classList.add('snap');clearTimeout(snT);snT=setTimeout(()=>mp.classList.remove('snap'),550)},still=()=>mp.classList.remove('snap'); // a new drag starts from where the box is going, not from halfway through a glide
 // remember an anchor from any box on screen: nearest side, nearest edge
 const anchorFrom=r=>{const top=r.top+r.height/2<vh()/2;L.a={side:r.left+r.width/2>vw()/2?'r':'l',v:top?'t':'b',y:(top?r.top:r.bottom)/vh()};save()};

 // ---------- one finger or the mouse. The pointer is captured once it moves, so a video under it can't swallow the drag
 const press=(el,on)=>el.addEventListener('pointerdown',e=>{if(e.button>0||!e.isPrimary)return;on(e)});
 function track(el,e,mv,up,slack=3){const id=e.pointerId,sx=e.clientX,sy=e.clientY;let x=sx,y=sy,moved=false,raf=0;
  const run=()=>{raf=0;mv(x-sx,y-sy)};
  const m=ev=>{if(ev.pointerId!==id)return;x=ev.clientX;y=ev.clientY;if(!moved){if(Math.hypot(x-sx,y-sy)<slack)return;moved=true;try{el.setPointerCapture(id)}catch{}}if(!raf)raf=requestAnimationFrame(run)};
  const u=ev=>{if(ev.pointerId!==id)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);if(raf){cancelAnimationFrame(raf);run()}up(moved)};
  addEventListener('pointermove',m,{passive:true});addEventListener('pointerup',u);addEventListener('pointercancel',u)}
 const own=e=>e.target.closest('button:not(.mp-grab),[role=button],a,input');

 // ---------- the window: drag the bar, it glides to the nearest side
 function dragWindow(e){e.preventDefault();still();const x0=mp.offsetLeft,y0=mp.offsetTop;
  track(bar,e,(dx,dy)=>{mp.classList.add('drag');Object.assign(mp.style,{right:'auto',bottom:'auto',left:cl(x0+dx,M,vw()-mp.offsetWidth-M)+'px',top:cl(y0+dy,M,vh()-mp.offsetHeight-M)+'px'})},
   moved=>{mp.classList.remove('drag');if(!moved)return;glide();const l=mp.offsetLeft,t=mp.offsetTop,w=mp.offsetWidth,h=mp.offsetHeight;anchorFrom({left:l,top:t,width:w,height:h,bottom:t+h});putW();putP()})}
 // resize from any edge or corner; the window keeps its side of the screen
 const grown=(l,t,w,h)=>{const v=L.a?L.a.v:t+h/2<vh()/2?'t':'b';L.a={side:L.a?L.a.side:'l',v,y:(v==='t'?t:t+h)/vh()};L.w={w,h};delete L.big;save();glide();putW();putP()};
 const sizer=(el,d)=>press(el,e=>{e.preventDefault();e.stopPropagation();still();const l=mp.offsetLeft,t=mp.offsetTop,w=mp.offsetWidth,h=mp.offsetHeight,r=l+w,b=t+h;let q=[l,t,w,h];
  track(el,e,(dx,dy)=>{mp.classList.add('drag','sized');let[x,y,W,H]=[l,t,w,h];
   if(d.includes('e'))W=cl(w+dx,MINW,vw()-l-M);if(d.includes('w')){W=cl(w-dx,MINW,r-M);x=r-W}
   if(d.includes('s'))H=cl(h+dy,MINH,vh()-t-M);if(d.includes('n')){H=cl(h-dy,MINH,b-M);y=b-H}
   q=[x,y,W,H];Object.assign(mp.style,{right:'auto',bottom:'auto',left:x+'px',top:y+'px',width:W+'px',height:H+'px'})},
   moved=>{mp.classList.remove('drag');if(moved)grown(...q)})});
 for(const d of['n','s','e','w','nw','ne','sw']){const h=document.createElement('div');h.className='mp-eg '+d;h.setAttribute('aria-hidden','true');mp.append(h);sizer(h,d)}
 const rz=document.createElement('button');rz.type='button';rz.className='mp-rz';rz.title='drag to resize';rz.setAttribute('aria-label','Resize the player with the arrow keys');mp.append(rz);sizer(rz,'se');
 rz.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k)return;e.preventDefault();still();const s=e.shiftKey?80:24,w=cl(mp.offsetWidth+k[0]*s,MINW,vw()-2*M),h=cl(mp.offsetHeight+k[1]*s,MINH,vh()-2*M);
  grown(mp.offsetLeft,cl(mp.offsetTop,M,vh()-h-M),w,h)});

 // ---------- the sheet: pull its top up or down; it settles on the nearest height, and closes when it is thrown past the small one
 const heights=()=>{const c=mp.classList,was=['s','h','f'].filter(k=>c.contains('sh-'+k)),px=mp.style.height,o={};mp.style.height='';mp.style.transition='none';
  for(const k of short()?['s','f']:['s','h','f']){c.remove('sh-s','sh-h','sh-f');c.add('sh-'+k);o[k]=mp.offsetHeight}
  c.remove('sh-s','sh-h','sh-f');was.forEach(k=>c.add('sh-'+k));mp.style.height=px;void mp.offsetHeight;mp.style.transition='';return o};
 const setLevel=s=>{L[sk()]=s;save();putW()};
 function dragSheet(e){const el=e.currentTarget,hs=heights(),h0=mp.offsetHeight;let h=h0,v=0,t0=performance.now();
  track(el,e,(dx,dy)=>{mp.classList.add('drag');const n=cl(h0-dy,40,hs.f),t=performance.now(),dt=Math.max(8,t-t0);v=v*.6+(n-h)/dt*.4;h=n;t0=t;mp.style.height=h+'px'},
   moved=>{mp.classList.remove('drag');if(!moved)return;eatG=performance.now();if(performance.now()-t0>90)v=0;const to=h+v*200;void mp.offsetHeight;
    if(to<hs.s*.6){document.getElementById('mpX').click();setTimeout(()=>{if(mp.hidden)mp.style.height=''},300);return}
    setLevel(Object.keys(hs).sort((a,b)=>Math.abs(hs[a]-to)-Math.abs(hs[b]-to))[0])})}
 let eatG=-1e3;
 const next=()=>{const s=level();return s==='s'?short()?'f':'h':s==='h'?'f':short()?'s':'h'};
 grab.addEventListener('click',e=>{if(e.detail&&performance.now()-eatG<350)return;setLevel(next())});
 grab.addEventListener('keydown',e=>{const o=short()?['s','f']:['s','h','f'],i=o.indexOf(level()),k={ArrowUp:1,ArrowDown:-1}[e.key];if(!k)return;e.preventDefault();setLevel(o[cl(i+k,0,o.length-1)])});

 press(bar,e=>{if(own(e))return;sheet()?dragSheet(e):dragWindow(e)});
 press(now,e=>{if(sheet()&&!own(e))dragSheet(e)});
 // the search box needs room for the results and the phone's keyboard
 mp.addEventListener('focusin',e=>{if(sheet()&&e.target.id==='mpQi'&&level()!=='f')setLevel('f')});

 // ---------- the three dots work like window buttons: close, minimise, zoom
 const dots=bar.querySelectorAll('i'),tl=['Close','Minimise','Zoom'];dots.forEach((d,i)=>{d.setAttribute('role','button');d.setAttribute('aria-label',tl[i]+' player');d.title=tl[i].toLowerCase();d.tabIndex=0});
 const act=i=>{if(i===0){document.getElementById('mpX').click();return}
  if(sheet()){const s=level(),mid=short()?'f':'h';setLevel(i===1?(s==='s'?mid:'s'):(s==='f'?short()?'s':'h':'f'));return}
  glide();
  if(i===1)L.mini=!L.mini;
  else{L.mini=false;if('big' in L){L.w=L.big;delete L.big}else{L.big=L.w||null;L.w={w:Math.min(vw()-2*M,560),h:vh()-2*M}}if(!L.w)delete L.w}
  save();putW()};
 dots.forEach((d,i)=>{d.addEventListener('click',e=>{e.stopPropagation();act(i)});d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act(i)}})});
 // twice on the bar: back to the size it comes with
 bar.addEventListener('dblclick',e=>{if(own(e)||e.target===grab||sheet())return;delete L.w;delete L.big;L.mini=false;save();glide();putW()});

 // ---------- the pill
 let eat=0,plT=0;pill.addEventListener('click',e=>{if(eat){e.stopImmediatePropagation();e.preventDefault();eat=0}},true);
 pill.querySelectorAll('img').forEach(i=>i.draggable=false);pill.addEventListener('dragstart',e=>e.preventDefault());
 press(pill,e=>{e.preventDefault();const r=pill.getBoundingClientRect();let x=r.left,y=r.top;
  track(pill,e,(dx,dy)=>{pill.classList.remove('snap');pill.classList.add('drag');x=cl(r.left+dx,0,vw()-r.width);y=cl(r.top+dy,0,vh()-r.height);Object.assign(pill.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto'})},
   moved=>{if(!moved)return;eat=1;setTimeout(()=>eat=0,350);pill.classList.remove('drag');pill.classList.add('snap');clearTimeout(plT);plT=setTimeout(()=>pill.classList.remove('snap'),550);anchorFrom({left:x,top:y,width:r.width,height:r.height,bottom:y+r.height});putP()},7)});
 new ResizeObserver(()=>{if(!pill.classList.contains('drag'))putP()}).observe(pill);

 new MutationObserver(()=>{if(!mp.hidden)putW()}).observe(mp,{attributes:true,attributeFilter:['hidden']});
 let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(mp.classList.contains('drag'))return;putP();putW()},120)});
 putP();putW()})();
