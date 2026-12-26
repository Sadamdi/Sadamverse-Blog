// The footer city: a server rack that grows into a small city. Loaded only when the footer comes near (see main.js).
// Drawings, data tables and small pure helpers live in ./data.js; everything that shares the city's state lives here.
import {quips,TECH,WK,PERSON,BAKSO,MTN,KAMPUNG,CAR,MOTO,MIXER,DIG,TREE,BIRD,STG,LOGO,MCR,ROLLER,PAVER,TRAIN,FTRUCK,ROCKET,PLANE,HELI,BALLOON,DRONE,PKG,TANK,JET,FLATBED,SCAF,WRK,CRANE,floors,openSign,SKY,mixc,rnd,dress,TRAINC,WEIGHT,FOODT,isDef,MODS,ROCKET2,SPPORT,BOOSTER,PART,CAPSULE,UFO,ALIEN,MET,godQ,BARR,VAN} from './data.js';
import {newCrew,setCrew,crewLine,flown} from '../crew.js';
import * as perf from '../events/perf.js';
const {lim,measure}=perf;
import * as eng from '../events/engine.js';
import {play,fits,randVar,varId,variants,PLACES} from '../events/story.js';
import {varSeen,seen as bkSeen} from '../events/book.js';
import {PROP} from './props.js';
export default function({$,reduce}){
// ---- footer: a tiny server rack that sleeps until you reach the bottom, then boots; tap it to ping
(()=>{const ft=document.querySelector('.ft'),rk=$('rack'),L2=$('ftL2'),L3=$('ftL3'),up=$('ftUp'),t0=Date.now();let on=false;
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);up.textContent=`uptime ${Math.floor(s/60)}m ${s%60}s on this tab`};tick();setInterval(()=>{if(vis&&!document.hidden)tick()},1000);
 new IntersectionObserver(([e])=>{if(!e.isIntersecting||on)return;on=true;ft.classList.add('up');L2.classList.remove('mu');L2.innerHTML='<span style="color:#22c55e">●</span> active (running), you made it to the bottom';L3.textContent='tap the rack to ping it'},{threshold:.5}).observe(ft);
 let q=0;
 // ping it too often and it heats up: amber at 4, red at 6, boom at 8 (heat cools by one every 4 s)
 const warmQ=['pong · 240ms · fans getting loud','pong · 410ms · that’s a lot of pings','pong · 690ms · please, I have a family'],hotQ=['pong · 1200ms · CPU 98%','pong · 2900ms · smells like toast'];
 let heat=0,busy=false;setInterval(()=>{if(!busy&&heat>0){heat--;paint()}},4000);
 const paint=()=>{const t=typeof hit!=='undefined'&&hit&&hit.isConnected?hit:tgt();site.querySelectorAll('.bld.warm,.bld.hot').forEach(b=>b!==t&&b.classList.remove('warm','hot'));if(t!==rk)rk.classList.remove('warm','hot');t.classList.toggle('warm',heat>=4&&heat<6);t.classList.toggle('hot',heat>=6)};
 let turbo=false,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;// every wait in the city goes through sleep(), so a stage jump can stop the scenes that are playing: their waits reject
// with STOP and their finally blocks tidy up
 const STOP=Symbol('stop'),naps=new Set();let epoch=0,jumping=false,jumpNext=null;
 const sleep=ms=>new Promise((ok,no)=>{const n={no};n.t=setTimeout(()=>{naps.delete(n);ok()},turbo?0:ms);naps.add(n)});
 function stopScenes(){epoch++;const all=[...naps];naps.clear();all.forEach(n=>{clearTimeout(n.t);n.no(STOP)})}
 addEventListener('unhandledrejection',e=>{if(e.reason===STOP)e.preventDefault()});
 const fx=(cls,x,y,html,anim,dur)=>{const e=document.createElement('div');e.className=cls;e.style.left=x+'px';e.style.top=y+'px';if(html)e.innerHTML=html;ft.appendChild(e);e.animate(anim,{duration:dur,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()};
 const spot=()=>{const f=ft.getBoundingClientRect(),r=rk.getBoundingClientRect();return{x:r.left-f.left,y:r.top-f.top,w:r.width,h:r.height,W:f.width,b:f.bottom-r.bottom}};
 const smoke=n=>{const s=spot();for(let i=0;i<n;i++)fx('puff',s.x+s.w*(.2+Math.random()*.6),s.y,'',[{transform:'translate(0,0) scale(.6)',opacity:.7},{transform:`translate(${(Math.random()-.5)*40}px,-${50+Math.random()*40}px) scale(2.4)`,opacity:0}],1200+Math.random()*600)};
 const say=(el,t,ms)=>{const b=document.createElement('span');b.className='bub';b.textContent=t;el.appendChild(b);setTimeout(()=>b.remove(),ms)};
 const walkTo=async(t,x,ms)=>{t.classList.add('walk');t.style.transition=`transform ${ms}ms linear`;t.style.transform=`translateX(${x}px)`;await sleep(ms);t.classList.remove('walk')};
 // 📍 chip: while an event runs, the log line offers a button that zooms the street to the actors it brought in (city settings can turn it off)
 let evBorn=[];const chipOn=()=>{try{return JSON.parse(localStorage.getItem('city-snd')||'{}').chip!==false}catch{return true}},CHIP='<button type="button" class="evgo" aria-label="Show where it happens">📍 show</button>',chipUp=()=>{if(chipOn()&&evBorn.some(n=>n.isConnected)&&!L3.querySelector('.evgo'))L3.insertAdjacentHTML('beforeend',' '+CHIP)};
 const log=(t,c)=>{L3.innerHTML=c?`<span style="color:${c}">${t}</span>`:t;chipUp()};
 // the game layer (src/scripts/city-game.js) listens to these: ping, stage, event, shot, blocked, launch, bankrupt
 const emit=(type,d={})=>ft.dispatchEvent(new CustomEvent('city',{detail:{type,...d}}));
 // every crash levels the story up: 1 patch + more units · 2 a server building · 3 three buildings, Sadamverse the company
 // 4 repairs and a grand opening · 5 a campus that can't crash any more, unless you ping it ten times harder. A refresh starts over.
 let crashes=0,god=false,load=0;const site=$('site');
 const tech=(cls='')=>{const t=document.createElement('div');t.className='tech '+cls;t.innerHTML=TECH;ft.appendChild(t);return t};
 // one budget for the small particles (sparks, dust): past it, new ones are skipped, the effect still reads
 let pN=0;const PMAX=()=>Math.max(6,Math.round((innerWidth<760?24:40)*lim().fx));
 const sparkAt=(x,y,n=3)=>{for(let i=0;i<n;i++){if(pN>=PMAX())return;pN++;setTimeout(()=>pN--,380);const a=-Math.random()*3.1,d=14+Math.random()*22;fx('spark',x,y,'',[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`,opacity:0}],380)}};
 const rel=el=>{const f=ft.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-f.left,y:r.top-f.top,w:r.width,h:r.height}};
 function tgt(){return site.querySelector('.bld.main')||rk}
 const name=b=>{if(b===rk)return'the rack';if(b.classList.contains('stn'))return'the MRT station';if(b.classList.contains('kantin'))return'the kantin';const l=b.querySelector('.logo');return l?[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||'the building':b.classList.contains('pad')?'the launch pad':'the building'};
 // ---------- the world: a strip of street under the footer, drawn at 1000 units and scaled to fit
 site.innerHTML='<div class="wd" id="wd"><div class="sky"><div class="stars"></div><div class="sun"></div><div class="moon"></div><div class="cloud c1"></div><div class="cloud c2"></div><div class="bgl">'+MTN+'<div class="kpw">'+KAMPUNG(innerWidth<760?16:26)+'</div></div></div><div class="road"></div><div class="side"></div><div class="clk" id="clk"></div></div>';
 const wd=$('wd'),Wd={k:1,b:1,z:1,px:0,w:1000,h:380},X=x=>(Wd.w-880)/2+x-120;// the story lives in x 120..1000, centred on any screen
 // Wd.b is the fit-to-width scale, Wd.z the player's zoom (1 up to zmax(): 2.5 at most, less when the street would be much taller than the window) and Wd.k=b*z the scale on screen; Wd.px pans the zoomed street (screen px)
 const zmax=()=>Math.max(1.6,Math.min(2.5,innerHeight*.95/((Wd.h+(lotOn?150:0))*Wd.b))),wdT=()=>`translateX(${-Wd.px}px) scale(${Wd.k})`;
 function fit(){const sw=site.clientWidth||ft.clientWidth;Wd.b=Math.min(1,Math.max(sw/900,.4));Wd.k=Wd.b*Wd.z;Wd.w=sw/Wd.b;Wd.px=Math.max(0,Math.min(Wd.px,sw*(Wd.z-1)));wd.style.width=Wd.w+'px';wd.style.transform=wdT();wd.style.setProperty('--plx',(Wd.px/Wd.k).toFixed(1));site.classList.toggle('zm',Wd.z>1);if(spc){const sp=spc.querySelector('.spport');if(sp)sp.classList.toggle('lo',MOB())}Wd.h=wd.classList.contains('sp')?530:380;const LH=lotOn?150:0;ft.style.setProperty('--sh',(Wd.h+LH)*Wd.k+'px');wd.style.bottom=LH*Wd.k+'px';lotFit();wd.style.setProperty('--w',(Wd.w+40)+'px');if(spc)renderOrbit();
  wd.querySelectorAll('[data-x]').forEach(e=>e.style.left=X(+e.dataset.x)+'px')}
 fit();addEventListener('resize',()=>{if(Wd.z>1)Wd.z=Math.min(Wd.z,zmax());fit()});
 // ---------- zoom and pan: buttons in the HUD (city-game.js), ctrl/⌘ + wheel, two-finger pinch, drag or shift + wheel to pan
 function zoomTo(z,cx){const sw=site.clientWidth||ft.clientWidth,r=site.getBoundingClientRect(),x=cx==null?sw/2:cx-r.left,wx=(x+Wd.px)/Wd.k;Wd.z=Math.round(Math.max(1,Math.min(zmax(),z))*100)/100;if(Wd.z<1.02)Wd.z=1;Wd.px=wx*Wd.b*Wd.z-x;const bot=innerHeight+scrollY>=document.documentElement.scrollHeight-8;ft.classList.add('zmd');clearTimeout(zoomTo.t);zoomTo.t=setTimeout(()=>ft.classList.remove('zmd'),300);fit();if(bot&&ft.classList.contains('big')){const end=()=>scrollTo({top:document.documentElement.scrollHeight});end();requestAnimationFrame(end);setTimeout(end,320)}ft.dispatchEvent(new CustomEvent('city',{detail:{type:'zoom',z:Wd.z}}));return Wd.z}
 function panBy(dx){if(Wd.z<=1)return;Wd.px+=dx;fit()}
 {const inSite=e=>{if(!ft.classList.contains('big'))return false;const r=site.getBoundingClientRect();return e.clientY>=r.top&&e.clientY<=r.bottom&&e.clientX>=r.left&&e.clientX<=r.right},skip=e=>e.target.closest('button,a,input,select,label,.chud,.wl-w');
  ft.addEventListener('wheel',e=>{if(!inSite(e)||skip(e))return;if(e.ctrlKey||e.metaKey){e.preventDefault();zoomTo(Wd.z*Math.exp(-e.deltaY*(e.deltaMode?.05:.0025)),e.clientX)}else if(Wd.z>1&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))){e.preventDefault();panBy((e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*(e.deltaMode?16:1))}},{passive:false});
  const pts=new Map();let pinch=null,drag=null,moved=false;
  ft.addEventListener('pointerdown',e=>{if(!inSite(e)||skip(e)||e.button>0)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:Wd.z};drag=null}else if(pts.size===1&&Wd.z>1)drag={x:e.clientX,px:Wd.px,id:e.pointerId}});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&pts.size===2){const[a,b]=[...pts.values()];moved=true;zoomTo(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,(a.x+b.x)/2)}else if(drag&&drag.id===e.pointerId){const dx=drag.x-e.clientX;if(Math.abs(dx)>6)moved=true;if(moved){Wd.px=drag.px+dx;fit()}}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(drag&&drag.id===e.pointerId)drag=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  ft.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true)}
 // a Moon or Mars world (src/scripts/worlds/) pauses the city with ft._city.pause(true): the loops stop and the street hides
 // hush: how empty a yearly theme keeps the street, 0 as always, 1 nobody and no events at all (Nyepi)
 let vis=false,inV=false,wpause=false,hush=0;new IntersectionObserver(([e])=>{inV=e.isIntersecting;vis=inV&&!wpause;site.classList.toggle('off',!inV)}).observe(ft);
 const put=(cls,html,x,y,css='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html;e.dataset.x=x;e.style.cssText=`left:${X(x)}px;bottom:${y}px;`+css;wd.appendChild(e);return e};
 // moving things keep their x in world units and glide with transforms
 const actor=(cls,html,x,y,css='')=>{const e=document.createElement('div');e.className='ac '+cls;e.innerHTML=html;e.style.cssText=`bottom:${y}px;`+css;e._x=x;e.style.transform=`translateX(${x}px)`;wd.appendChild(e);return e};
 // vehicles speed up and slow down at the ends of a drive; people walk at an even pace
 async function move(e,x,speed=70){if(!isFinite(e._x))e._x=x;const d=Math.abs(x-e._x);if(!(d>=1))return;const ep=epoch;speed=Math.abs(speed)||70;if(d>400&&e.classList.contains('wk'))speed*=1.3;e.classList.toggle('fl',x<e._x);e.classList.add('walk');
  const veh=!e.matches('.wk,.ped,.tech,.bird,.walkr'),ease=veh?(d>160?'cubic-bezier(.4,0,.6,1)':'ease-in-out'):'linear';
  const a=e.animate([{transform:`translateX(${e._x}px)`},{transform:`translateX(${x}px)`}],{duration:reduce?1:d/speed*1000*(veh?1.08:1),easing:ease,fill:'forwards'});e._x=x;
  try{await a.finished}catch{}e.style.transform=`translateX(${x}px)`;a.cancel();e.classList.remove('walk');if(ep!==epoch)throw STOP}
 const dust=(x,y,n=4,big=1,col)=>{if(reduce)return;for(let i=0;i<n;i++){if(pN>=PMAX())return;pN++;const d=document.createElement('i');d.className='dust';if(col)d.style.setProperty('--dc',col);d.style.left=x+'px';d.style.bottom=y+'px';wd.appendChild(d);
  d.animate([{transform:'scale(.5)',opacity:.75},{transform:`translate(${(Math.random()-.5)*50*big}px,${-20-Math.random()*40*big}px) scale(${2+big})`,opacity:0}],{duration:900+Math.random()*700,easing:'ease-out'}).onfinish=()=>{pN--;d.remove()}}};
 const bubble=(e,t,ms)=>{const b=document.createElement('span');b.className=eng.cal().emoji?'bub emo':'bub';b.textContent=t;e.appendChild(b);if(ms)setTimeout(()=>b.remove(),ms);return b};
 // ---------- assets (inline SVG, drawn here)
 // ---------- aircraft: drawn, with spinning rotors, a burner and blinking lights
 // ---------- buildings
 function building(x,w,h,o={}){const n=o.cols||4,rows=o.rows||Math.max(3,Math.round(h/28));const b=put('bld'+(o.cls?' '+o.cls:''),
   `<div class="fire"><i></i><i></i><i></i></div><div class="sd"></div><div class="tp"></div><div class="gs"></div><div class="fd"></div><div class="scaf"></div><div class="body" style="--cols:${n}">${'<i></i>'.repeat(n*rows)}</div><div class="door"></div>${o.brand===false?'':LOGO(o.brand||undefined)}<div class="rib"><i></i><i></i></div>`,x,46,`width:${w}px;height:${h}px`);
  b._x=x;b._w=w;b._h=h;[...b.querySelectorAll('.body i')].forEach(i=>{if(Math.random()<.55)i.classList.add('on');if(Math.random()<.2)i.classList.add('tw')});return b}
 // a crane next to a building lifts a beam for every floor
 async function crane(b){const x=b._x+b._w-36,c=put('crane',CRANE,x,46);if(reduce){c.style.setProperty('--m',1);c.classList.add('jb');return c}
  const t=actor('mcr',MCR,Wd.w+20,8);await move(t,X(x)+70,150);t.classList.remove('fl');dust(t._x+20,30,4,.6);t.classList.add('up');log('crane: mobile crane lifting the tower sections');await sleep(1000);
  for(let i=1;i<=6;i++){t.classList.toggle('sw',i%2===1);c.style.setProperty('--m',i/6);await sleep(520);const q=rel(c);sparkAt(q.x+q.w-20,q.y+q.h*(1-.976*i/6)+4,5);await sleep(260)}
  log('crane: bolting the jib on');c.classList.add('jb');await sleep(1100);t.classList.remove('up','sw');await sleep(700);move(t,Wd.w+30,150).then(()=>t.remove());return c}
 async function lift(c,top){if(!c||reduce)return;const cab=c.querySelector('.cable');const a=cab.animate([{height:'200px'},{height:Math.max(20,236-top)+'px'}],{duration:1300,easing:'ease-in-out',fill:'forwards'});try{await a.finished}catch{}}
 const done=(e,ms=700)=>{e.classList.add('gone');setTimeout(()=>e.remove(),ms)};
 // workers haul cement and bricks from the mixer to the site until `job.on` goes false
 function hire(n,hatSeed=0){const out=[];for(let i=0;i<n;i++){const w=actor('wk',WK,Wd.w+20+i*26,34);const k=(hatSeed+i)%6;
   w.style.setProperty('--hat',['#facc15','#f8fafc','#38bdf8','#f97316','#a3e635','#f472b6'][k]);w.style.setProperty('--sk',['#e8b98a','#c68e5e','#f1c9a0','#a86f45'][i%4]);out.push(w)}return out}
 async function haul(w,job,from,to){await sleep(Math.random()*900);while(job.on){await move(w,from+Math.random()*30,80);if(!job.on)break;
   const c=['bag','brk','bag','box'][Math.floor(Math.random()*(job.box?4:3))];w.classList.add('c-'+c);await sleep(350);
   await move(w,to+Math.random()*24,62);w.classList.remove('c-'+c);dust(w._x+18,40,3,.5);await sleep(300)}}
 // put up one building: survey line, foundation, scaffolding, floors (with the crane), then the sign
 async function construct(b,{F=4,ms=1600,c=null}={}){b.classList.add('mark');await sleep(reduce?0:500);b.classList.add('fnd');dust(X(b._x)+b._w/2,40,6,1);await sleep(reduce?0:800);
  b.classList.add('bu');for(let f=1;f<=F;f++){lift(c,b._h*f/F);await sleep(reduce?0:ms*.55);floors(b,f/F);S.clank();dust(X(b._x)+Math.random()*b._w,46+b._h*f/F,3,.6);await sleep(reduce?0:ms*.45)}
  b.classList.remove('bu');b.classList.add('door-on');await sleep(reduce?0:400)}
 // ---------- ambient life: sun and clouds, then traffic, then people, birds and trees
 // ---------- the clock: one day = 4 minutes (1 hour = 10 s). Sun and moon arc across, the sky shifts, lights come on at dusk.
 let life=0,clock=7*60,day=0,cmt=null,ecl=null,sdec=[];var lastHit={k:'',t:0},spPax=0,eqT=-1e9;const sky=on=>{wd.classList.toggle('day',on);if(on)dayTick(0)};
 const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],hr=()=>clock/60;
 // the hero desk and the contact card take their light from here: every half hour of city time and whenever rain starts or stops
 let skyHk=-1;function pubSky(w){const d={h:clock/60,wx:w??!!wd.querySelector('.rain.on')};window.__svSky=d;document.dispatchEvent(new CustomEvent('svsky',{detail:d}))}
 function dayTick(dm){clock+=dm;if(clock>=1440){clock-=1440;day++;depPaint()}const h=hr();if(Math.floor(h*2)!==skyHk){skyHk=Math.floor(h*2);pubSky()}let k=0;while(SKY[k+1][0]<=h)k++;const A=SKY[k],B=SKY[k+1],t=(h-A[0])/(B[0]-A[0]);
  wd.style.setProperty('--s1',mixc(A[1],B[1],t));wd.style.setProperty('--s2',mixc(A[2],B[2],t));
  const sun=wd.querySelector('.sun'),moon=wd.querySelector('.moon'),sp=(h-6)/13,mp=((h+24-18.5)%24)/11.5;
  sun.style.left=X(120+sp*860)+'px';sun.style.bottom=(90+Math.sin(Math.max(0,Math.min(1,sp))*Math.PI)*220)+'px';sun.style.opacity=sp>0&&sp<1?1:0;
  const stx=-(h/24)*Wd.w+'px 0',st=wd.querySelector('.stars');if(st)st.style.backgroundPosition=stx;if(spc){const s2=spc.querySelector('.st2'),pl=spc.querySelector('.plnt');if(s2)s2.style.backgroundPosition=stx;if(pl)pl.style.left=(((h/24+.35)%1)*(Wd.w+40)-20)+'px'}
  moon.style.left=X(120+mp*860)+'px';moon.style.bottom=(100+Math.sin(Math.max(0,Math.min(1,mp))*Math.PI)*200)+'px';moon.style.opacity=mp>0&&mp<1?1:0;
  wd.classList.toggle('night',h<5.6||h>=19);wd.classList.toggle('dusk',(h>=17.3&&h<19)||(h>=5.6&&h<6.6));
  $('clk').textContent=`${DAYS[day%7]} ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor(clock%60/10)*10).padStart(2,'0')}`;
  const tw=wd.querySelector('.campus');if(tw)tw.style.setProperty('--hd',h*30+'deg');if(cmt||ecl||sdec.length)skyTick(h)}
 let speed=1;setInterval(()=>{if(vis&&speed&&wd.classList.contains('day'))dayTick(6*speed)},1000);
 const doors=()=>[...wd.querySelectorAll('.bld.door-on:not(.fire):not(.far)')],doorX=b=>X(b._x)+b._w/2-9;
 const dressers=new Set(),pedAt=(x,cls='')=>{const p=dress(actor('ped'+(Math.random()<.4?' brief':'')+cls,PERSON,x,30));dressers.forEach(f=>f(p));return p};// dressers: a yearly theme's clothes (seasons/)
 // people who walk by on their own can be tapped (an action, below); the ones in a scene cannot
 let tip=0;const ambPed=x=>{const p=pedAt(x);p.classList.add('tp');if(!tip){tip=1;try{if(!localStorage.getItem('sv-tap')){localStorage.setItem('sv-tap','1');setTimeout(()=>log('👆 tip: tap anyone walking down the street and pick what they do','#5eead4'),2000)}}catch{}}return p};
 const goIn=(p,b)=>move(p,doorX(b),34).then(()=>{p.classList.add('in');setTimeout(()=>p.remove(),600)});
 const walkOff=p=>move(p,Math.random()<.5?-30:Wd.w+10,32).then(()=>p.remove());
 // who is on the street depends on the hour: commuters in the morning, lunch at the canteen, home time, quiet nights
 function furnish(){if(wd.querySelector('.sbench'))return;const gaps=[[240,440],[450,570],[640,790],[810,930]],used=[];
  for(const [a,b] of gaps){const n=1+(Math.random()*2|0);for(let i=0;i<n;i++){const x=a+10+Math.random()*(b-a-50);if(used.some(u=>Math.abs(u-x)<34))continue;used.push(x);
    const k=Math.random();put((k<.5?'sbench':k<.8?'plant':'brack')+' eg','',x,32)}}}
 // someone takes a free bench for a while
 function sitDown(){const bs=[...wd.querySelectorAll('.sbench')].filter(b=>!b._taken);if(!bs.length)return;const b=rnd(bs);b._taken=1;const p=ambPed(Math.random()<.5?-30:Wd.w+10);
  move(p,X(+b.dataset.x)+6,36).then(async()=>{p.style.bottom='36px';p.classList.add('sit');bubble(p,rnd(['📱','☕','📖','🥪','😌','🎧']),2500);await sleep(6000+Math.random()*6000);p.classList.remove('sit');p.style.bottom='30px';b._taken=0;walkOff(p)})}
 setInterval(()=>{if(vis&&!reduce&&hush<1&&life>=3&&hr()>=7&&hr()<21&&Math.random()<.6)sitDown()},7000);
 function spawn(){if(!vis||reduce||life<3||crowded()||Math.random()<hush)return;const h=hr(),r=Math.random(),night=h<5.5||h>=21,bs=doors(),kt=wd.querySelector('.kantin'),stn=wd.querySelector('.stn');
  if(r<(night?.12:demand(h)>=3?.55:wkend()?.3:.4)){const d=Math.random()<.5,c=actor('car'+(d?'':' fl'),CAR,d?-110:Wd.w+10,d?16:3);c.style.setProperty('--c',rnd(['#ef4444','#3b82f6','#f8fafc','#111827','#eab308','#0f766e','#a855f7']));move(c,d?Wd.w+10:-110,150+Math.random()*80).then(()=>c.remove());return}
  if(life>=4&&r<.55&&!night){const d=Math.random()<.5,m=actor('moto'+(d?'':' fl'),MOTO,d?-80:Wd.w+10,d?16:3);m.style.setProperty('--c',rnd(['#0f766e','#dc2626','#2563eb','#111827']));m.style.setProperty('--h',rnd(['#ef4444','#f8fafc','#facc15','#111827']));move(m,d?Wd.w+10:-80,210).then(()=>m.remove());return}
  if(night){if(r<.4)walkOff(ambPed(Math.random()<.5?-30:Wd.w+10));return}
  if(!bs.length)return;
  if(h>=6.5&&h<9.5){goIn(ambPed(stn&&Math.random()<.5?X(+stn.dataset.x)+40:Math.random()<.5?-30:Wd.w+10),rnd(bs));return}
  if(h>=11.8&&h<13.3&&kt){const b=rnd(bs),p=ambPed(doorX(b));move(p,X(+kt.dataset.x)+10+Math.random()*50,30).then(async()=>{bubble(p,rnd(['🍜','🍛','🧋','🍢']),2200);await sleep(2600);await goIn(p,b)});return}
  if(h>=16.5&&h<19){const b=rnd(bs),p=ambPed(doorX(b));if(stn&&Math.random()<.6)move(p,X(+stn.dataset.x)+40,34).then(()=>{p.classList.add('in');setTimeout(()=>p.remove(),600)});else walkOff(p);return}
  if(r<.8){const p=ambPed(Math.random()<.5?-30:Wd.w+10);Math.random()<.4?goIn(p,rnd(bs)):walkOff(p);return}
  if(life>=4&&h>7&&h<18){const b=actor('bird',BIRD,-30,170+Math.random()*60);move(b,Wd.w+30,90).then(()=>b.remove())}}
 // the MRT: every half minute a train calls at the station; in the morning workers get off and walk to the offices
 // the MRT: riders get off and on at every stop. Mornings bring workers in, evenings take them home, nights are quiet
 async function trainRun(n=0){const stn=wd.querySelector('.stn');if(!stn)return;const y=+stn.dataset.y,sx=X(+stn.dataset.x),t=actor('train',TRAIN,-230,y);const h=hr(),bs=doors();
  const off=n||(h>=6&&h<10?5:h>=21||h<5?1:2),on=n||(h>=16.5&&h<19.5?5:h>=21||h<5?0:2);
  const wait=[];for(let i=0;i<on;i++){const p=bs.length&&h>=16?pedAt(doorX(rnd(bs))):pedAt(Math.random()<.5?-30:Wd.w+10);wait.push(p);move(p,sx+40+i*10,70)}
  await move(t,sx-30,260);S.horn();await sleep(500);if(n)log(`🚇 MRT at Sadamverse station · ${off} off, ${on} on`);
  for(let i=0;i<off;i++){const p=pedAt(sx+110);if(bs.length&&h>=6&&h<12)goIn(p,rnd(bs));else walkOff(p);await sleep(260)}
  await sleep(900);wait.forEach(p=>{if(p.isConnected){p.classList.add('in');setTimeout(()=>p.remove(),600)}});await sleep(1500);await move(t,Wd.w+20,260);t.remove()}
 // ---------- city sound: generated with WebAudio (no files). BGM follows the clock, ambience follows the hour and the weather,
 // events have their own effects. It plays only once the city exists and you are at the bottom of the page (or anywhere, if you choose),
 // and it goes quiet whenever the music player is playing.
 const S=(()=>{const st=Object.assign({mute:false,bgm:true,sfx:true,amb:true,scope:'city'},JSON.parse(localStorage.getItem('city-snd')||'{}'));let C=null,M,G={},noise,music=false,rain=0,bar=0;
  const save=()=>localStorage.setItem('city-snd',JSON.stringify(st));
  function boot(){if(C||reduce)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;C=new AC();M=C.createGain();M.gain.value=0;M.connect(C.destination);
   ['bgm','amb','sfx'].forEach(k=>{G[k]=C.createGain();G[k].connect(M)});
   const b=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
   // traffic hum and rain: two looped noise beds through filters
   const bed=(type,f,q)=>{const s=C.createBufferSource();s.buffer=noise;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(G.amb);s.start();return g};
   G.traffic=bed('lowpass',380,.7);G.rain=bed('highpass',1800,.3);gains()}
  const on=()=>C&&!st.mute;
  function tone(f,t,dur,{type='sine',vol=.2,bus='sfx',to=null,a=.01}={}){if(!on())return;const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(G[bus]);o.start(t);o.stop(t+dur+.05)}
  function burst(dur,{f=800,type='bandpass',vol=.4,bus='sfx',q=1}={}){if(!on())return;const t=C.currentTime,s=C.createBufferSource(),fl=C.createBiquadFilter(),g=C.createGain();s.buffer=noise;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
   g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl).connect(g).connect(G[bus]);s.start(t);s.stop(t+dur)}
  const fx=(fn)=>(...a)=>{if(on()&&st.sfx!==false&&live())fn(C.currentTime,...a)};
  // when is the city allowed to make sound
  function live(){if(!C||wpause||hush===1||st.mute||music||!wd.classList.contains('day'))return false;if(st.scope==='all')return true;return vis&&innerHeight+scrollY>=document.documentElement.scrollHeight-140}
  // generative BGM: one chord per bar, a soft melody on top; the mode follows the time of day
  const N=n=>440*Math.pow(2,(n-69)/12);
  const PROG={morning:[[60,64,67],[67,71,74],[69,72,76],[65,69,72]],day:[[62,66,69],[64,67,71],[66,69,73],[64,67,71]],evening:[[57,60,64],[53,57,60],[55,59,62],[52,55,59]],night:[[50,53,57,60],[46,50,53,57],[48,52,55,59],[45,48,52,55]]};
  function mood(){const h=hr();return h>=5&&h<10?'morning':h<16?'day':h<19.5?'evening':'night'}
  function tickBgm(){if(!live()||st.bgm===false)return;const m=mood(),p=PROG[m],ch=p[bar++%p.length],t=C.currentTime+.05,len=m==='night'?3.2:2.4,wk=day%7>=5;
   ch.forEach((n,i)=>tone(N(n-12*(m==='night'?1:0)),t+i*.03,len*1.6,{type:'triangle',vol:.05,bus:'bgm',a:.4}));tone(N(ch[0]-24),t,len*1.4,{vol:.07,bus:'bgm',a:.2});
   const sc=ch.concat(ch.map(n=>n+12));for(let i=0;i<(wk?4:3);i++)if(Math.random()<.6)tone(N(sc[Math.random()*sc.length|0]+12),t+i*len/(wk?4:3),.6,{type:'sine',vol:.035,bus:'bgm',a:.02})}
  let bt=0;setInterval(()=>{if(!C)return;const go=live();M.gain.setTargetAtTime(go?.9:0,C.currentTime,.6);if(!go)return;
   const h=hr(),rush=(h>=7&&h<9.5)||(h>=16.5&&h<19),night=h<5.5||h>=21;G.traffic.gain.setTargetAtTime(life>=3?(rush?.5:night?.08:.22):.05,C.currentTime,1.5);G.rain.gain.setTargetAtTime(rain?.35:0,C.currentTime,1);
   if(h>=5.5&&h<18&&Math.random()<.35){const t=C.currentTime,f=2800+Math.random()*1800;for(let i=0;i<2+Math.random()*3;i++)tone(f,t+i*.12,.09,{to:f*1.3,vol:.04,bus:'amb'})}
   if(night&&Math.random()<.7){const t=C.currentTime;for(let i=0;i<6;i++)tone(4600,t+i*.05,.03,{vol:.015,bus:'amb'})}
   if((bt+=1)%((mood()==='night')?3:2)===0)tickBgm()},1000);
  addEventListener('sv-music',e=>{music=e.detail});
  ['pointerdown','keydown','touchstart'].forEach(k=>addEventListener(k,()=>{if(life>=2||wd.classList.contains('day')){boot();C&&C.state==='suspended'&&C.resume()}},{passive:true}));
  // ⚙ settings card under the city: sound, plus cheats for the clock and the events
  const ui=document.createElement('div');ui.className='cset';ui.innerHTML=`<button class="cbtn" type="button" aria-expanded="false" aria-label="City settings">⚙</button><div class="ccard" hidden>
   <h5>city sound</h5>
   <label class="row"><input type="checkbox" data-k="on"> sound on</label>
   <label class="row"><input type="checkbox" data-k="bgm"> bgm <input type="range" min="0" max="100" data-v="bgm"></label>
   <label class="row"><input type="checkbox" data-k="sfx"> sfx <input type="range" min="0" max="100" data-v="sfx"></label>
   <label class="row"><input type="checkbox" data-k="amb"> ambience <input type="range" min="0" max="100" data-v="amb"></label>
   <label class="row"><input type="checkbox" data-k="chip"> 📍 show button in the log</label>
   <label class="row">plays <select data-k="scope"><option value="city">only at the city</option><option value="all">on the whole page</option></select></label>
   <h5>graphics</h5>
   <label class="row"><input type="range" min="1" max="${perf.LEVELS.length}" step="1" data-c="gfx" aria-label="graphics level"> <button type="button" data-c="auto">auto</button></label>
   <p class="hint" data-o="gfx"></p>
   <h5>cheats</h5>
   <label class="row">time <input type="range" min="0" max="1430" step="10" data-c="time"> <b data-o="time"></b></label>
   <label class="row">day <select data-c="day">${DAYS.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select> speed <select data-c="speed"><option value="0">pause</option><option value="1" selected>1×</option><option value="4">4×</option><option value="12">12×</option></select></label>
  <div class="row">stage <span class="cbx"><input data-c="stg" role="combobox" aria-label="stage" aria-expanded="false" autocomplete="off" spellcheck="false"><ul role="listbox" hidden></ul></span> <button type="button" data-c="go">go ▶</button></div>
  <div class="row">event <span class="cbx"><input data-c="ev" role="combobox" aria-label="event" aria-expanded="false" autocomplete="off" spellcheck="false"><ul role="listbox" hidden></ul></span> <button type="button" data-c="run">run ▶</button></div>
   <p class="hint" data-o="hint"></p></div>`;ft.appendChild(ui);
  const q=x=>ui.querySelector(x),card=q('.ccard');
  const paintGfx=()=>{q('[data-c=gfx]').value=perf.level();q('[data-o=gfx]').textContent=perf.label()};perf.on(paintGfx);paintGfx();
  // one box for both: tap it to see the whole list, type to narrow it, tap (or Enter) to pick
  function combo(k,items,first){const i=q(`input[data-c=${k}]`),ul=i.nextElementSibling;let hit=[],at=0,typed=false;
   const label=v=>items().find(x=>x[0]===v)?.[1]??'',set=v=>{i.dataset.v=v;i.value=label(v)};
   const draw=()=>{const w=typed?i.value.trim().toLowerCase():'';hit=items().filter(x=>x[1].toLowerCase().includes(w));at=Math.max(0,typed?0:hit.findIndex(x=>x[0]===i.dataset.v));
    ul.replaceChildren(...(hit.length?hit:[['','// nothing matches']]).map(([v,t],n)=>{const li=document.createElement('li');li.setAttribute('role','option');li.dataset.v=v;li.textContent=t;li.setAttribute('aria-selected',n===at&&!!hit.length);return li}));
    ul.hidden=false;i.setAttribute('aria-expanded',true);ul.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})};
   const shut=v=>{ul.hidden=true;i.setAttribute('aria-expanded',false);typed=false;set(v??i.dataset.v)};
   const open=()=>{if(!ul.hidden)return;i.value='';i.placeholder=label(i.dataset.v)||'type to search';draw()};
   i.onfocus=i.onclick=open;i.oninput=()=>{typed=true;draw()};
   // leaving the box with words typed takes the first match
   i.onblur=()=>{if(!ul.hidden)shut(typed&&i.value.trim()?hit[0]?.[0]:undefined)};
   ul.onmousedown=e=>e.preventDefault();ul.onclick=e=>{const v=e.target.closest('li')?.dataset.v;if(v){shut(v);i.blur()}};
   i.onkeydown=e=>{if(ul.hidden){if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();open()}return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();at=(at+(e.key==='ArrowDown'?1:hit.length-1))%(hit.length||1);[...ul.children].forEach((li,n)=>li.setAttribute('aria-selected',n===at));ul.children[at]?.scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'){e.preventDefault();shut(hit[at]?.[0])}else if(e.key==='Escape'){e.stopPropagation();shut()}};
   return ()=>{if(ul.hidden)set(i.dataset.v||first())}}
  const stgBox=combo('stg',()=>[...STG.map((t,n)=>[String(n),t]),['b','💸 bankrupt']],()=>String(Math.min(crashes,STG.length-1))),evBox=combo('ev',()=>EVENTS.map(e=>[e[0],e[0]]),()=>EVENTS[0][0]);
  q('[data-c=auto]').onclick=()=>{perf.set('auto');paintGfx()};
  const paintUi=()=>{q('[data-k=on]').checked=!st.mute;['bgm','sfx','amb'].forEach(k=>{q(`[data-k=${k}]`).checked=st[k]!==false;q(`[data-v=${k}]`).value=Math.round((st['v'+k]??(k==='bgm'?.22:k==='sfx'?.6:.5))*100)});q('[data-k=scope]').value=st.scope;q('[data-k=chip]').checked=st.chip!==false;
   q('[data-c=time]').value=clock;q('[data-o=time]').textContent=$('clk').textContent||'';q('[data-c=day]').value=day%7;q('[data-c=speed]').value=String(speed);
   stgBox();evBox();paintGfx();q('[data-o=hint]').textContent=life<3?'// most events need the company (3 crashes)':''};
  const gains=()=>{if(!C)return;['bgm','sfx','amb'].forEach(k=>G[k].gain.setTargetAtTime(st[k]===false?0:(st['v'+k]??(k==='bgm'?.22:k==='sfx'?.6:.5)),C.currentTime,.1))};
  document.addEventListener('pointerdown',e=>{if(!card.hidden&&!ui.contains(e.target)){card.hidden=true;q('.cbtn').setAttribute('aria-expanded',false)}});addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden){card.hidden=true;q('.cbtn').focus()}});
  q('.cbtn').onclick=()=>{card.hidden=!card.hidden;q('.cbtn').setAttribute('aria-expanded',!card.hidden);if(!card.hidden)paintUi();boot();C&&C.resume();gains()};
  card.oninput=e=>{const t=e.target,k=t.dataset.k,v=t.dataset.v,c=t.dataset.c;
   if(t.matches('[role=combobox]'))return;if(c==='gfx'){perf.set(t.value);paintGfx();return}
   if(k==='on')st.mute=!t.checked;else if(k==='scope')st.scope=t.value;else if(k)st[k]=t.checked;if(k==='chip'&&!t.checked)L3.querySelector('.evgo')?.remove();if(v)st['v'+v]=t.value/100;
   if(c==='time'){clock=+t.value;dayTick(0);q('[data-o=time]').textContent=$('clk').textContent}if(c==='day'){day=day-day%7+ +t.value;dayTick(0)}if(c==='speed')speed=+t.value;
   save();gains()};
  q('[data-c=run]').onclick=async()=>{const n=q('[data-c=ev]').dataset.v,e=EVENTS.find(x=>x[0]===n);if(!e)return;card.hidden=true;
   if(!canRun(n,true)){log('⏳ queued: '+n+', it waits for a scene that uses the same place','#94a3b8');if(!await waitTurn(n,180000))return}
   runEv(e,true).then(paintUi)};
  q('[data-c=go]').onclick=async()=>{const v=q('[data-c=stg]').dataset.v;if(!v)return;card.hidden=true;await goTo(v==='b'?'b':+v)};
  addEventListener('pointerdown',e=>{if(!card.hidden&&!ui.contains(e.target)){card.hidden=true;q('.cbtn').setAttribute('aria-expanded','false')}});
  return{boot,rain:v=>{rain=v;pubSky(!!v)},
   boom:fx(t=>{burst(1.2,{f:120,type:'lowpass',vol:.9});tone(90,t,.8,{to:30,vol:.5})}),
   siren:fx((t,d=4)=>{for(let i=0;i<d*2;i++)tone(i%2?960:720,t+i*.5,.48,{type:'square',vol:.05,a:.05})}),
   water:fx((t,d=4)=>burst(d,{f:2500,type:'highpass',vol:.18})),
   cheer:fx(t=>{burst(1.6,{f:1200,vol:.25,q:.6});for(let i=0;i<5;i++)tone(600+Math.random()*500,t+Math.random()*.6,.25,{type:'sawtooth',vol:.015})}),
   clank:fx(t=>{tone(1400,t,.15,{type:'square',vol:.05});tone(2100,t+.02,.1,{vol:.04})}),
   pop:fx(t=>{burst(.5,{f:600,vol:.5});tone(200,t,.4,{to:60,vol:.2})}),
   fireworks:fx(t=>{for(let i=0;i<4;i++)setTimeout(()=>{if(!on())return;burst(.15,{f:3000,type:'highpass',vol:.2});setTimeout(()=>burst(.7,{f:700,vol:.5}),500)},i*450)}),
   rumble:fx((t,d=5)=>{burst(d,{f:90,type:'lowpass',vol:.8});tone(55,t,d,{vol:.25,a:.5})}),
   horn:fx(t=>{tone(330,t,.7,{type:'sawtooth',vol:.04,a:.05});tone(415,t,.7,{type:'sawtooth',vol:.04,a:.05})}),
   thunder:fx(t=>burst(2.2,{f:160,type:'lowpass',vol:.9})),
   bell:fx(t=>{[0,.35,.7].forEach((d,i)=>tone([784,659,523][i],t+d,1.2,{type:'triangle',vol:.06}))}),
   chime:fx(t=>{[0,.12,.24].forEach((d,i)=>tone([1047,1319,1568][i],t+d,.6,{vol:.05}))})}})();
 // ---------- random city events: 40 of them, picked by the hour, the weekday and how far the city has grown. Never during a stage.
 let evOn=false;
 const emo=(e,x,y,sz=22)=>actor('emo',`<span>${e}</span>`,x,y,`font-size:${sz}px`);
 const across=async(el,sp,y)=>{const d=Math.random()<.5;el.style.bottom=y+'px';el._x=d?-140:Wd.w+20;el.style.transform=`translateX(${el._x}px)`;await move(el,d?Wd.w+20:-140,sp);el.remove()};
 const carC=(c,lab,sp=170,y=16)=>{if(/🚑|🚓|🚨/.test(lab||''))S.siren(4);const v=actor('car',CAR,-200,y);v.style.setProperty('--c',c);if(lab)bubble(v,lab,6000);return across(v,sp,y)};
 const flyBy=(e,sp,y,sz)=>across(emo(e,-60,y,sz),sp,y);
 const crowd=(n,x0,x1)=>{const g=[];for(let i=0;i<n;i++){const p=pedAt(i%2?-30:Wd.w+10);g.push(p);move(p,X(x0+Math.random()*(x1-x0)),55)}return g};
 const talk=async(g,es,n=5,ms=2200)=>{for(let k=0;k<n;k++){await sleep(ms);const p=rnd(g);if(p&&p.isConnected)bubble(p,rnd(es),1800)}};
 const bye=async g=>{g.forEach(p=>p.isConnected&&walkOff(p));await sleep(1500)};
 const anyB=()=>[...wd.querySelectorAll('.bld.door-on:not(.fire)')];
 // the launch pad's own rocket: lift-off, stage separation, then a train of satellites in low orbit
 // a fire that keeps flickering on anything (the pad has no .fire layer of its own)
 const blaze=el=>{const iv=setInterval(()=>{if(!el.isConnected||!el.classList.contains('fire')){clearInterval(iv);return}const q=rel(el);fx('boom',q.x+Math.random()*q.w,q.y+q.h*(.4+Math.random()*.6),'🔥',[{transform:'translateY(0) scale(.8)',opacity:1},{transform:'translateY(-30px) scale(1.4)',opacity:0}],900)},160)};
 async function panic(b){const bx=X(b._x)+b._w/2;log('😱 people run from '+name(b),'#ef4444');for(let i=0;i<8;i++){const p=pedAt(bx-20+Math.random()*40);bubble(p,rnd(['😱','🏃','‼','😨']),1600);move(p,i%2?-30:Wd.w+10,160+Math.random()*60).then(()=>p.remove())}await sleep(1200)}
 // something falls on a building: it burns, people run, the fire brigade comes, then a crew rebuilds it
 async function wreck(b,cause){if(!b)return;if(life>=6&&!b.classList.contains('main')&&!b._ruin&&Math.random()<.25){setTimeout(()=>collapse(b,cause||'an attack'),2500)}b.classList.add('fire','broke');S.boom();const q=rel(b);fx('boom',q.x+q.w/2,q.y,'💥',[{transform:'scale(.4)',opacity:1},{transform:'scale(2.6)',opacity:0}],800);
  log(`🔥 ${cause} hit ${name(b)}!`,'#ef4444');await panic(b);await douse(b);const crew=hire(4,1),tx=X(b._x);await Promise.all(crew.map((w,i)=>move(w,tx+6+i*20,110)));crew.forEach(w=>w.classList.add('weld'));
  const sp=setInterval(()=>{const r=rel(b);sparkAt(r.x+Math.random()*r.w,r.y+Math.random()*r.h,3)},200);for(const m of ['crew: clearing the debris','crew: new panels and wiring',`crew: ${name(b)} is back online`]){log(m);await sleep(reduce?200:1300)}
  clearInterval(sp);crew.forEach(w=>w.classList.remove('weld'));b.classList.remove('broke');await crewLeave(crew)}
 const victim=()=>{const bs=[...wd.querySelectorAll('.bld.door-on:not(.fire):not(.house)')];return bs.length?rnd(bs):null};
 const EVENTS=[
  ['fire',()=>1,async()=>{const bs=anyB();if(!bs.length)return;const b=rnd(bs);b.classList.add('fire');log(`🔥 smoke at ${name(b)}! someone calls 113`,'#f59e0b');await sleep(1500);if(life>=6&&(b.classList.contains('bld')||b.classList.contains('kantin'))&&!b.classList.contains('main')&&Math.random()<.2){log('🔥 the fire spread too far before the trucks arrived','#ef4444');await collapse(b,'a fire');return}await douse(b);log('all clear')}],
  ['pickpocket',()=>life>=3,async()=>{const v=pedAt(-30),th=dress(actor('ped',PERSON,Wd.w+10,30)),mid=X(450+Math.random()*300);th.style.setProperty('--c','#111827');
   await Promise.all([move(v,mid-6,32),move(th,mid+8,36)]);bubble(v,'‼ copet!',1800);log('👜 pickpocket! a bystander calls the police','#f59e0b');const cx=X(150),run=move(th,cx,105);await sleep(reduce?0:900);
   S.siren(3);const pc=actor('car',CAR,Wd.w+20,16);pc.style.setProperty('--c','#1e3a8a');bubble(pc,'🚓',5200);log('🚓 a patrol car gives chase','#3b82f6');
   try{await Promise.all([run,move(pc,cx+30,300)]);bubble(th,'🙌',1500);log('👮 caught! the thief is cuffed and put in the patrol car','#22c55e');await sleep(reduce?0:1300);th.remove();
    await move(v,cx+110,70);bubble(v,'👜 thank you!',1800);log('police: the bag goes back to its owner');await sleep(reduce?0:1500);walkOff(v);await move(pc,-200,240)}finally{pc.remove();th.remove()}}],
  ['night market',(h,d)=>life>=4&&h>=18&&h<23,async()=>{log('🎪 night market in front of HQ','#f59e0b');const L=put('lant eg','',430,150,'width:320px'),st=[460,560,660].map(x=>put('kantin eg','<div class="aw"></div><i class="po a"></i><i class="po b"></i><div class="ct"></div><i class="stm"></i>',x,46,'transform:scale(.8);transform-origin:50% 100%'));
   const g=crowd(12,450,770);await talk(g,['🎶','🍢','🎉','🧋','🎈'],6,2500);await bye(g);[L,...st].forEach(e=>done(e));log('night market: see you next week')}],
  ['food truck',h=>h>=10.5&&h<15,async()=>{const t=foodTruck(-130,16);await move(t,X(520),120);t.classList.add('open');bubble(t,'🌮 food truck',4000);log('🌮 a food truck parks by HQ');
   const q=[];for(let i=0;i<4;i++){const p=pedAt(Math.random()<.5?-30:Wd.w+10);q.push(p);move(p,X(500)-i*16,50)}await sleep(7000);q.forEach(walkOff);t.classList.remove('open');await move(t,Wd.w+20,120);t.remove()}],
  ['rain',()=>1,async()=>{const r=document.createElement('div');r.className='rain';wd.appendChild(r);await sleep(30);r.classList.add('on');S.rain(1);log('🌧️ rain over Sadamverse');await sleep(14000);r.classList.remove('on');S.rain(0);await sleep(1000);r.remove();log('🌤️ rain stopped');if(hr()>7&&hr()<17)await EVB.rainbow()}],
  ['thunderstorm',()=>life>=5,async()=>{const r=document.createElement('div');r.className='rain on';wd.appendChild(r);log('⛈️ thunderstorm','#f59e0b');S.rain(1);for(let i=0;i<4;i++){await sleep(2500);wd.animate([{filter:'brightness(2.2)'},{filter:'none'}],250);S.thunder()}S.rain(0);await sleep(2000);r.remove();log('storm passed, lightning rods did their job')}],
  ['power dip',h=>life>=5&&(h<6||h>=19),async()=>{wd.classList.add('dark');log('⚡ grid power dip! generators starting…','#f59e0b');await sleep(2500);wd.classList.remove('dark');log('generators on, zero downtime ✅')}],
  ['rocket launch',()=>life>=9,()=>launch('ok')],
  ['launch: pad fire',()=>life>=9,()=>launch('padfire')],
  ['launch: rocket lost',()=>life>=9,()=>launch('lost')],
  ['launch: satellite falls',()=>life>=9,()=>launch('fall')],
  ['satellite hack',()=>life>=9&&sats>=50,hack,()=>{if(sats<50)setSats(60+(Math.random()*40|0))}],
  ['ISS module docking',()=>life>=9&&launches>=5&&iss<8,dockISS,()=>{if(launches<5)launches=5}],
  ['crewed mission',()=>life>=9&&launches>=3,()=>launch('ok','crew'),()=>{if(launches<3)launches=3}],
  ['satellite repair',()=>life>=9&&sats>0,()=>launch('ok','repair')],
  ['spaceport shuttle',()=>life>=11&&spOk()&&!spDown(),()=>spShuttle()],
  ['spaceport shuttle: docking abort',()=>life>=11&&spOk()&&!spDown(),()=>spShuttle(1)],
  ['Mars mission',()=>life>=11&&spOk()&&!spDown()&&day>=marsAt,marsMission,()=>{marsAt=0}],
  ['Moon mission',()=>life>=11&&spOk()&&!spDown()&&day>=moonAt,moonMission,()=>{moonAt=0}],
  ['spaceport: air leak',()=>life>=11&&spOk(),()=>spRun(spLeak)],
  ['spaceport: solar storm',()=>life>=11&&spOk(),()=>spRun(spStorm)],
  ['spaceport: module fire',()=>life>=11&&spOk(),()=>spRun(spFire)],
  ['spaceport: ring jam',()=>life>=11&&spOk(),()=>spRun(spJam)],
  ['spaceport: debris dodge',()=>life>=11&&spOk(),()=>spRun(spDebris)],
  ['spaceport: docking hacked',()=>life>=11&&spOk(),()=>spRun(spHack)],
  ['cheat: rebuild the spaceport',()=>life>=11&&!!spc,async()=>{padBusy=false;const sp=spBuild();await spBuildAll(sp);log('🪐 spaceport rebuilt, all five modules','#a855f7')}],
  ['cheat: finish the ISS',()=>life>=9,async()=>{if(!spc)return;iss=8;issDone=Date.now();drawISS(Wd.w*.4);log('🧪 cheat: the ISS is complete (8/8)','#a855f7')}],
  ['ISS hacked',()=>life>=9&&iss>=1,()=>issHack(),()=>{if(spc&&!iss){iss=3;drawISS(Wd.w*.4)}}],
  ['cheat: ISS hack, crew saves it',()=>life>=9,()=>issHack('save'),()=>{if(spc&&iss<2){iss=3;drawISS(Wd.w*.4)}}],
  ['cheat: ISS hack, module shoots',()=>life>=9,()=>issHack('shoot'),()=>{if(spc&&iss<2){iss=3;drawISS(Wd.w*.4)}}],
  ['cheat: ISS hack, module falls',()=>life>=9,()=>issHack('fall'),()=>{if(spc&&iss<2){iss=3;drawISS(Wd.w*.4)}}],
  ['ISS hacked (old)',()=>false,async(mode)=>{const el=spc&&spc.querySelector('.iss');if(!el)return;el.classList.add('issdk');log('🛑 intrusion on the ISS network: a module stops answering','#ef4444');
   for(let i=0;i<6;i++){el.animate([{filter:'hue-rotate(140deg) brightness(1.6)'},{filter:'none'}],300);await sleep(350)}
   mode=mode||rnd(['save','shoot','fall','fall']);await bringISS(el);if(mode==='save'){log('🛡️ crew isolates the module, ISS safe')}else{const pi=Math.max(0,iss-1),d=PART[pi],T=issPt(el,d.x,d.y),c=craft(pi,T.u);c.style.left=T.x+'px';c.style.bottom=T.y+'px';c.style.filter='drop-shadow(0 0 5px #ef4444)';c._hp=5;
    iss=Math.max(1,iss-1);drawISS();el.classList.remove('issdk');S.boom();log(`🛑 the hacked ${MODS[pi]} breaks away from the station! defences: weapons free`,'#ef4444');shieldUp();
    await go(c,[{transform:'none'},{transform:'translate(30px,10px) rotate(25deg)'}],reduce?1:1200,'ease-out');
    let up=true;const gd=(async()=>{while(up&&c.isConnected&&c._hp>0){guard(c,wp(c));await sleep(120)}})();
    if(mode==='shoot'){log('🛑 it swings round and aims at the city','#ef4444');for(let k=0;k<4&&c._hp>0;k++){const t=anyTarget();if(t)zap(wp(c),t,'#ef4444').then(h=>h&&log('🛑 the rogue module hit '+name(t),'#ef4444'));await sleep(reduce?0:900)}}
    else await sleep(reduce?0:1200);
    up=false;await gd;
    if(c._hp<=0){const p=wp(c);c.remove();pop(p);S.boom();for(let i=0;i<6;i++)dust(p.x,p.y,1,1.2,'#f97316');log('💥 the rogue module was shot apart in orbit','#22c55e')}
    else{log(mode==='shoot'?'☄️ out of power, it drops out of orbit like a meteor!':'☄️ it is falling on the city like a bomb!','#ef4444');S.siren(2);const b=anyTarget();
     if(!b)c.remove();else{const o=await threat(c,tgtPt(b),{ms:3400,hp:c._hp,spin:200,ease:'cubic-bezier(.45,0,.9,.6)',trail:[1,'#f97316']});
      if(o.res==='shot')log('💥 the falling module was blown apart before it hit','#22c55e');else if(o.res==='dome'){shieldHit(o.p);log('🛡️ the dome caught the falling module')}
      else{pop(o.p);S.boom();if(isDef(b)){hurt(b,5);log('💥 the module crushed '+LBL[kindOf(b)],'#ef4444')}else{await wreck(b,'a falling ISS module');if(!b.classList.contains('main'))await collapse(b,'a falling ISS module')}}}}
    log(`ISS has ${iss} module${iss>1?'s':''}, the next mission can replace the lost one`)}el.classList.remove('issdk')},()=>{if(spc&&!iss){iss=3;drawISS(Wd.w*.4)}}],
  ['ISS retirement',()=>life>=9&&iss>=8&&issDone&&Date.now()-issDone>18e5,async()=>{const el=spc&&spc.querySelector('.iss');if(!el)return;el.classList.add('issdk');log('🛰️ the ISS is old, '+Math.round((Date.now()-issDone)/6e4)+' minutes since it was finished. controlled deorbit burn','#f59e0b');
   await el.animate([{transform:'none',opacity:1},{transform:'translate(120px,90px) rotate(18deg)',opacity:.8,filter:'drop-shadow(0 0 6px #f97316)'},{transform:'translate(260px,240px) rotate(30deg)',opacity:0,filter:'drop-shadow(0 0 14px #ef4444)'}],{duration:reduce?1:5000,easing:'ease-in',fill:'forwards'}).finished;
   iss=0;issDone=0;drawISS();log('🌊 the ISS burned up over the ocean. a new station can start with the next node module')},()=>{if(spc){iss=8;issDone=Date.now()-19e5;drawISS(Wd.w*.4)}}],
  ['comet',()=>life>=9&&!cmt&&Math.random()<.4,async()=>{const sk=wd.querySelector('.sky');if(!sk)return;const h=hr(),e=document.createElement('div');e.className='cmt';sk.appendChild(e);const st=h<5.6?day-1:day;
   cmt={st,end:st+2,x0:Wd.w*(.6+Math.random()*.25),el:e,told:st};log('🔭 observatory: a new comet, visible after dark for the next three nights','#7dd3fc');skyTick(h)}],
  ['spacewalk',()=>life>=9&&iss>0,async()=>{const el=spc&&spc.querySelector('.iss');if(!el)return;el.classList.add('issdk');const a=document.createElement('span');a.textContent='🧑‍🚀';a.style.cssText='position:absolute;left:100%;top:-6px;font-size:14px';el.appendChild(a);log('🧑‍🚀 spacewalk: an astronaut fixes a solar panel on the ISS');
   await a.animate([{transform:'translate(0,0)'},{transform:'translate(-20px,-8px)'},{transform:'translate(0,0)'}],{duration:reduce?1:5000}).finished.catch(()=>{});a.remove();el.classList.remove('issdk')}],
  ['satellite flyover',h=>life>=9&&(h>=19||h<5),async()=>{log('🛰️ a sadamsat train passes overhead');for(let i=0;i<16;i++){const s=actor('sat','',-30,300+(i%2)*2);move(s,Wd.w+30,80).then(()=>s.remove());await sleep(220)}await sleep(4000)}],
  ['shooting star',h=>h>=20||h<4,async()=>{const s=emo('🌠',Wd.w-40,330,20);log('🌠 a shooting star, make a wish');s.animate([{transform:`translateX(${Wd.w-40}px)`,opacity:1},{transform:`translate(${Wd.w*.3}px,90px)`,opacity:0}],{duration:1600,fill:'forwards'});await sleep(1700);s.remove()}],
  ['friday prayers',(h,d)=>life>=3&&d===4&&h>=11.5&&h<13,async()=>{const bs=anyB();if(!bs.length)return;log('🕌 Friday prayers, the offices empty out for an hour');for(let i=0;i<10;i++){const p=pedAt(doorX(rnd(bs)));bubble(p,'🕌',1500);move(p,-30,80).then(()=>p.remove());await sleep(300)}await sleep(3000)}],
  ['car free day',(h,d)=>d===6&&h>=6&&h<10,async()=>{log('🚲 car free day: the road belongs to people');for(let i=0;i<12;i++){const p=i%3?pedAt(-30):actor('moto',MOTO,-60,16);p.style.bottom='16px';move(p,Wd.w+20,i%3?60:120).then(()=>p.remove());await sleep(500)}await sleep(5000)}],
  ['bike to work',(h,d)=>life>=3&&d<5&&h>=7&&h<9,async()=>{log('🛵 commuters ride in');for(let i=0;i<5;i++){const m=actor('moto',MOTO,-60,16);m.style.setProperty('--c',rnd(['#0f766e','#ef4444','#3b82f6']));move(m,Wd.w+20,150).then(()=>m.remove());await sleep(700)}await sleep(2500)}],
  ['fire drill',(h,d)=>life>=4&&d<5&&h>=9&&h<16,async()=>{const bs=anyB();if(!bs.length)return;log('🔔 fire drill: everyone out to the assembly point','#f59e0b');S.bell();const g=[];for(let i=0;i<12;i++){const p=pedAt(doorX(rnd(bs)));g.push(p);bubble(p,'🦺',1200);move(p,X(250+i*14),70)}
   await sleep(4500);log('safety: everyone accounted for, back to work');await Promise.all(g.map(p=>goIn(p,rnd(bs))))}],
  ['museum visit',h=>life>=4&&h>=9&&h<16&&!!(lotEl&&lotEl.querySelector('.mus')),async()=>{log('🏛️ a school trip visits the Moon rock museum on the plaza');const g=Array.from({length:MOB()?4:6},(_,i)=>lotPed(i%2?-20:Wd.w+10));
   await Promise.all(g.map((p,i)=>move(p,X(498+i*15),55)));await talk(g,['🌕','🪨','🤩','❓','📸','🔴'],4,1800);log(rnd(['🧒 "is that really from the Moon?"','👩‍🏫 the guide points at the crew wall','📸 class photo in front of the Moon rocks']));await sleep(reduce?0:1500);await bye(g)}],
  ['film shoot',h=>life>=4&&h>=9&&h<17,async()=>{log('🎬 a film crew shoots a scene by HQ');const g=crowd(7,560,700);await talk(g,['🎬','🎥','🎤','🤫','✨'],5,2200);await bye(g)}],
  ['tourist group',h=>life>=6&&h>=9&&h<16,async()=>{log('🚩 a tour group visits the academy');const g=crowd(9,520,640);bubble(g[0],'🚩 this way!',2000);await talk(g,['📸','😮','🤳','🏛️'],5,2000);await bye(g)}],
  ['flash mob',h=>life>=8&&h>=16&&h<20,async()=>{log('💃 flash mob in the plaza');const g=crowd(10,600,780);await sleep(3500);for(let k=0;k<4;k++){g.forEach(p=>p.isConnected&&p.classList.add('jump'));bubble(rnd(g),rnd(['💃','🕺','🎶']),900);await sleep(700);g.forEach(p=>p.classList.remove('jump'));await sleep(500)}await bye(g)}],
  ['server delivery',h=>life>=3&&h>=8&&h<17,async()=>{const B=wd.querySelector('.bld.main');if(!B)return;const t=actor('car',CAR,-110,16);t.style.setProperty('--c','#64748b');bubble(t,'🖥️ new racks',3000);await move(t,X(B._x)-90,150);log('📦 new servers arrive at '+name(B));
   const crew=hire(3,0);await Promise.all(crew.map((w,i)=>move(w,X(B._x)-60+i*16,120)));await Promise.all(crew.map(async(w,i)=>{await sleep(reduce?0:i*450);for(let k=0;k<2;k++){w.classList.add('c-box');await move(w,doorX(B),90);w.classList.remove('c-box');await move(w,X(B._x)-60+i*16,90)}}))
   log('ops: racks installed, capacity up');await crewLeave(crew);await move(t,Wd.w+20,150);t.remove()}],
  ['stray dog',()=>1,async()=>{const d=emo('🐕',-30,10,18);log('🐕 a stray dog trots down the street');const p=pedAt(-80);bubble(p,'🦴 here, boy!',2500);await Promise.all([move(d,Wd.w+20,110),move(p,Wd.w+10,90)]);d.remove();p.remove()}],
  ['bakso cart',h=>h>=15&&h<22,async()=>{const c=actor('baks',BAKSO,-80,30);bubble(c,'🔔 bakso!',4000);log('🍜 the bakso cart rings its bell');await move(c,X(560),40);const q=[];for(let i=0;i<3;i++){const p=pedAt(Math.random()<.5?-30:Wd.w+10);q.push(p);move(p,X(642)+i*16,60)}await sleep(5000);q.forEach(walkOff);await move(c,Wd.w+20,40);c.remove()}],
  ['press conference',h=>life>=5&&h>=10&&h<15,async()=>{log('🎙️ press conference outside HQ');const g=crowd(8,600,700);const ceo=dress(actor('ped vip',PERSON,X(650),40));ceo.style.setProperty('--c','#111827');bubble(ceo,'🎙️ uptime is our promise',2600);await talk(g,['📸','🎙️','✍️'],5,1600);ceo.remove();await bye(g)}],
  ['open house',(h,d)=>life>=6&&d>=5&&h>=9&&h<14,async()=>{const C=wd.querySelector('.campus');if(!C)return;log('🏫 open house at Sadamverse Academy');const g=crowd(10,540,640);await talk(g,['🎒','❓','🤩','📝'],5,2000);await Promise.all(g.filter(p=>p.isConnected).map(p=>goIn(p,C)))}],
  ['late night coders',h=>life>=3&&(h>=22||h<2),async()=>{const bs=doors();if(!bs.length)return;log('💻 the night shift heads home');for(let i=0;i<4;i++){const p=pedAt(doorX(rnd(bs)));bubble(p,rnd(['💻','😴','☕']),2000);walkOff(p);await sleep(900)}}],
  ['rush hour',h=>life>=4&&((h>=7&&h<9)||(h>=17&&h<19)),async()=>{log('🚇 rush hour: a packed platform');mrt.wait+=90;await mrtRun(8)}],
  ['traffic light out',h=>life>=4&&h>=8&&h<20,async()=>{log('🚦 traffic light out, an officer directs traffic','#f59e0b');const o=dress(actor('ped',PERSON,X(560),16));o.style.setProperty('--c','#1e3a8a');bubble(o,'👮 🫸',9000);for(let i=0;i<4;i++){carC(rnd(['#ef4444','#3b82f6','#f8fafc']),'',140,i%2?3:16);await sleep(1800)}await sleep(5000);log('🚦 the light is fixed');o.remove()}],
  ['wedding photos',(h,d)=>life>=8&&d>=5&&h>=8&&h<17,async()=>{log('💍 a wedding photo shoot in the park');const a=pedAt(-30),b=pedAt(-50),ph=pedAt(Wd.w+10);a.style.setProperty('--c','#f8fafc');b.style.setProperty('--c','#111827');await Promise.all([move(a,X(720),70),move(b,X(704),70),move(ph,X(800),70)]);
   bubble(a,'💍',2500);bubble(ph,'📸',2500);await sleep(3000);bubble(b,'❤️',2000);await sleep(2500);[a,b,ph].forEach(walkOff)}],
  ['charity bazaar',(h,d)=>life>=5&&d>=5&&h>=9&&h<15,async()=>{log('🎁 charity bazaar for the neighbourhood');const L=put('kantin eg','<div class="aw"></div><i class="po a"></i><i class="po b"></i><div class="ct"></div>',520,46,'transform:scale(.8);transform-origin:50% 100%');const g=crowd(9,480,620);await talk(g,['🎁','🧸','💝','🍪'],5,2200);await bye(g);done(L)}],
  ['marching band',(h,d)=>life>=4&&h>=9&&h<16&&d>=5,async()=>{log('🥁 weekend parade on the main road');const g=[];for(let i=0;i<10;i++){const p=dress(actor('ped',PERSON,-30-i*22,16));p.style.setProperty('--c',i%2?'#dc2626':'#f8fafc');g.push(p)}
   await Promise.all(g.map((p,i)=>{if(i%3===0)bubble(p,rnd(['🥁','🎺','🚩']),7000);return move(p,Wd.w+20+i*0,60).then(()=>p.remove())}))}],
  ['marathon',(h,d)=>h>=6&&h<9&&d===6,async()=>{log('🏃 Sunday fun run passes by');for(let i=0;i<14;i++){const p=pedAt(-30);p.style.bottom='16px';move(p,Wd.w+20,90+Math.random()*40).then(()=>p.remove());await sleep(350)}await sleep(4000)}],
  ['ambulance',()=>1,async()=>{log('🚑 ambulance, cars pull over');await carC('#f8fafc','🚑',280,3)}],
  ['police patrol',h=>h>=20||h<5,async()=>{log('👮 night patrol');await carC('#1e3a8a','🚓',140,16)}],
  ['school bus',h=>life>=6&&h>=6.5&&h<8.5,async()=>{const b=actor('car',CAR,-110,16);b.style.setProperty('--c','#facc15');bubble(b,'🚌 school bus',3000);await move(b,X(560),150);log('🚌 students heading to the academy');
   for(let i=0;i<6;i++){const p=pedAt(X(580),' brief');move(p,X(590),40).then(()=>{p.classList.add('in');setTimeout(()=>p.remove(),600)});await sleep(300)}await move(b,Wd.w+20,150);b.remove()}],
  ['courier',h=>h>=8&&h<18,async()=>{const bs=anyB();if(!bs.length)return;const b=rnd(bs),m=actor('moto',MOTO,-80,16);m.style.setProperty('--c','#16a34a');bubble(m,'📦',2500);await move(m,doorX(b)-30,200);log('📦 parcel delivered to '+name(b));S.chime();await sleep(1500);await move(m,Wd.w+20,220);m.remove()}],
  ['traffic jam',h=>(h>=7&&h<9)||(h>=17&&h<19),async()=>{log('🚗🚗🚗 rush hour, traffic is crawling');for(let i=0;i<7;i++){const c=actor('car',CAR,-110,16);c.style.setProperty('--c',rnd(['#ef4444','#3b82f6','#f8fafc','#111827','#eab308']));move(c,Wd.w+20,45).then(()=>c.remove());await sleep(1600)}await sleep(6000)}],
  ['street musician',h=>h>=15&&h<21,async()=>{const p=pedAt(X(600));await move(p,X(610),40);log('🎸 a busker plays by the fountain');const g=crowd(4,560,660);await talk([p],['🎸','🎶','🎵'],5,1800);await bye(g);walkOff(p)}],
  ['ice cream',h=>h>=13&&h<17,async()=>{const p=pedAt(-30);bubble(p,'🍦 ice cream!',5000);log('🍦 ice cream cart rolls by');await move(p,Wd.w+10,40);p.remove()}],
  ['cat crossing',()=>1,async()=>{const c=emo('🐈',X(420+Math.random()*300),10,18);log('🐈 a cat crosses the road, traffic waits');await move(c,c._x+(Math.random()<.5?60:-60),30);await sleep(400);c.remove()}],
  ['birds',h=>h>=6&&h<18,async()=>{log('🐦 a flock of birds');for(let i=0;i<7;i++){const b=actor('bird',BIRD,-30-i*20,230+Math.random()*60);move(b,Wd.w+30,100).then(()=>b.remove())}await sleep(5000)}],
  ['hot air balloon',h=>h>=6&&h<10,async()=>{log('🎈 a hot air balloon drifts over the city, the pilot fires the burner now and then');const d=Math.random()<.5,b=actor('air bln',BALLOON,d?-80:Wd.w+20,220+Math.random()*50);b.style.transition='bottom 3s ease-out';
   const brn=setInterval(()=>{b.classList.add('burn');setTimeout(()=>b.classList.remove('burn'),900);b.style.bottom=Math.min(Wd.h-100,parseFloat(b.style.bottom)+8)+'px'},3000);await move(b,d?Wd.w+20:-80,36);clearInterval(brn);b.remove()}],
  ['airplane',()=>1,async()=>{const d=Math.random()<.5,y=Math.min(Wd.h-50,270+Math.random()*50),p=actor('air pln',PLANE,d?-140:Wd.w+20,y);log(rnd(['✈️ a flight to Jakarta climbs out over the city','✈️ an airliner passes high overhead','✈️ the evening flight to Bali']));
   const ct=setInterval(()=>{const q=wp(p);dust(q.x+(d?-58:58),q.y+2,1,.5,'#f8fafc')},150);p.style.transition='bottom 9s linear';requestAnimationFrame(()=>p.style.bottom=y+24+'px');await move(p,d?Wd.w+20:-140,150);clearInterval(ct);p.remove()}],
  ['helicopter',h=>life>=5&&h>=8&&h<18,async()=>{const b=[...wd.querySelectorAll('.bld.door-on:not(.house)')].filter(b=>!b._ruin).sort((a,c)=>c._h-a._h)[0];if(!b)return;const r=roof(b),d=Math.random()<.5,hl=actor('air hel',HELI,d?-100:Wd.w+20,Math.min(Wd.h-60,r.y+90));
   log('🚁 a news helicopter flies in to film the campus');S.rumble&&S.rumble(2);await move(hl,r.x-45,150);hl.style.transition='bottom 1.6s ease-in-out';hl.style.bottom=r.y+30+'px';await sleep(reduce?0:2600);log('🚁 it hovers over '+name(b)+', camera rolling');
   await sleep(reduce?0:1800);hl.style.bottom=Math.min(Wd.h-60,r.y+110)+'px';await sleep(reduce?0:1200);await move(hl,d?Wd.w+20:-100,170);hl.remove()}],
  ['fireworks',(h,d)=>h>=20&&h<23&&d>=5,async()=>{log('🎆 weekend fireworks');fireworks();await sleep(2000);fireworks();await sleep(2500)}],
  ['meteor shower',h=>h>=22||h<4,async()=>{log('☄️ meteor shower, make a wish');for(let i=0;i<6;i++){const m=emo('☄️',X(200+Math.random()*700),340,14);m.animate([{transform:`translateX(${m._x}px)`,opacity:1},{transform:`translateX(${m._x-120}px) translateY(80px)`,opacity:0}],{duration:1200,fill:'forwards'}).onfinish=()=>m.remove();await sleep(900)}}],
  ['morning fog',h=>h>=5&&h<8,async()=>{const f=document.createElement('div');f.className='fog';wd.appendChild(f);await sleep(30);f.classList.add('on');log('🌫️ morning fog');await sleep(12000);f.classList.remove('on');await sleep(1500);f.remove()}],
  ['maintenance',()=>life>=3,async()=>{const b=rnd(anyB());if(!b)return;log('🛠️ scheduled maintenance on '+name(b));const w=hire(2,3);await Promise.all(w.map((x,i)=>move(x,doorX(b)+i*14,90)));w.forEach(x=>x.classList.add('weld'));
   const sp=setInterval(()=>{const q=rel(b);sparkAt(q.x+Math.random()*q.w,q.y+5,2)},250);await sleep(5000);clearInterval(sp);w.forEach(x=>x.classList.remove('weld'));log('maintenance done, uptime unaffected');await crewLeave(w)}],
  ['window cleaner',h=>life>=5&&h>=9&&h<15,async()=>{const A=tgt();if(A===rk)return;const top=46+A._h,x=A._x+A._w/2-14,dn=Math.max(20,A._h-40),ms=reduce?1:9000;
   // the ropes hang from a davit on the roof and pay out as the cradle goes down, so they never reach above the building
   const rp=put('grope eg','',x,top-dn,`height:${dn}px`),g=put('gond eg','',x,top-10);log('🧽 window cleaners on HQ');
   rp.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:ms,fill:'forwards'});g.animate([{transform:'translateY(0)'},{transform:`translateY(${dn}px)`}],{duration:ms,fill:'forwards'});
   await sleep(reduce?0:9500);go(rp,[{opacity:1},{opacity:0}],400);await go(g,[{opacity:1},{opacity:0}],400);rp.remove();g.remove()}],
  ['vip convoy',()=>life>=4,async()=>{log('🚘 VIP convoy to HQ');for(let i=0;i<3;i++){const c=actor('car',CAR,-110-i*100,16);c.style.setProperty('--c','#111827');move(c,Wd.w+20,200).then(()=>c.remove())}await sleep(7000)}],
  ['job fair',(h,d)=>life>=6&&h>=9&&h<15&&d<5,async()=>{log('💼 job fair at Sadamverse Academy');const g=crowd(10,560,640);await talk(g,['💼','📄','🤝','🎓'],5,2200);g.forEach(p=>p.isConnected&&(p.classList.add('in'),setTimeout(()=>p.remove(),600)))}],
  ['hackathon',h=>life>=6&&(h>=19||h<2),async()=>{log('💻 overnight hackathon at the academy');const g=crowd(8,570,640);await talk(g,['💻','☕','🐛','🚀','🍕'],6,2000);await bye(g);log('hackathon: 12 projects shipped')}],
  ['graduation',(h,d)=>life>=6&&h>=9&&h<13&&d===5,async()=>{const C=wd.querySelector('.campus');if(!C)return;log('🎓 graduation day at the academy');S.bell();const q=rel(C);for(let i=0;i<14;i++)fx('boom',q.x+q.w*Math.random(),q.y+20,'🎓',[{transform:'translateY(0)',opacity:1},{transform:`translateY(-${50+Math.random()*60}px) rotate(${Math.random()*720}deg)`,opacity:0}],1500);await sleep(2500)}],
  ['drone delivery',()=>life>=7,async()=>{const bs=anyB().filter(b=>!b._ruin);if(!bs.length)return;const b=rnd(bs),r=roof(b),d=Math.random()<.5,dr=actor('air drn',DRONE,d?-50:Wd.w+10,r.y+70);
   log(rnd(['🛸 a delivery drone brings lunch to ','🛸 a drone delivers a spare server part to '])+name(b));await move(dr,r.x-22,110);dr.style.transition='bottom 1.4s ease-in-out';dr.style.bottom=r.y+4+'px';await sleep(reduce?0:1500);
   dr.classList.add('drop');const pk=wdEl('pkg',r.x-6,r.y,PKG);pk.style.cssText+=';position:absolute;z-index:4';await sleep(reduce?0:700);dr.style.bottom=r.y+80+'px';await sleep(reduce?0:1300);log('📦 package delivered on the roof');
   await move(dr,d?Wd.w+10:-50,140);dr.remove();await sleep(reduce?0:2500);go(pk,[{opacity:1},{opacity:0}],600).then(()=>pk.remove())}],
  ['garbage truck',h=>h>=4.5&&h<7,async()=>{log('🚛 early garbage collection');await carC('#16a34a','♻️',90,3)}],
  ['street sweeper',h=>h>=5&&h<8,async()=>{const p=pedAt(-30);p.style.setProperty('--c','#f97316');bubble(p,'🧹',8000);log('🧹 the street sweeper starts the day');await move(p,Wd.w+10,48);p.remove()}],
  ['kites',h=>h>=15&&h<18,async()=>{log('🪁 kids flying kites');await Promise.all([flyBy('🪁',25,240,34),sleep(1500).then(()=>flyBy('🪁',22,270,28))])}],
  ['fender bender',h=>h>=8&&h<20,async()=>{const a=actor('car',CAR,-110,16),b=actor('car',CAR,-240,16);a.style.setProperty('--c','#3b82f6');b.style.setProperty('--c','#ef4444');const x=X(500);
   await Promise.all([move(a,x,170),move(b,x-80,190)]);bubble(b,'💥',1500);log('💥 small fender bender, nobody hurt','#f59e0b');await sleep(2500);const tw=actor('car',CAR,Wd.w+20,3);tw.style.setProperty('--c','#facc15');bubble(tw,'🛻 tow',3000);await move(tw,x+60,180);
   await sleep(1200);await Promise.all([move(a,Wd.w+20,150),move(b,Wd.w+20,120),move(tw,-130,150)]);[a,b,tw].forEach(e=>e.remove())}],
  ['blood drive',(h,d)=>life>=5&&h>=9&&h<14&&d===2,async()=>{log('🩸 blood donation bus at HQ');const c=actor('car',CAR,-110,16);c.style.setProperty('--c','#f8fafc');bubble(c,'🩸 donor bus',6000);await move(c,X(560),150);const g=crowd(5,520,600);await sleep(6000);await bye(g);await move(c,Wd.w+20,150);c.remove()}],
  ['eclipse',h=>!ecl&&h>=8&&h<17&&Math.random()<.3,async()=>{ecl={d:day+1,h:11+(Math.random()*2|0)};log(`🔭 observatory: a partial solar eclipse tomorrow, ${DAYS[ecl.d%7]} at about ${ecl.h}:00 · look up only through eclipse glasses`,'#7dd3fc')}],
  ['lunch rush',h=>life>=3&&h>=11.8&&h<13,async()=>{const k=wd.querySelector('.kantin');if(!k)return;log('🍜 lunch rush at the kantin');const g=crowd(8,+k.dataset.x-10,+k.dataset.x+80);await talk(g,['🍜','🍛','🥤','😋'],4,2200);await bye(g)}],
  ['orientation week',(h,d)=>life>=6&&h>=7&&h<11&&d<2,async()=>{log('🎒 orientation week: new students arrive at the academy');const g=[];for(let i=0;i<12;i++){const p=pedAt(i%2?-30:Wd.w+10,' brief');p.style.setProperty('--c',i%3?'#f8fafc':'#0f766e');g.push(p);move(p,X(560+(i%6)*14),55)}
   await sleep(3500);const s=rnd(g);bubble(s,'📣 welcome, maba!',2200);await talk(g,['🎒','👋','🤝','📝'],4,2000);g.forEach(p=>p.isConnected&&(p.classList.add('in'),setTimeout(()=>p.remove(),600)))}],
  ['city bus',h=>life>=5&&h>=6&&h<21,async()=>{const hl=wd.querySelector('.halte');if(!hl)return;const b=actor('car',CAR,-110,16);b.style.setProperty('--c','#0f766e');bubble(b,'🚌',2500);const x=X(+hl.dataset.x)-20;
   const w=[];for(let i=0;i<3;i++){const p=pedAt(Math.random()<.5?-30:Wd.w+10);w.push(p);move(p,x+20+i*8,45)}await move(b,x,150);await sleep(1800);w.forEach(p=>{p.classList.add('in');setTimeout(()=>p.remove(),600)});
   for(let i=0;i<2;i++){walkOff(pedAt(x+30));await sleep(300)}log('🚌 the city bus stops by the data hall');await move(b,Wd.w+20,150);b.remove()}],
  ['home time',h=>life>=4&&h>=17&&h<18.5,async()=>{const bs=anyB();if(!bs.length)return;log('🏠 office hours over, everyone heads home');for(let i=0;i<10;i++){const p=pedAt(doorX(rnd(bs)));walkOff(p);await sleep(300)}}]];
 {const i=EVENTS.findIndex(e=>e[0]==='ISS hacked (old)');if(i>=0){issHackFn=EVENTS[i][2];EVENTS.splice(i,1)}}
 if(location.hash==='#evtest')window.__ev={stories:()=>loadSt().then(l=>l.map(s=>s.k)),story:async(k,v,fast)=>{await loadSt();const s=STN[k];if(!s)return;const r0=reduce;turbo=!!fast;if(fast)reduce=true;try{await runSt(s,v)}finally{turbo=false;reduce=r0}},st:()=>({c:crashes,b:busy,l:life,a:act.size}),list:()=>EVENTS.map(e=>e[0]),run:async n=>{const e=EVENTS.find(x=>x[0]===n);await runEv(e,true)},set:(l,h)=>{life=l;clock=h*60;dayTick(0)},adv:m=>{for(let i=0;i<m;i+=30)dayTick(Math.min(30,m-i))},d:()=>({day,h:hr()}),fast:on=>{turbo=!!on;reduce=!!on}};
 const EVB={rainbow:async()=>{const r=put('rbow eg','',300,120);log('🌈 a rainbow after the rain');await sleep(7000);done(r)}};
 // events: a quick roll every 12 s; ones that ran recently are less likely, ones that never ran get a push
 const seen={},recent=[],told=new Set(); // told: stories of this visit; one marked day:1 (a small holiday) comes first once
 const STN={};
 const act=new Map(),TAG=n=>STN[n]?(/^(pad|sp|mrt|sky|crowd)$/.test(STN[n].kd)?STN[n].kd:'st:'+(STN[n].kd||'city')):/^spaceport:/.test(n)?'sp':/launch|rocket|ISS|crew|satellite repair|Sentinel|satellite falls|shuttle|Moon mission|Mars mission/i.test(n)?'pad':/rail|train|MRT|station/i.test(n)?'mrt':/alien|invasion|meteor|comet|hack/i.test(n)?'sky':/festival|market|bazaar|marathon|car free|flash mob|graduation|job fair|hackathon|wedding|open house|press|orientation|friday|tourist|film|museum|fire drill|marching|rush hour|traffic jam|vip|home time|lunch rush/i.test(n)?'crowd':'x:'+n;
 // how many scenes of one place may play together; `man` is a visitor's own pick, which skips the level's limit and
 // goes ahead of the scheduler for its place
 const wanted=[];
 const canRun=(n,man)=>{const t=TAG(n);if(act.has(n)||[...act.values()].includes(t))return false;return !!man||(act.size<lim().active&&!wanted.includes(t))};
 // ---------- stories (events/story.js): the small scenes from the event packs, loaded once the city has life
 const WPACKS={moon:[()=>import('../events/packs/pack-moon-1.js'),()=>import('../events/packs/pack-moon-2.js')],mars:[()=>import('../events/packs/pack-mars-1.js'),()=>import('../events/packs/pack-mars-2.js')]};
 const PACKS=[()=>import('../events/packs/pack-earth-1.js'),()=>import('../events/packs/pack-earth-2.js'),()=>import('../events/packs/pack-earth-3.js'),()=>import('../events/packs/pack-earth-4.js'),()=>import('../events/packs/pack-earth-5.js'),()=>import('../events/packs/pack-earth-6.js'),()=>import('../events/packs/pack-earth-7.js')];
 let ST=[],stLoad=null;const loadSt=()=>stLoad||(stLoad=Promise.all(PACKS.map(f=>f().then(m=>m.default.list).catch(()=>[]))).then(ls=>{ST=ls.flat();ST.forEach(s=>STN[s.k]=s);return ST}));
 const LOOK=[[/police|officer/,'#1e3a8a','#1e3a8a'],[/nurse|medic|doctor/,'#f8fafc','#e5e7eb'],[/student|pupil/,'#f8fafc','#7f1d1d'],[/courier|ojol|driver|rider/,'#16a34a'],[/satpam|guard/,'#1e293b','#1e293b'],[/chef|cook|vendor|seller|baker/,'#f8fafc'],[/engineer|worker|builder/,'#f97316'],[/tourist/,'#f472b6'],[/runner|athlete/,'#ef4444']];
 const toneC={warn:'#f59e0b',good:'#22c55e',bad:'#ef4444'};
 const VEHS={police:['car',CAR,'#1e3a8a','🚓'],ambulance:['car',CAR,'#f8fafc','🚑'],taxi:['car',CAR,'#facc15','🚕'],ojol:['moto',MOTO,'#16a34a','🛵'],van:['van',VAN,'#e2e8f0','🚐'],firetruck:['car',CAR,'#dc2626','🚒'],bus:['car',CAR,'#0ea5e9','🚌']};
 const SH={get W(){return Wd.w},place:n=>X((PLACES.earth[n]||PLACES.earth.street)[0]),
  ped:(x,l='')=>{const p=pedAt(x);for(const [re,c,pn] of LOOK)if(re.test(l)){p.style.setProperty('--c',c);if(pn)p.style.setProperty('--p',pn);break}
   if(/grand|elder|old /.test(l))p.style.setProperty('--hr','#d1d5db');if(/kid|child|boy|girl|toddler/.test(l)){const b=p.querySelector('.bd');if(b)b.style.cssText+='scale:.72;transform-origin:50% 100%'}return p},
  move:(e,x,sp)=>move(e,x,sp),off:(e,now)=>now?done(e,400):e.classList.contains('car')||e.classList.contains('moto')||e.classList.contains('van')?move(e,Wd.w+40,130).then(()=>e.remove()):walkOff(e),
  say:(e,t,ms)=>bubble(e,t,ms),log:(t,k)=>log(t,toneC[k]),wait:ms=>sleep(ms),
  crowd:(n,x)=>{const g=[];for(let i=0;i<Math.min(n,lim().people>40?10:6);i++){const p=pedAt(i%2?-30:Wd.w+10);g.push(p);move(p,x-50+Math.random()*100,55)}return g},
  talk:(g,es)=>talk(g,es,3,1400),bye:g=>bye(g),
  vehicle:async(k,x)=>{const [c,h,col,em]=VEHS[k]||VEHS.taxi,e=actor(c,h,Wd.w+20,16);e.style.setProperty('--c',col);bubble(e,em,2600);await move(e,x,150);return e},
  fx:k=>{try{if(k==='rain'){const r=document.createElement('div');r.className='rain';wd.appendChild(r);setTimeout(()=>r.classList.add('on'),30);S.rain(1);setTimeout(()=>{r.classList.remove('on');S.rain(0);setTimeout(()=>r.remove(),1000)},9000)}
   else if(k==='dark'){wd.classList.add('dark');setTimeout(()=>wd.classList.remove('dark'),2500)}else if(k==='flash')wd.animate([{filter:'brightness(2)'},{filter:'none'}],260);
   else if(k==='shake'){wd.animate([{translate:'0 0'},{translate:'3px 0'},{translate:'-3px 0'},{translate:'0 0'}],{duration:420,iterations:2});S.rumble(1)}else if(k==='confetti'){dust(Wd.w/2,60,8,1.4,'#f472b6');S.cheer()}
   else if(k==='siren')S.siren(2);else if(S[k])S[k]()}catch{}},
  chain:k=>{const s=STN[k];if(!s)setTimeout(()=>{if(vis)ft._city.run(k)},9000);else setTimeout(()=>{if(vis&&canRun(k)&&fits(s,stCtx()))runSt(s)},15000)},
  // a pose for a moment (site.css .po-*), and props that stories and actions put down (city/props.js)
  pose:(e,k,ms)=>{if(!e||!e.isConnected||e.classList.contains('walk'))return sleep(reduce?0:ms);const c=k==='sit'?'sit':'po-'+k;e.classList.add(c);if(k==='photo')setTimeout(()=>{if(e.isConnected)e.animate([{filter:'brightness(2.4)'},{filter:'none'}],220)},ms*.6);return sleep(reduce?0:ms).then(()=>e.classList.remove(c))},
  prop:(k,x)=>{const p=PROP[k];if(!p)return null;const [w,h,b,svg]=p,e=actor('prop pr-'+k,svg,x-w/2,b);e.style.width=w+'px';e.style.height=h+'px';return e}};
 const stCtx=()=>({h:hr(),d:day%7,life,cal:eng.cal()});
 // each kind of story opens with its own short sound (S stays quiet unless the city's sound is on and in view)
 const KSND={cal:()=>S.bell(),crowd:()=>S.cheer(),road:()=>S.horn(),help:()=>S.siren(1),wx:()=>S.thunder(),pad:()=>S.rumble(2),sp:()=>S.clank(),sky:()=>S.chime(),mrt:()=>S.chime(),food:()=>S.clank(),work:()=>S.clank(),kids:()=>S.pop(),pets:()=>S.pop()};
 function runSt(s,v){v=v||randVar(s,'earth',id=>varSeen('earth',id));const id=varId(s,v);return runEv([s.k,()=>1,async()=>{try{KSND[s.kd]&&KSND[s.kd]()}catch{}await play(s,v,SH);emit('story',{k:s.k,id})}])}
 // ---------- tap a person: anyone walking by on their own (.ped.tp) stops, and you pick one of three actions for them
 // (events/packs/pack-acts-*.js, loaded on the first tap). They play role a, right where they stand; the rest walk in.
 const APACKS=[()=>import('../events/packs/pack-acts-1.js'),()=>import('../events/packs/pack-acts-2.js'),()=>import('../events/packs/pack-acts-3.js')];
 let AC=[],acLoad=null;const loadAc=()=>acLoad||(acLoad=Promise.all(APACKS.map(f=>f().then(m=>m.default.list).catch(()=>[]))).then(ls=>AC=ls.flat()));
 const acPick=(n=3,not=[])=>{const cx=stCtx(),ok=AC.filter(s=>!not.includes(s.k)&&fits(s,cx)).sort(()=>Math.random()-.5);return [...ok.filter(s=>!bkSeen('acts',s.k)),...ok.filter(s=>bkSeen('acts',s.k))].slice(0,n)};
 function acRun(s,p){const x=Math.max(60,Math.min(Wd.w-90,p._x)),H=Object.assign(Object.create(SH),{place:()=>x}),v=randVar(s,'earth',id=>varSeen('acts',id)),id=varId(s,v);
  return waitTurn('act:'+s.k,90000).then(ok=>!ok?log('⏳ the street stayed busy, maybe next time','#94a3b8'):runEv(['act:'+s.k,()=>1,async()=>{try{KSND[s.kd]&&KSND[s.kd]()}catch{}log(`👆 ${s.i} ${s.n}`);await play(s,v,H,'earth',{a:p});emit('wev',{w:'acts',k:s.k});emit('story',{w:'acts',id})}])).finally(()=>{if(p.isConnected){p.classList.remove('tapd');walkOff(p)}})}
 function acClose(keep){const pan=site.querySelector('.acpan');if(!pan)return;const p=pan._p;pan.remove();if(p&&p.isConnected){p.classList.remove('tapd');if(!keep)walkOff(p)}}
 async function acMenu(p0){acClose();
  // stop them where they are: a fresh copy stands at the spot the walk had reached
  const x=new DOMMatrix(getComputedStyle(p0).transform).m41||p0._x||0,p=p0.cloneNode(true);p0.getAnimations().forEach(a=>a.cancel());p0.remove();
  p.querySelectorAll('.bub').forEach(b=>b.remove());p.classList.remove('walk','in','tp','sit');p.style.bottom='30px';p.classList.add('tapd');p._x=x;p.style.transform=`translateX(${x}px)`;wd.appendChild(p);
  await loadAc();if(!p.isConnected)return;let shown=[];
  const pan=document.createElement('div');pan.className='mupan acpan';pan._p=p;pan.setAttribute('role','dialog');pan.setAttribute('aria-label','pick an action');site.appendChild(pan);
  const paint=()=>{shown=acPick(3,shown.map(s=>s.k));if(!shown.length)shown=acPick(3);
   pan.innerHTML=`<b>👤 a passer-by stops. what now?</b><button type="button" class="mux" aria-label="close">✕</button><div class="acl">${shown.map((s,i)=>`<button type="button" class="acb" data-i="${i}">${s.i} ${s.n}${bkSeen('acts',s.k)?'':' <i>new</i>'}</button>`).join('')}</div><button type="button" class="acm">🔀 other ideas</button>`;
   pan.querySelector('.acb')?.focus({preventScroll:true})};
  paint();
  pan.onclick=e=>{if(e.target.closest('.mux')){acClose();return}if(e.target.closest('.acm')){paint();return}const b=e.target.closest('.acb');if(!b)return;const s=shown[+b.dataset.i];acClose(true);
   if(!s||!p.isConnected)return;if(!canRun('act:'+s.k,true)){p.classList.add('tapd');log(`⏳ ${s.i} ${s.n} starts when the street is free`,'#94a3b8')}acRun(s,p)};
  pan.onkeydown=e=>{if(e.key==='Escape')acClose()};
  setTimeout(()=>{if(site.querySelector('.acpan')===pan)acClose()},20000)}
 site.addEventListener('click',e=>{const p=e.target.closest('.ped.tp');if(p)acMenu(p)});
 // an event that has to wait its turn shows up as "queued" in the HUD until it starts
 let qN=0;async function waitTurn(n,ms){if(canRun(n,true))return true;const t=TAG(n),ep=epoch;wanted.push(t);qN++;emit('queue',{q:qN});const t0=Date.now();try{while(!canRun(n,true)&&Date.now()-t0<ms)await sleep(400)}catch{return false}finally{wanted.splice(wanted.indexOf(t),1);qN--;emit('queue',{q:qN})}return ep===epoch&&canRun(n,true)}
 const evMo=new MutationObserver(ms=>{if(!act.size)return;for(const m of ms)for(const x of m.addedNodes)if(x.nodeType===1&&(x.classList.contains('ac')||x.classList.contains('tech')))evBorn.push(x);if(evBorn.length>40)evBorn=evBorn.filter(x=>x.isConnected);chipUp()});evMo.observe(wd,{childList:true});evMo.observe(ft,{childList:true});
 async function showEv(){const ns=evBorn.filter(x=>x.isConnected&&x.getBoundingClientRect().width);if(!ns.length)return;if(!ft.classList.contains('big'))await focus();const t=[...ns].reverse().find(x=>x.getBoundingClientRect().width>=24)||ns[ns.length-1],mid=()=>{const q=t.getBoundingClientRect(),r=site.getBoundingClientRect();return q.left+q.width/2-(r.left+r.width/2)};zoomTo(Math.max(Wd.z,Math.min(1.8,zmax())),t.getBoundingClientRect().left+t.getBoundingClientRect().width/2);await new Promise(f=>setTimeout(f,340));if(t.isConnected)panBy(mid());const sw=site.clientWidth||ft.clientWidth;emit('evshow',{n:ns.length,off:Math.round(mid()),edge:Wd.px<1||Wd.px>sw*(Wd.z-1)-1})}
 L3.addEventListener('click',e=>{if(e.target.closest('.evgo'))showEv()});
 async function runEv(e,prep){const n=e[0];act.set(n,TAG(n));busy=evOn=true;if(act.size===1)evBorn=[];try{if(prep)await prepFor(e);await e[2]()}catch(err){if(err!==STOP&&location.hash==="#evtest")console.error(err)}finally{act.delete(n);busy=evOn=act.size>0;if(!act.size){evBorn=[];L3.querySelector('.evgo')?.remove()}emit('event',{name:n})}}
 let nextEv=Date.now()+12000;setInterval(async()=>{if(!vis||reduce||hush===1||life<3||document.hidden||jumping||busy&&!evOn||act.size>=lim().active||Date.now()<nextEv)return;nextEv=Date.now()+lim().every*1000;measure();if(lim().active<=3&&Math.random()<(act.size?.55:.2))return;if(!stLoad)loadSt();if(ST.length&&(Math.random()<.55||ST.some(s=>s.day&&!told.has(s.k)&&fits(s,stCtx())))){const cx=stCtx(),all=ST.filter(s=>canRun(s.k)&&fits(s,cx)),now=all.filter(s=>s.day&&!told.has(s.k)),c=now.length?now:all;if(c.length){const it=eng.pick('earth-st',c.map(s=>({k:s.k,w:s.w,kind:s.kd,cool:s.cool,rare:s.rare,s})));if(it){eng.drawn('earth-st',it.k,{n:ST.length,kind:it.kind,cool:it.cool});told.add(it.k);runSt(it.s);return}}}
  const h=hr(),d=day%7,ok=EVENTS.filter(e=>!/^cheat/.test(e[0])&&canRun(e[0])&&e[1](h,d));if(!ok.length)return;
  const W0=WEIGHT;const e=(()=>{const w=ok.map(x=>(W0[x[0]]?W0[x[0]](h,d):1)*(recent.includes(x[0])?.15:1)*eng.factor('earth',x[0])),t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t;for(let i=0;i<ok.length;i++){r-=w[i];if(r<=0)return ok[i]}return ok[ok.length-1]})();
  seen[e[0]]=1;eng.drawn('earth',e[0],{n:EVENTS.length-7});recent.push(e[0]);if(recent.length>6)recent.shift();runEv(e)},500);
 // safety net: anything still burning with nobody on it gets a fire truck
 setInterval(()=>{if(document.hidden||life<3)return;wd.querySelectorAll('.bld.fire,.stn.fire,.kantin.fire').forEach(b=>{if(b._dz||!isFinite(b._x))return;b._ft=(b._ft||0)+1;if(b._ft>=2){b._ft=0;douse(b)}})},5000);
 // the city bus calls at the stop now and then: people get off and on
 setInterval(()=>{if(!vis||reduce||hush===1||life<5||!canRun('city bus'))return;const h=hr();if(h<6||h>=21||Math.random()<.5)return;runEv(EVENTS.find(x=>x[0]==='city bus'))},40000);
 // ---------- low Earth orbit: once the launch pad exists the world grows a band of space above the sky.
 // Every satellite launched stays there as a dot in a train; the ISS grows a module at a time.
 var sats=0,iss=0,spc=null,padBusy=false,spBld=false,marsAt=0;
 function space(on){if(!spc){spc=document.createElement('div');spc.className='space';spc.innerHTML='<div class="st2"></div><div class="plnt"></div><div class="hz"></div><div class="cnt"></div>';wd.insertBefore(spc,wd.querySelector('.road'))}wd.classList.toggle('sp',on);fit()}
 // ===================== egg9 ==============================================================================
 // a realistic clock for the MRT and the crowds, two-stage rocket missions with a returning booster,
 // an orbit capped at 100 satellites, a modular ISS, a front lot with a shield generator, a railgun Aegis, aliens.
 const MOB=()=>Wd.b<.7,nowT=()=>day*1440+clock,wkend=()=>day%7>=5;
 const crowded=()=>wd.querySelectorAll('.ac').length+(lotEl?lotEl.querySelectorAll('.ac').length:0)>Math.min(MOB()&&lim().active<=3?36:999,lim().people);
 // how busy the city is right now: 0 closed … 3 rush hour
 function demand(h=hr()){const we=wkend();if(h<5||h>=23.5)return 0;if(!we&&((h>=6.5&&h<9)||(h>=16.5&&h<19)))return 3;if(h>=11.5&&h<13.5)return 2;if(h>=19&&h<23.5)return we?2.4:1.2;return we?1.8:1.5}
 // an element placed in world units (x from the left of the world, y from the ground)
 const badWx=()=>!!wd.querySelector('.rain.on,.fog.on,.flood.on');
 const wdEl=(cls,x,y,html='')=>{const e=document.createElement('div');e.className=cls;e.style.left=x+'px';e.style.bottom=y+'px';if(html)e.innerHTML=html;wd.appendChild(e);return e};
 const go=(e,kf,ms,ease='linear')=>e.animate(kf,{duration:reduce?1:Math.max(1,+ms||1),easing:ease,fill:'forwards'}).finished.catch(()=>{});
 // the rocket and the booster are drawn at scale 1.3 (css), and css applies that scale to the transform too, so moves are divided by it
 const SC=1.3,tf=(x,y,r=0)=>`translate(${x/SC}px,${y/SC}px) rotate(${r}deg)`;
 // ---------- MRT: a timetable, a queue at the gate, longer trains when the platform overflows, closed at night
 const mrt={wait:0,vis:[],extra:0,next:0,running:false,closed:0,down:false};
 const carsFor=h=>{const d=demand(h);return Math.min(8,(d>=3?6:d>=2?4:3)+mrt.extra)};
 const headway=h=>{const d=demand(h);return d>=3?16000:d>=2?24000:d>=1.4?30000:40000};
 const mrtOpen=()=>{const h=hr();return hush<1&&h>=5&&h<23.5&&!mrt.down&&nowT()>=mrt.closed};
 function stnLabel(){const s=wd.querySelector('.stn b');if(!s)return;const t=mrtOpen()?(mrt.wait?`MRT · 👥 ${mrt.wait} waiting`:'MRT · Sadamverse'):mrt.down||nowT()<mrt.closed?'MRT · ⚠ line closed':'MRT · closed 23:30–05:00';if(s.textContent!==t)s.textContent=t}
 function queueUp(n){const stn=wd.querySelector('.stn');if(!stn)return;mrt.wait=Math.min(400,mrt.wait+n);if(crowded()||mrt.vis.length>=(MOB()?5:9)){stnLabel();return}
  const sx=X(+stn.dataset.x),bs=doors(),h=hr(),p=bs.length&&h>=15?pedAt(doorX(rnd(bs))):pedAt(Math.random()<.5?-30:Wd.w+10),i=mrt.vis.length;mrt.vis.push(p);
  move(p,sx+28+i*12,60).then(()=>{if(p.isConnected&&Math.random()<.3)bubble(p,rnd(['📱','⏱️','😴','🎧']),1800)});stnLabel()}
 async function mrtRun(force){const stn=wd.querySelector('.stn');if(!stn||mrt.running)return;mrt.running=true;try{
  const h=hr(),n=force||carsFor(h),cap=n*14,y=+stn.dataset.y,sx=X(+stn.dataset.x),W=n*70,t=actor('train',TRAINC(n),-W-20,y,`width:${W}px`);
  await move(t,sx+150-W,MOB()?220:260);S.horn();await sleep(400);
  const morning=!wkend()&&h>=6&&h<11,offN=Math.round((demand(h)>=3?(morning?14:5):demand(h)>=2?6:3)*n/4*(.7+Math.random()*.6));
  for(let i=0;i<Math.min(MOB()?3:6,Math.ceil(offN/3));i++){if(crowded())break;const p=pedAt(sx+110),bs=doors();if(bs.length&&morning)goIn(p,rnd(bs));else walkOff(p);await sleep(220)}
  const board=Math.min(mrt.wait,cap);mrt.wait-=board;const keep=mrt.wait?Math.min(mrt.vis.length,Math.ceil(mrt.vis.length*mrt.wait/(mrt.wait+board))):0;
  mrt.vis.splice(keep).forEach(p=>{if(p.isConnected){p.classList.add('in');setTimeout(()=>p.remove(),600)}});
  if(!busy&&!evOn)log(`🚇 ${n}-car MRT · ${offN} off, ${board} on${mrt.wait?` · ${mrt.wait} still waiting`:''}`);
  if(mrt.wait>cap*.5&&mrt.extra<4){mrt.extra=Math.min(4,mrt.extra+2);if(!busy&&!evOn)log(`🚇 platform overloaded, control adds cars: next train runs ${carsFor(h)} cars`,'#f59e0b')}
  else if(!mrt.wait&&mrt.extra)mrt.extra--;
  stnLabel();await sleep(1100);await move(t,Wd.w+20,MOB()?220:260);t.remove()}finally{mrt.running=false}}
 setInterval(()=>{if(!vis||reduce||document.hidden)return;if(lotEl)lotEl.classList.toggle('night',wd.classList.contains('night'));if(life<4)return;const h=hr();stnLabel();
  if(!mrtOpen()){if(mrt.vis.length){mrt.vis.forEach(p=>p.isConnected&&walkOff(p));mrt.vis=[];mrt.wait=0;stnLabel()}return}
  if(Math.random()<demand(h)/3)queueUp(1+(Math.random()*demand(h)*3|0));
  const now=performance.now();if(mrt.running||now<mrt.next)return;mrt.next=now+headway(h);mrtRun()},1000);
 // ---------- picking events: some are likelier at some hours (pickpockets at quiet nights, festivals at weekend nights)
 function wpick(ok,h,d){const w=ok.map(e=>WEIGHT[e[0]]?WEIGHT[e[0]](h,d):1),s=w.reduce((a,b)=>a+b,0);let r=Math.random()*s;for(let i=0;i<ok.length;i++){r-=w[i];if(r<=0)return ok[i]}return ok[ok.length-1]}
 // ---------- a food truck that looks like one
 const foodTruck=(x,y,host)=>{const t=actor('fdk',FOODT,x,y);const c=rnd([['#f59e0b','#d97706'],['#14b8a6','#0f766e'],['#ec4899','#be185d'],['#3b82f6','#1d4ed8']]);t.style.setProperty('--c',c[0]);t.style.setProperty('--c2',c[1]);if(host)host.appendChild(t);return t};
 // ---------- the front lot: a second row of ground in front of the street (the world grows downwards, like space grows upwards)
 var lotOn=false,lotEl=null;const LOT=150;
 const lput=(cls,html,x,y,css='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html;e.dataset.x=x;e.style.cssText=`left:${X(x)}px;bottom:${y}px;`+css;lotEl.appendChild(e);return e};
 const lotPed=(x)=>{const p=pedAt(x);p.style.bottom='44px';lotEl.appendChild(p);return p};
 function lotFit(){if(!lotEl)return;addPlaza();if(MU&&MU.open)musPaint();lotEl.style.width=Wd.w+'px';lotEl.style.transform=wdT();lotEl.querySelectorAll('[data-x]').forEach(e=>e.style.left=X(+e.dataset.x)+'px')}
 function addPlaza(){if(!lotEl||lotEl.querySelector('.plz'))return;const ml=lput('plz mall eg',`<svg viewBox="0 0 230 120" width="112" height="58" aria-hidden="true"><rect x="0" y="20" width="230" height="100" fill="#e2e8f0"/><rect x="0" y="14" width="230" height="10" fill="#0f766e"/><rect x="70" y="0" width="90" height="22" rx="3" fill="#134e4a"/><text x="115" y="15" font-size="11" text-anchor="middle" fill="#5eead4" font-family="JetBrains Mono Variable,monospace" font-weight="800">PLAZA</text><g fill="#7dd3fc" opacity=".85"><rect x="10" y="32" width="40" height="26"/><rect x="58" y="32" width="40" height="26"/><rect x="132" y="32" width="40" height="26"/><rect x="180" y="32" width="40" height="26"/></g><g fill="#fde68a"><rect x="10" y="68" width="40" height="22"/><rect x="180" y="68" width="40" height="22"/></g><rect x="100" y="70" width="30" height="50" fill="#0f172a"/><rect x="103" y="73" width="11" height="47" fill="#38bdf8" opacity=".6"/><rect x="116" y="73" width="11" height="47" fill="#38bdf8" opacity=".6"/><path d="M58 64h40v-6l-20-4-20 4z M132 64h40v-6l-20-4-20 4z" fill="#f97316"/><rect x="58" y="68" width="40" height="22" fill="#fecaca"/><rect x="132" y="68" width="40" height="22" fill="#bbf7d0"/><rect x="0" y="112" width="230" height="8" fill="#94a3b8"/></svg>`,716,44);ml.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:reduce?1:1800,easing:'steps(8,end)'});const pz=[lput('plz eg',`<svg viewBox="0 0 300 70" width="130" height="30" aria-hidden="true"><ellipse cx="150" cy="60" rx="148" ry="10" fill="#d6d3d1"/><ellipse cx="150" cy="60" rx="120" ry="7" fill="#e7e5e4"/><ellipse cx="150" cy="54" rx="34" ry="8" fill="#94a3b8"/><ellipse cx="150" cy="52" rx="30" ry="6" fill="#38bdf8"/><rect x="146" y="26" width="8" height="26" fill="#cbd5e1"/><ellipse cx="150" cy="26" rx="14" ry="4" fill="#94a3b8"/><path d="M150 24 q-10 -16 -22 4 M150 24 q10 -16 22 4 M150 24 v-14" stroke="#7dd3fc" stroke-width="2.5" fill="none" opacity=".9"><animate attributeName="opacity" values=".5;1;.5" dur="1.6s" repeatCount="indefinite"/></path></svg>`,300,44),...[262,440].map(x=>lput('plz eg',`<svg viewBox="0 0 44 20" width="44" height="20" aria-hidden="true"><rect x="2" y="6" width="40" height="4" rx="1" fill="#92400e"/><rect x="2" y="0" width="40" height="3" rx="1" fill="#b45309"/><rect x="6" y="10" width="3" height="10" fill="#44403c"/><rect x="35" y="10" width="3" height="10" fill="#44403c"/></svg>`,x,46)),lput('plz eg',`<svg viewBox="0 0 60 56" width="60" height="56" aria-hidden="true"><path d="M0 14 L30 0 L60 14Z" fill="#0d9488"/><path d="M2 14h56v6H2z" fill="#f1f5f9"/><path d="M2 14h8v6H2zM18 14h8v6h-8zM34 14h8v6h-8zM50 14h8v6h-8z" fill="#14b8a6"/><rect x="6" y="20" width="48" height="36" fill="#fef3c7"/><rect x="12" y="26" width="36" height="14" fill="#1f2937"/><text x="30" y="36" font-size="8" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono Variable,monospace" font-weight="800">KOPI</text></svg>`,990,46)];pz.forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:reduce?1:700,delay:i*250,fill:'backwards'}));
  if(!reduce&&hush<1)for(const x of [330,360,450,560,620,660])lotPed(x+Math.random()*20);}
 async function buildLot(){if(lotOn)return;lotEl=document.createElement('div');lotEl.className='lot';lotEl.innerHTML='<div class="lg2"></div><div class="lpath"></div>';site.appendChild(lotEl);lotOn=true;fit();
  log('city: new land in front of the street. paving the front lot');lotEl.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:reduce?1:2600,easing:'ease-out'});await focus();
  for(const x of [140,420,700,980])lput('lamp eg','',x,62);for(const x of [230,520,880])lput('tree',TREE,x,64,'transform:scale(.7);transform-origin:50% 100%');
  lput('lsign eg','SADAMVERSE PLAZA',470,112);
await sleep(reduce?0:1200);log('🌳 the front lot is open: a plaza in front of the street')}
 async function lotFestGround(){if(!lotEl||lotEl.querySelector('.fstg'))return;const f=lput('fstg eg','<u></u><i style="left:0"></i><i style="right:0"></i>',830,62);f.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:reduce?1:1200,easing:'ease-out'});await sleep(reduce?0:1200);log('city: festival stage on the plaza')}
 async function lotDefence(){if(!lotEl)await buildLot();if(lotEl.querySelector('.shg'))return;const crew=hire(4,2);crew.forEach(w=>{w.style.bottom='44px';lotEl.appendChild(w)});
  await Promise.all(crew.map((w,i)=>move(w,X(280+i*22),110)));crew.forEach(w=>w.classList.add('weld'));
  const g=lput('shg eg','<i></i><u></u><b>SHIELD GEN</b>',300,62,'height:0;overflow:hidden;transition:height 1.6s');const m=lput('mcc eg','<i style="left:8px"></i><i style="left:46px"></i><i style="left:84px"></i><div class="dp"></div><b>MISSION CONTROL</b>',600,62,'height:0;overflow:hidden;transition:height 1.6s');
  await sleep(50);g.style.height='96px';m.style.height='64px';log('crew: shield generator and mission control on the plaza');await sleep(reduce?0:1800);g.style.overflow=m.style.overflow='visible';
  crew.forEach(w=>w.classList.remove('weld'));await Promise.all(crew.map(w=>move(w,Wd.w+30,110).then(()=>w.remove())))}
 // ---------- shield dome over the city
 let shp=0;const hasGen=()=>lotEl&&lotEl.querySelector('.shg');
 function domeEl(){let d=wd.querySelector('.dome');if(!d){d=document.createElement('div');d.className='dome eg';d.dataset.x=105;d.style.left=X(105)+'px';wd.appendChild(d)}return d}
 const domeOn=()=>{const d=wd.querySelector('.dome');return !!(d&&d.classList.contains('on')&&shp>0)};
 function domeE(){const d=wd.querySelector('.dome');if(!d)return;let s0=d.querySelector('.sen');if(!s0){s0=document.createElement('div');s0.className='sen';s0.innerHTML='<i></i><b></b>';d.appendChild(s0)}const mx=6*Math.max(1,gens().length),f=Math.max(0,shp)/mx;s0.style.setProperty('--e',f*100+'%');d.style.setProperty('--ef',f);s0.classList.toggle('lo',f<.34);s0.querySelector('b').textContent='SHIELD '+Math.round(f*100)+'%'}
 function shieldUp(){if(!hasGen())return false;const d=domeEl();if(!d.classList.contains('on')){shp=Math.max(shp>0?shp:6*gens().length,2*gens().length);d.classList.remove('crk');d.classList.add('on');hasGen().classList.add('on');log('🛡️ shield generator: the dome is up over the city','#22d3ee');S.chime();d.animate([{transform:'scaleY(.05)',filter:'brightness(3)'},{transform:'scaleY(1.04)',filter:'brightness(1.8)',offset:.7},{transform:'none',filter:'none'}],{duration:reduce?1:1100,easing:'ease-out'})}domeE();return true}
 function shieldDown(){if([...act.values()].includes('sky')){setTimeout(shieldDown,3000);return}const d=wd.querySelector('.dome');if(d){if(d.classList.contains('on')&&!reduce)d.animate([{transform:'none',opacity:1},{transform:'scaleY(.05)',opacity:0}],{duration:900,easing:'ease-in'});d.classList.remove('on','crk')}const g=hasGen();if(g)g.classList.remove('on');shp=0}
 const domeY=x=>{const cx=X(105)+450,t=(x-cx)/450;return 30+330*Math.sqrt(Math.max(0,1-t*t))};
 function shieldHit(p){const e=wdEl('rip',p.x-20,p.y-20);e.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(2.2)',opacity:0}],600).onfinish=()=>e.remove();--shp;domeE();if(shp<=0){const d=wd.querySelector('.dome');d.classList.add('crk');if(!reduce)for(let i=0;i<14;i++){const t=i/13,x=X(105)+450+(t*2-1)*430,y=domeY(x),sh=wdEl('shd',x,y);go(sh,[{transform:`rotate(${Math.random()*180}deg)`,opacity:1},{transform:`translate(${(t-.5)*160}px,${60+Math.random()*120}px) rotate(${Math.random()*720}deg)`,opacity:0}],1400,'ease-in').then(()=>sh.remove())}
  setTimeout(()=>{if(hasGen()&&!domeOn()){log('🔋 generators recharged, the dome comes back','#22d3ee');shieldUp()}},reduce?1000:15000);const g0=rnd(gens());if(g0)setTimeout(()=>hurt(g0,2),600);log('⚠️ shield overloaded, the dome is down. recharging…','#ef4444');setTimeout(()=>{d.classList.remove('on','crk');const g=hasGen();if(g)g.classList.remove('on')},900)}}
 const roof=b=>{const q=rel(b),w=rel(wd);return{x:(q.x-w.x)/Wd.k+q.w/Wd.k/2,y:(w.y+w.h-q.y)/Wd.k}};
 // a shot at a building: the dome takes it if it is up
 // ---------- anything that flies at the city has HP: the defences shoot it on the way in, the dome stops it, or it lands
 const tgtPt=t=>t.classList.contains('aegis')?wp(t.querySelector('.tip')):t.classList.contains('sent')?wp(t.querySelector('i')||t):t.classList.contains('shg')?wp(t):roof(t);
 function anyTarget(o={}){const bs=[...wd.querySelectorAll('.bld.door-on:not(.house)')].filter(b=>!b._ruin),df=[...wd.querySelectorAll('.aegis'),...gens()],sn=o.orbit&&spc?[...spc.querySelectorAll('.sent')]:[];const all=[...bs,...bs,...df,...sn];return all.length?rnd(all):null}
 function shootAt(g,p){if(g.classList.contains('aegis')){aim(g,p);beam(wp(g.querySelector('.tip')),p,'#38bdf8',300,6);g.querySelector('.tur').animate([{translate:'0 4px'},{translate:'0 0'}],200)}else beam(wp(g.querySelector('i')||g),p,'#a78bfa',360,4);S.pop()}
 // the next defence whose gun has cooled down takes a shot; 8 in 10 connect
 function guard(e,p){const now=performance.now();for(const g of allGuns()){if(!g.isConnected||(g._cd||0)>now)continue;g._cd=now+(g.classList.contains('aegis')?600:850)+Math.random()*250;shootAt(g,p);if(Math.random()<.8){e._hp--;e.animate([{filter:'brightness(3)'},{filter:'none'}],160)}return}}
 const rebase=e=>{const q=wp(e);e.getAnimations().forEach(a=>a.cancel());e.style.transform='';const q2=wp(e),cs=getComputedStyle(e);e.style.left=(parseFloat(cs.left)||0)+q.x-q2.x+'px';e.style.bottom=(parseFloat(cs.bottom)||0)+q.y-q2.y+'px';return q};
 async function threat(e,to,{ms=2000,hp=1,ease='ease-in',spin=0,trail,nodome=false}={}){const from=rebase(e),dx=to.x-from.x,dy=from.y-to.y;e._hp=hp;
  // the player can shoot too: tap or click anything that is falling on the city
  e.classList.add('tap');e.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();if(e._hp<=0)return;e._hp--;e._me=1;e.animate([{filter:'brightness(3)'},{filter:'none'}],160);S.clank()});
  const an=e.animate([{transform:'translate(0,0)'},{transform:`translate(${dx}px,${dy}px) rotate(${spin}deg)`}],{duration:reduce?1:Math.max(1,ms),easing:ease,fill:'forwards'});
  const tr=trail&&!reduce?setInterval(()=>{if(e.isConnected){const q=wp(e);dust(q.x,q.y,1,trail[0],trail[1])}},140):0;let res='hit',p=to;
  while(an.playState==='running'||an.playState==='pending'){await sleep(80);if(!e.isConnected||e._hp<=0){res='shot';break}p=wp(e);if(!nodome&&domeOn()&&p.y<domeY(p.x)&&p.y>34){res='dome';break}guard(e,p)}
  if(e.isConnected&&res!=='hit')p=wp(e);clearInterval(tr);an.cancel();e.remove();if(res==='shot'){pop(p);S.boom();emit('shot',{me:!!e._me})}else if(res==='dome'){shieldHit(p);emit('blocked')}return{res,p}}
 // a plasma bolt or laser pulse: slow enough to be shot down
 async function zap(from,b,c='#ef4444',o={}){if(!b||!b.isConnected)return false;const e=wdEl('pbolt'+(o.big?' big':''),from.x,from.y);e.style.setProperty('--c',c);const r=tgtPt(b),d=Math.hypot(r.x-from.x,r.y-from.y);
  const {res}=await threat(e,r,{ms:o.ms||260+d*1.5,hp:o.hp||1,ease:'linear',nodome:o.nodome||b.classList.contains('sent')});if(res==='shot'&&Math.random()<.35)log('🛡️ a shot was intercepted mid-air','#22d3ee');if(res!=='hit')return false;
  pop(r);if(isDef(b)){if(!hurt(b,o.dmg||1))log(`⚠️ ${LBL[kindOf(b)]} hit · ${b._hp} hp left`,'#ef4444');return false}b.classList.add('fire');S.boom();return true}
 // ---------- orbit: satellites join one by one (no full redraw), capped at 100; old ones deorbit and burn up
 const CAP=100,LANES=[22,40,58,76],ORBV=()=>innerWidth<760?16:28; // ORBV: how many of the satellites are drawn
 const orbCnt=()=>{if(spc)spc.querySelector('.cnt').textContent=`🛰️ ${sats}/${CAP} sadamsats${iss?` · ISS ${iss} module${iss>1?'s':''}`:''}${spPax?` · 👥 ${spPax} in orbit`:''}`};
 function addOrb(x,L){if(!spc)return;sats++;if(spc.querySelectorAll('.orb:not(.hx)').length>=ORBV()){orbCnt();return}const o=document.createElement('i'),T=48+L*9;o.className='orb';o.style.top=LANES[L]+'px';o.style.setProperty('--t',T+'s');o.style.animationDelay=-(((x+40)/(Wd.w+80)+1)%1*T)+'s';spc.appendChild(o);o.animate([{filter:'brightness(4)'},{filter:'none'}],700);orbCnt()}
 function renderOrbit(){if(!spc)return;const have=spc.querySelectorAll('.orb:not(.hx)').length,n=Math.min(sats,CAP,ORBV());if(have!==n){spc.querySelectorAll('.orb:not(.hx)').forEach(o=>o.remove());const sp=Wd.w+70;
   for(let i=0;i<n;i++){const L=i%4,k=Math.floor(i/4),T=48+L*9,o=document.createElement('i');o.className='orb';o.style.top=LANES[L]+'px';o.style.setProperty('--t',T+'s');o.style.animationDelay=-((k/Math.ceil(n/4)*T)+L*T*.27)%T+'s';spc.appendChild(o)}}orbCnt()}
 const setSats=n=>{sats=Math.max(0,Math.min(CAP,n));renderOrbit()};
 const visOrbs=()=>{const w=wd.getBoundingClientRect();return[...spc.querySelectorAll('.orb:not(.hx)')].filter(o=>{const r=o.getBoundingClientRect();return r.left>w.left+20&&r.right<w.right-20})};
 function burnUp(p){const e=wdEl('reent',p.x,p.y);go(e,[{transform:'none',opacity:1},{transform:`translate(${-60-Math.random()*90}px,${p.y-(Wd.h-185)}px) scale(1.6)`,opacity:1,offset:.8},{transform:`translate(-170px,${p.y-(Wd.h-205)}px) scale(.3)`,opacity:0}],2200,'ease-in').then(()=>e.remove())}
 async function trimOrbit(){const over=sats-CAP;if(over<=0||!spc)return;log(`🔥 ${over} old sadamsat${over>1?'s':''} deorbited on purpose to make room · constellation capped at ${CAP}`,'#f59e0b');
  const os=[...spc.querySelectorAll('.orb:not(.hx)')].slice(0,over);for(const o of os){const p=wp(o);o.remove();sats--;burnUp(p);await sleep(reduce?0:260)}orbCnt()}
 // a satellite that fails: re-entry glow, it breaks up, the pieces hit a building
 async function crashSat(p,b){b=b||anyTarget();if(!b)return;const e=wdEl('reent big',p.x,p.y);if(allGuns().length)log('📡 radar: debris on a collision course, defences tracking','#f59e0b');
  const o=await threat(e,tgtPt(b),{ms:3200,hp:2,ease:'cubic-bezier(.5,0,.9,.6)',trail:[.5,'#9ca3af']});
  if(o.res==='shot'){log('🛡️ the falling satellite was shot apart, the pieces burn up','#22d3ee');for(let i=0;i<6;i++)dust(o.p.x,o.p.y,1,.8,'#f97316');return}
  if(o.res==='dome'){log('🛡️ the dome caught the falling satellite','#22d3ee');return}
  pop(o.p);if(isDef(b)){hurt(b,2);log(`💥 the falling satellite hit ${LBL[kindOf(b)]}`,'#ef4444');return}await wreck(b,'a falling satellite')}
 // ---------- the ISS: modules of different shapes
 function ISS(n){const sol=n>=6?2:n>=3?1:0,pan=x=>`<rect x="${x}" y="0" width="22" height="7" fill="#1d4ed8" stroke="#60a5fa" stroke-width=".5"/><rect x="${x}" y="14" width="22" height="7" fill="#1d4ed8" stroke="#60a5fa" stroke-width=".5"/><path d="M${x+5.5} 0v21M${x+11} 0v21M${x+16.5} 0v21" stroke="#60a5fa" stroke-width=".4"/>`;
  let g=`<rect x="${sol?8:46}" y="9" width="${sol?(sol>1?104:60):28}" height="3" fill="#94a3b8"/>`;if(sol>=1)g+=pan(8);if(sol>=2)g+=pan(90);
  g+='<rect x="54" y="12" width="12" height="12" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width=".6"/>';
  if(n>=2)g+='<rect x="66" y="14" width="22" height="9" rx="3" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".6"/><path d="M72 14v9M82 14v9" stroke="#cbd5e1" stroke-width=".6"/>';
  if(n>=4)g+='<rect x="30" y="13" width="24" height="10" rx="3.5" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/><rect x="36" y="3" width="10" height="5" fill="#e5e7eb" stroke="#cbd5e1" stroke-width=".4"/>';
  if(n>=5)g+='<path d="M56 24h8l-1.5 4h-5z" fill="#cbd5e1" stroke="#64748b" stroke-width=".5"/><path d="M57.5 25.5h5" stroke="#7dd3fc" stroke-width="1"/>';
  if(n>=7)g+='<path d="M76 11L84 3L94 7" stroke="#e2e8f0" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="94" cy="7" r="1.6" fill="#f59e0b"/>';
  if(n>=8)g+='<rect x="88" y="15" width="10" height="7" rx="2" fill="#fde68a" stroke="#b45309" stroke-width=".6"/>';
  return `<svg viewBox="0 0 120 30" width="120" height="30" aria-hidden="true">${g}</svg><b>ISS · ${n} module${n>1?'s':''}</b>`}
 function drawISS(x){if(!spc)return;let el=spc.querySelector('.iss');if(!iss){if(el)el.remove();orbCnt();return}if(!el){el=document.createElement('div');el.className='iss';spc.appendChild(el);if(x!=null)el.style.animationDelay=-(((x+40)/(Wd.w+80)+1)%1*150)+'s'}el.innerHTML=ISS(iss);orbCnt()}
 function resetSpace(){if(GB)GB.stop=true;GB=null;invOn=false;spPax=0;sdec=[];ecl=null;if(cmt){cmt.el.remove();cmt=null}sats=0;iss=0;launches=0;padBusy=false;marsAt=0;moonAt=0;spEv=false;for(const k in spHP)delete spHP[k];site.querySelectorAll('.aur').forEach(e=>e.remove());site.querySelectorAll('.mpan').forEach(e=>e.remove());want.sentinel=false;if(spc)spc.querySelectorAll('.orb,.iss,.issm,.ufo,.sent,.spport,.shtl').forEach(e=>e.remove());wd.querySelectorAll('.aegis,.sent,.dome,.bstr,.msn,.shtl').forEach(e=>e.remove());if(spc)space(false);
  if(lotEl){lotEl.remove();lotEl=null;lotOn=false;fit()}shp=0;lostDef.aegis=lostDef.sent=lostDef.shg=0;wd.querySelectorAll('.bld,.stn,.kantin').forEach(b=>{b._ruin=0;b._aeg=0;b.classList.remove('ruin')});mrt.wait=0;mrt.vis=[];mrt.extra=0;mrt.closed=0;mrt.down=false}
 const wp=el=>{const w=wd.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:(r.left+r.width/2-w.left)/Wd.k,y:(w.bottom-r.top-r.height/2)/Wd.k}};
 function beam(a,b,c='#22d3ee',ms=600,wd2=7){const H=Wd.h,sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','beam');sv.setAttribute('width',Wd.w);sv.setAttribute('height',H);sv.style.overflow='visible';
  sv.innerHTML=`<line x1="${a.x}" y1="${H-a.y}" x2="${b.x}" y2="${H-b.y}" stroke="${c}" stroke-width="${wd2}" stroke-opacity=".35" stroke-linecap="round"/><line x1="${a.x}" y1="${H-a.y}" x2="${b.x}" y2="${H-b.y}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  wd.appendChild(sv);sv.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],ms).onfinish=()=>sv.remove()}
 const pop=p=>{const e=wdEl('ac emo',p.x-11,p.y-11,'<span>💥</span>');e.style.fontSize='22px';e.style.zIndex=7;e.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(2.2)',opacity:0}],700).onfinish=()=>e.remove()};
 // ---------- missions: a two-stage rocket. The booster flips and lands back on the pad; the upper stage opens its fairing in orbit.
 let launches=0,issAt=1+(Math.random()*3|0);var want={sentinel:false};
 const plan=()=>want.sentinel||(launches>=1&&spc&&spc.querySelectorAll('.sent').length<CAPS.sent&&Math.random()<.5)?'sentinel':iss>=2&&Math.random()<.18?'crew':sats>12&&Math.random()<.12?'repair':(launches+1>=issAt&&iss<8&&(!iss||(launches>=4&&Math.random()<.45)))?'iss':'sats';
 async function boostBack(p,x){const b=wdEl('bstr eg',p.x-13,p.y-32,BOOSTER),dx=(X(x+11)-(p.x-13))/SC,dy=((p.y-32)-(52+32*(SC-1)))/SC,at=(ms,f)=>setTimeout(()=>b.isConnected&&f(),ms);b.classList.add('burn');at(900,()=>b.classList.remove('burn'));
  at(500,()=>b.classList.add('gfo'));at(2200,()=>{b.classList.add('burn');log('entry burn · the booster slows down before the thick air')});at(2800,()=>b.classList.remove('burn'));
  at(3900,()=>{b.classList.add('burn');log('landing burn · legs out')});at(3700,()=>b.classList.add('lg'));
  await go(b,[{transform:'rotate(-12deg)'},{transform:`translate(${dx*.12}px,${-40/SC}px) rotate(40deg)`,offset:.2},{transform:`translate(${dx*.7}px,${dy*.45}px) rotate(12deg)`,offset:.55},{transform:`translate(${dx}px,${dy-24/SC}px) rotate(0deg)`,offset:.85},{transform:`translate(${dx}px,${dy}px) rotate(0deg)`}],5200,'cubic-bezier(.4,0,.6,1)');
  b.classList.remove('burn');b.classList.add('soot');dust(X(x+24),52,MOB()?4:7,1.2,'#e5e7eb');S.clank();log('🎯 the booster landed back on the pad, sooty and ready to fly again');setTimeout(()=>b.isConnected&&done(b,900),6000)}
 async function deploySats(P,N,fail){let bad=-1;if(fail)bad=N>>1;let lost=null;
  for(let i=0;i<N;i++){const L=(sats+i)%4,ty=Wd.h-LANES[L]-3,tx=P.x+16+i*13,s=wdEl('dsat',P.x,P.y);
   if(i===bad){lost=s;go(s,[{transform:'none'},{transform:`translate(${(tx-P.x)*.6}px,${(P.y-ty)*.3}px)`}],900,'ease-out');await sleep(150);continue}
   go(s,[{transform:'none',opacity:.4},{transform:`translate(${tx-P.x}px,${P.y-ty}px)`,opacity:1}],1100,'ease-out').then(()=>{s.remove();addOrb(tx,L)});await sleep(reduce?0:150)}
  await sleep(reduce?0:1200);log(`🛰️ ${N-(lost?1:0)} sadamsats released one by one into the train · ${sats}/${CAP} in orbit`);return lost}
 var issAge=0,issDone=0;
 // each module has its own shape and its own port on the station (svg units of the 120x30 ISS drawing)
 // world point of an svg spot on the station, plus the station scale in world px per svg unit
 const issPt=(el,ox,oy)=>{const sv=el.querySelector('svg')||el,r=sv.getBoundingClientRect(),w=wd.getBoundingClientRect(),k=r.width/120;return{x:(r.left+ox*k-w.left)/Wd.k,y:(w.bottom-(r.top+oy*k))/Wd.k,u:k/Wd.k}};
 const thr=(e,dx)=>{const q=wp(e);const f=wdEl('puff',q.x+dx,q.y);go(f,[{transform:'none',opacity:.9},{transform:`translate(${dx}px,0) scale(2)`,opacity:0}],450).then(()=>f.remove())};
 const craft=(pi,u)=>craftD(PART[pi],u);
 const CAPU=1.3,CAPH=32*CAPU,capsule=()=>{const c=craftD(CAPSULE,CAPU);c.classList.add('ccap');c._u=CAPU;c._h=CAPH;return c};
 function craftD(d,u){const[,,vw_,vh_]=d.v.split(' ').map(Number);const e=wdEl('dkp','0','0',`<svg viewBox="${d.v}" width="${vw_*u}" height="${vh_*u}" aria-hidden="true" style="display:block;overflow:visible">${d.g}</svg>`);e.style.cssText+=`;position:absolute;z-index:7;width:${vw_*u}px;height:${vh_*u}px;margin:0 0 -${vh_*u/2}px -${vw_*u/2}px;filter:drop-shadow(0 0 3px #e0f2fe)`;return e}
 // fly a part from P to a port: coast, hold and align, slow final approach, soft capture
 // the station orbits; if it is off screen, let it come round faster, then hold it where everyone can see the docking
 async function bringISS(el){const inV=()=>{const r=(el.querySelector('svg')||el).getBoundingClientRect(),w=wd.getBoundingClientRect();return r.width>0&&r.left>w.left+w.width*.18&&r.right<w.left+w.width*.78};el.classList.remove('issdk');
  const an=el.getAnimations()[0];if(an&&!inV()){an.playbackRate=14;for(let k=0;k<300&&!inV();k++)await sleep(50);an.playbackRate=1}el.classList.add('issdk')}
 async function rendezvous(el,pi,P,label,cap){const d=PART[pi];const bp=bringISS(el),u0=((el.querySelector('svg')||el).getBoundingClientRect().width/120||1)/Wd.k;const c=cap?capsule():craft(pi,u0),[s1,s2,s3]=cap?[1,1,1]:[.55,.7,.9];let T;c.style.left=P.x+'px';c.style.bottom=P.y+'px';
  // separation: springs push the payload clear of the upper stage, it drifts out slowly, then its own thrusters take over
  c.style.transform=`rotate(-62deg) scale(${s1})`;log(`🔓 ${label}: payload separation`);await go(c,[{transform:`rotate(-62deg) scale(${s1})`},{transform:`translate(-12px,-10px) rotate(-62deg) scale(${s2})`}],reduce?1:1400,'ease-out');
  await bp;T=issPt(el,d.x,d.y);if(cap){T=issPt(el,60,24);T={x:T.x,y:T.y-CAPH/2,u:T.u}}const hold={x:T.x-70*Math.max(.6,T.u),y:T.y};
  thr(c,-6);log(`🛰️ ${label}: own thrusters on, coasting to the station`);
  await go(c,[{transform:`translate(-12px,-10px) rotate(-62deg) scale(${s2})`},{transform:`translate(${(hold.x-P.x)*.5}px,${(P.y-hold.y)*.5-20}px) rotate(-20deg) scale(${s3})`,offset:.5},{transform:`translate(${hold.x-P.x}px,${P.y-hold.y}px) rotate(0deg) scale(1)`}],reduce?1:3600,'cubic-bezier(.3,.5,.3,1)');
  log(`🎯 ${label}: holding at 70 m, lining up with the ${pi===8?'forward docking port':MODS[pi]+' port'}`);
  for(let k=0;k<5;k++){thr(c,k%2?6:-6);c.animate([{transform:`translate(${hold.x-P.x}px,${P.y-hold.y}px) translateY(${k%2?1.5:-1.5}px)`},{transform:`translate(${hold.x-P.x}px,${P.y-hold.y}px)`}],{duration:300,fill:'forwards'});await sleep(reduce?0:320)}
  const pf=setInterval(()=>thr(c,8),300);
  await go(c,[{transform:`translate(${hold.x-P.x}px,${P.y-hold.y}px)`},{transform:`translate(${T.x-P.x}px,${P.y-T.y}px)`}],reduce?1:3200,'ease-out');clearInterval(pf);
  const fl=wdEl('rip',T.x-20,T.y-20);fl.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(1.4)',opacity:0}],600).onfinish=()=>fl.remove();S.chime();return c}
 async function dockModule(P){const name=MODS[Math.min(iss,7)];let el=spc.querySelector('.iss');
  if(!el){const c=wdEl('wcap',P.x,P.y);await go(c,[{transform:'none'},{transform:`translate(40px,${P.y-(Wd.h-104)}px)`}],1800,'ease-out');const q=wp(c);c.remove();iss=1;drawISS(q.x-60);log('🛰️ the first ISS module, a node, is in orbit. the station starts here');return}
  log(`🏛️ government: the ${name} module separates from the upper stage`);const c=await rendezvous(el,Math.min(iss,7),P,name);
  c.remove();iss=Math.min(8,iss+1);drawISS();el.animate([{filter:'brightness(2.4)'},{filter:'none'}],600);el.classList.remove('issdk');log(`🏛️ soft capture, hard dock: the ${name} is part of the ISS · ${iss} modules`);
  if(iss>=8){issDone=Date.now();log('🏁 ISS complete: 8 of 8 modules. it will age and retire in about 30 minutes','#22c55e')}}
 // crew rotation: a capsule docks at the forward port, the crew swaps, the old crew comes home under parachutes
 async function crewFlight(P){const el=spc.querySelector('.iss');if(!el){const c=capsule();c.style.left=P.x+'px';c.style.bottom=P.y+'px';await go(c,[{transform:'none'},{transform:'translateY(-40px)',opacity:0}],1200);c.remove();log('🧑‍🚀 no station yet: the crew orbits for a day and comes home');return}
  const c=await rendezvous(el,8,P,'crew capsule',true);el.classList.add('issdk');
  const T=issPt(el,60,24),astro=(x,y,dx,dy,ms)=>{const b=wdEl('eg','0','0','🧑‍🚀');b.style.cssText+=`;position:absolute;left:${x}px;bottom:${y}px;font-size:${Math.max(7,9*T.u)}px;z-index:8`;return go(b,[{transform:'none',opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx}px,${dy}px)`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],reduce?1:ms,'ease-in-out').then(()=>b.remove())};
  log('🔗 hard dock. pressure checks… hatch open','#38bdf8');await sleep(reduce?0:1200);
  log('🧑‍🚀 3 astronauts float into the ISS 👋','#38bdf8');for(let k=0;k<3;k++){astro(T.x-4,T.y-10,-10-k*9,-6,1800);await sleep(reduce?0:500)}await sleep(reduce?0:1600);
  log('🧑‍🚀 handover: the new crew takes the station, the old crew boards the capsule');await sleep(reduce?0:1800);
  for(let k=0;k<3;k++){astro(T.x-28+k*9,T.y-4,24-k*9,-6,1800);await sleep(reduce?0:500)}await sleep(reduce?0:1600);
  log('🔒 hatch closed. undocking');const q0=wp(c),base=`translate(${T.x-+c.style.left.replace('px','')}px,0)`;c.getAnimations().forEach(a=>a.commitStyles&&a.commitStyles());c.getAnimations().forEach(a=>a.cancel());
  const L0=parseFloat(c.style.left),B0=parseFloat(c.style.bottom),cur=c.style.transform||'none',to=(x,y,r=0,ex='')=>`translate(${x-L0}px,${B0-y}px) rotate(${r}deg)${ex}`;
  await go(c,[{transform:cur},{transform:to(q0.x-30,q0.y)}],reduce?1:2200,'ease-out');el.classList.remove('issdk');
  log('🔥 deorbit burn');for(let k=0;k<6;k++){thr(c,8);await sleep(reduce?0:250)}
  const L=lotEl?Wd.w*.62:Wd.w*.5,gy=lotEl?-60:30;
  log('☄️ re-entry: the heat shield glows');c.style.filter='drop-shadow(0 0 10px #f97316)';
  await go(c,[{transform:to(q0.x-30,q0.y)},{transform:to(q0.x-30+(L-q0.x)*.35,q0.y-(q0.y-180)*.55,0)},{transform:to(q0.x-30+(L-q0.x)*.7,200,0)}],reduce?1:4200,'ease-in');
  c.style.filter='drop-shadow(0 0 3px #e0f2fe)';log('🪂 drogue, then the main parachutes');const ch=document.createElement('i');ch.className='cch';c.appendChild(ch);
  await go(c,[{transform:to(q0.x-30+(L-q0.x)*.7,200,0)},{transform:to(L-6,gy+30+CAPH/2,0),offset:.7},{transform:to(L,gy+CAPH/2,0)}],reduce?1:6500,'cubic-bezier(.2,.6,.4,1)');
  S.clank();ch.classList.add('dn');for(let k=0;k<4;k++)dust(L,gy+(lotEl?150:0),1,1,'#d6d3d1');
  log('✅ touchdown! recovery team on the way','#22c55e');await sleep(reduce?0:1200);
  for(let k=0;k<3;k++){const p=pedAt(L+k*12);if(lotEl){p.style.bottom='44px';lotEl.appendChild(p)}bubble(p,rnd(['🙌','🧑‍🚀','😄']),1800);move(p,L+90+k*22,70).then(()=>p.remove());await sleep(reduce?0:350)}
  log('🎉 the crew is home, welcome back!');await sleep(2000);c.animate([{opacity:1},{opacity:0}],800).onfinish=()=>c.remove()}
 // satellite servicing: a tug meets a failing sadamsat and fixes it with its arm
 async function repairFlight(P){const o=rnd(visOrbs());if(!o){log('🔧 no satellites to service, the tug parks in orbit');return}const T=wp(o);const c=craft(8,1.6);c.style.left=P.x+'px';c.style.bottom=P.y+'px';
  o.classList.add('bad');log('🔧 servicing tug on its way to a failing sadamsat','#f59e0b');await go(c,[{transform:'rotate(-60deg)'},{transform:`translate(${T.x-16-P.x}px,${P.y-T.y}px)`}],reduce?1:3000,'cubic-bezier(.25,.6,.3,1)');
  for(let k=0;k<6;k++){beam(wp(c),wp(o),'#facc15',300,1.5);sparkAt&&0;await sleep(reduce?0:350)}o.classList.remove('bad','hacked');o.animate([{filter:'brightness(3) hue-rotate(90deg)'},{filter:'none'}],800);
  log('✅ satellite repaired: new battery, fresh software','#22c55e');await go(c,[{transform:`translate(${T.x-16-P.x}px,${P.y-T.y}px)`},{transform:`translate(${T.x-120-P.x}px,${P.y-T.y-30}px)`,opacity:0}],1500);c.remove()}
 async function deploySentinel(P){const used=[...spc.querySelectorAll('.sent')].map(t=>t._slot),slot=[.58,.3,.82].find(v=>!used.includes(v));if(slot==null)return null;
  const t=document.createElement('div');t.className='sent dep';t._slot=slot;t.style.left=slot*100+'%';t.innerHTML=`<i></i><b>SENTINEL${used.length?'-'+(used.length+1):''}</b>`;spc.appendChild(t);
  const sx=Wd.w*slot+17,sy=Wd.h-126;await t.animate([{transform:`translate(${P.x-sx}px,${sy-P.y}px) scale(.4)`},{transform:'none'}],{duration:reduce?1:2400,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.catch(()=>{});
  log('🛰️🛡️ Sentinel in its slot, panels out, weapons free');return t}
 // the pad is cleared before a new rocket: a landed booster is lifted away, never just popped out of view
 async function padClear(){const old=[...wd.querySelectorAll('.bstr,.msn')];if(!old.length)return;if(old.some(e=>e.classList.contains('bstr')))log('🏗 the landed booster is lifted off the pad and taken for refurbishing','#94a3b8');
  await Promise.all(old.map(e=>e.animate([{opacity:1},{opacity:0,translate:'0 -14px'}],{duration:reduce?1:900,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})));old.forEach(e=>e.remove())}
 // a new rocket starts hidden and grows section by section, so it never shows whole before the crane stacks it
 async function stackUp(R,kf,ms,ez){const a=R.animate(kf,{duration:reduce?1:ms,easing:ez,fill:'forwards'});await a.finished.catch(()=>{});if(R.isConnected){R.style.clipPath='';a.cancel()}}
 async function launch(kind,pay){const pad=wd.querySelector('.pad');if(!pad||reduce||!spc||(spBld&&pay!=='spport'))return null;emit('launch',{kind});const x=+pad.dataset.x;pad._x=x;pad._w=48;pad._h=120;
  if(!kind){const r=Math.random();kind=r<.78?'ok':r<.86?'padfire':r<.93?'lost':'fall'}pay=pay||plan();if(pay!=='sats')kind=kind==='fall'?'ok':kind;
  padBusy=true;launches++;const N=10+(Math.random()*11|0);
  log(`🚀 mission ${launches} · ${pay==='spport'?'spaceport '+SPM[spK].n:pay==='sats'?N+' sadamsats':pay==='iss'?'ISS '+MODS[Math.min(iss,7)]+' module':pay==='crew'?'crewed flight, 3 astronauts':pay==='repair'?'satellite servicing tug':'Sentinel defence satellite'} · rollout to the pad`,'#f59e0b');
  await padClear();const R=put('msn eg'+(pay==='crew'?' cr':''),ROCKET2(pay),x+11,52);R.style.clipPath='inset(100% 0 0 0)';if(pay==='crew')capIn(R);
  try{log('🏗 assembly: crane stacks the booster, the upper stage, then the '+(pay==='spport'?SPM[spK].n:pay==='sats'?'satellite fairing':pay==='iss'?'ISS module':'Sentinel'),'#94a3b8');
   const crew=hire(3,4);await Promise.all(crew.map((w,i)=>move(w,X(x)-26+i*16,110)));crew.forEach(w=>w.classList.add('weld'));
   const tw=put('eg',`<svg viewBox="0 0 30 150" width="30" height="150" aria-hidden="true"><path d="M4 150V4h22M4 20h22M4 50h22M4 80h22M4 110h22M4 140h22M26 4v146M4 20l22 30M4 80l22 30" stroke="#f59e0b" stroke-width="2" fill="none"/></svg>`,x-14,52);
   await stackUp(R,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(66% 0 0 0)',offset:.33},{clipPath:'inset(33% 0 0 0)',offset:.66},{clipPath:'inset(0 0 0 0)'}],4200,'steps(12,end)');crew.forEach(w=>{w.classList.remove('weld');move(w,X(x)-120,90).then(()=>w.remove())});log('✅ rocket stacked on the pad');
   log('⛽ propellant load · liquid oxygen goes in, the tanks frost over and vent');R.classList.add('fuel');const vt=setInterval(()=>{if(!R.isConnected){clearInterval(vt);return}dust(X(x)+24,140+Math.random()*30,1,.6,'#f1f5f9')},260);await sleep(reduce?0:2600);clearInterval(vt);
   if(Date.now()-eqT<6e4){log('📳 countdown on hold · the pad is checked after the earthquake','#f59e0b');while(Date.now()-eqT<6e4)await sleep(1000);log('✅ pad checked, no damage · countdown resumes','#22c55e');await sleep(reduce?0:1200)}
   if(badWx()){log('🌧️ weather hold · rain or fog over the pad, the countdown waits','#f59e0b');for(let t=0;t<30&&badWx();t++)await sleep(1000);
    if(badWx()){log('❌ launch scrubbed for weather · the tanks are drained, the rocket rolls back','#f59e0b');tw.remove();done(R);launches--;if(pay==='sentinel')want.sentinel=true;return null}log('🌤️ the weather cleared · countdown resumes','#22c55e');await sleep(reduce?0:1500)}
   if(pay==='crew'){log('🧑‍🚀 the crew walks out in their suits and climbs the tower','#38bdf8');const cr=[0,1,2].map(k=>{const p=pedAt(X(x)-160-k*16);p.style.filter='grayscale(1) brightness(1.6)';return p});await Promise.all(cr.map((p,k)=>move(p,X(x)-16+k*4,120)));await Promise.all(cr.map((p,k)=>sleep(reduce?0:k*300).then(()=>go(p,[{transform:'none'},{transform:'translateY(-80px)',opacity:0}],reduce?1:900,'ease-in')).then(()=>p.remove())));log('🧑‍🚀 crew strapped in, hatch closed')}
   log('🏗 the service tower swings back');tw.animate([{opacity:1},{opacity:0,transform:'translateX(-30px)'}],{duration:1400,fill:'forwards'});setTimeout(()=>tw.remove(),1500);await sleep(1400);
   log('⏱️ T-10 · range is clear, go for launch','#f59e0b');await sleep(reduce?0:1300);
  if(kind==='padfire'){log('⚠️ fuel leak on the pad, launch scrubbed','#ef4444');pad.classList.add('fire');blaze(pad);S.boom();await sleep(1500);
   for(let i=0;i<5;i++){const p=pedAt(X(x)-40-i*14);bubble(p,rnd(['😱','‼','📸']),1500);move(p,-30,170).then(()=>p.remove())}
   await douse(pad);done(R);const crew=hire(3,4);await Promise.all(crew.map((w,i)=>move(w,X(x)-20+i*18,110)));crew.forEach(w=>w.classList.add('weld'));log('crew: repairing the pad and the fuel lines');
   await sleep(reduce?0:2200);crew.forEach(w=>w.classList.remove('weld'));await crewLeave(crew);if(pay==='sentinel')want.sentinel=true;log('pad repaired. next window in a few hours');return null}
  log('🔥 ignition · water deluge on, the clamps hold the rocket for a second');R.classList.add('burn');S.rumble(5);for(let i=0;i<(MOB()?3:6);i++)setTimeout(()=>{dust(X(x)-6,54,2,1.8,'#f8fafc');dust(X(x)+32,54,2,1.8,'#f8fafc')},i*170);await sleep(reduce?0:1100);
  log('🚀 lift-off!');R.classList.remove('fuel');const sm=setInterval(()=>{const p=wp(R.querySelector('.rkb'));dust(p.x,Math.max(52,p.y-34),MOB()?1:3,1.1,'#e5e7eb')},120);
  if(kind==='lost'){await go(R,[{transform:'none'},{transform:tf(0,-60),offset:.3},{transform:tf(-40,-200,-38)}],2600,'ease-in');log('⚠️ the rocket veers off course · range safety sends the destruct command over the sea','#ef4444');await sleep(reduce?0:500);clearInterval(sm);const p=wp(R);R.remove();pop(p);S.boom();
   for(let i=0;i<(MOB()?4:7);i++){const e=wdEl('reent',p.x+(Math.random()-.5)*20,p.y);go(e,[{transform:'none',opacity:1},{transform:`translate(${-p.x-60-Math.random()*120}px,${p.y-20-Math.random()*40}px) scale(.4)`,opacity:.2}],2400+Math.random()*900,'ease-in').then(()=>e.remove())}
   log('💥 flight terminated · the debris falls into the sea, far from the city','#ef4444');if(lotEl&&Math.random()<.12){await sleep(reduce?0:2600);const c=lput('crt eg','',380+Math.random()*300,48);c.style.scale='.6';S.boom();log('⚠️ one small piece lands in the empty front lot field · fenced off, nobody hurt','#f59e0b')}
   if(pay==='sentinel')want.sentinel=true;log('investigation opened. next launch in a few hours');return null}
  setTimeout(()=>R.isConnected&&log('Max-Q · the rocket throttles down through the thickest air'),1900);await go(R,[{transform:'none'},{transform:tf(0,-60),offset:.36},{transform:tf(-6,-150,-4),offset:.7},{transform:tf(-30,-230,-12)}],3600,'ease-in');clearInterval(sm);
  const bp=wp(R.querySelector('.rkb'));R.querySelector('.rkb').style.visibility='hidden';R.classList.remove('burn');R.classList.add('s2');log('MECO · stage separation · the booster flips for home');boostBack(bp,x);
  await go(R,[{transform:tf(-30,-230,-12)},{transform:tf(-130,-(Wd.h-185),-62)}],2600,'ease-out');
  R.classList.add('fo');log(pay==='crew'?'the capsule separates from the upper stage':'fairing separation');await sleep(800);const P=wp(R.querySelector('.pl'));R.querySelector('.pl').style.visibility='hidden';
  const away=()=>{if(!R.isConnected)return;R.classList.remove('s2');go(R,[{opacity:1},{opacity:0,transform:tf(-300,-(Wd.h-175),-85)}],2400).then(()=>R.remove())};if(pay!=='sats')setTimeout(away,reduce?0:1500);
  let lost=null;if(pay==='sats')lost=await deploySats(P,N,kind==='fall');else if(pay==='iss')await dockModule(P);else if(pay==='crew')await crewFlight(P);else if(pay==='repair')await repairFlight(P);else if(pay==='spport')await spInstall(P);else{want.sentinel=false;await deploySentinel(P)}
  if(pay==='sats')away();
  await trimOrbit();
  if(lost){await sleep(800);const p=wp(lost);lost.remove();sdec.push({d:day+2+(Math.random()*2|0),x:p.x});log('⚠️ one satellite failed to raise its orbit · tracking says it will decay and re-enter in a few days','#f59e0b')}
  return pay}finally{padBusy=false;if(R.isConnected&&!R.classList.contains('fo'))R.remove()}}
 async function dockISS(){return launch('ok','iss')}
 // ---------- Aegis: a railgun with a tracking radar dish
 async function buildAegis(){const mn=wd.querySelector('.bld.main'),n=wd.querySelectorAll('.aegis').length;if(n>=CAPS.aegis)return null;const B=[mn,...[...wd.querySelectorAll('.bld.door-on:not(.house):not(.main)')].sort((a,b)=>b._h-a._h)].find(b=>b&&!b._aeg&&!b._ruin);
  if(lotEl&&(!B||Math.random()<.45)){const gx=[60,380,1040].find(v=>![...lotEl.querySelectorAll('.aegis')].some(a=>+a.dataset.x===v));if(gx!=null){const a=lput('aegis eg',`<div class="tur"><i class="tip"></i></div><div class="ab"></div><div class="dsh"></div><b>AEGIS${n?'-'+(n+1):''}</b>`,gx,46);a._B=null;log('crew: building an Aegis railgun on the ground 🔧');await sleep(50);a.style.height='46px';const sp=setInterval(()=>{const q=rel(a);sparkAt(q.x+q.w/2,q.y+q.h*.5,3)},150);await sleep(reduce?0:2200);clearInterval(sp);S.clank();log('🛡️ ground Aegis online');return a}}
  if(!B)return null;B._aeg=1;
  const a=put('aegis eg',`<div class="tur"><i class="tip"></i></div><div class="ab"></div><div class="dsh"></div><b>AEGIS${n?'-'+(n+1):''}</b>`,B._x+B._w/2-17,46+B._h);a._B=B;log('crew: building the Aegis railgun on the roof 🔧');
  await sleep(50);a.style.height='46px';const sp=setInterval(()=>{const q=rel(a);sparkAt(q.x+q.w/2,q.y+q.h*.5,3)},150);await sleep(reduce?0:2200);clearInterval(sp);S.clank();log('🛡️ Aegis railgun online, radar tracking');return a}
 function aim(ag,p){const t=ag.querySelector('.tur'),q=wp(ag);t.style.transform=`rotate(${Math.max(-80,Math.min(80,Math.atan2(p.x-q.x,p.y-q.y)*180/Math.PI))}deg)`}
 async function rail(ag,p){aim(ag,p);await sleep(reduce?0:320);beam(wp(ag.querySelector('.tip')),p,'#38bdf8',380,9);ag.querySelector('.tur').animate([{translate:'0 5px'},{translate:'0 0'}],220);S.pop()}
 async function buildSentinel(){if(!spc)return null;log('ceo: Aegis can’t reach them all. launch Sentinel, our own defence satellite','#f59e0b');want.sentinel=true;if(!wd.querySelector('.pad')||reduce){want.sentinel=false;return deploySentinel({x:Wd.w*.8,y:Wd.h-150})}
  await launch('ok','sentinel');const all=spc.querySelectorAll('.sent');return all[all.length-1]||null}
 async function fire(guns,p){const g=rnd(guns);if(g.classList.contains('aegis'))await rail(g,p);else{beam(wp(g.querySelector('i')),p,'#a78bfa',500);S.pop()}}
 // ---------- 50+ satellites: hackers take some over. They hit the city, then the defences; the SOC cuts them off
 async function hack(){if(!spc||sats<50)return;const os=visOrbs();if(os.length<5)return;
  const n=Math.min(8,Math.max(5,Math.round(sats*.08))),bad=os.sort(()=>Math.random()-.5).slice(0,n);bad.forEach(o=>o.classList.add('hx'));S.siren(3);
  log(`☠️ ${n} sadamsats stopped answering. someone hijacked the uplink`,'#ef4444');await sleep(1800);if(shieldUp())await sleep(900);
  const tg=[...wd.querySelectorAll('.bld.door-on:not(.house):not(.fire)')].sort(()=>Math.random()-.5).slice(0,2);site.querySelectorAll('.bld').forEach(b=>b.classList.add('warm'));
  for(const b of tg){if(await zap(wp(rnd(bad)),b))log(`🔴 orbital laser strike on ${name(b)}`,'#ef4444');;await sleep(800)}
  const soc=crowd(4,600,660);soc.forEach(p=>bubble(p,'💻',5000));log('🧑‍💻 SOC: cutting the ground links, rotating every key');
  await Promise.all(tg.filter(b=>b.classList.contains('fire')).map(b=>douse(b)));
  await reinforce();const ag=rnd([...wd.querySelectorAll('.aegis')])||null,se=rnd([...spc.querySelectorAll('.sent')])||null;
  // the hijacked satellites fire back at the defences
  await Promise.all([ag,se].filter(Boolean).map(async t=>{const o=bad.find(o=>o.isConnected);if(o)await zap(wp(o),t,'#ef4444',{dmg:1})}));
  const gn=allGuns();if(gn.length>1)log(`🛡️ ${gn.length} defences firing`);
  if(gn.length)for(const o of bad){if(!o.isConnected)continue;const p=wp(o),g2=allGuns();if(!g2.length)break;await fire(g2,p);await sleep(120);pop(p);o.remove();sats--;orbCnt();await sleep(260)}
  healAll();site.querySelectorAll('.bld').forEach(b=>b.classList.remove('warm'));await bye(soc);setTimeout(shieldDown,2500);
  log(`✅ keys rotated, hijacked satellites shot down · ${sats} sadamsats under control`)}
 // ---------- aliens: a saucer hits the constellation and the ISS; the ISS becomes the command center
 // a fleet: small saucers harass, then the mothership charges one huge beam that can empty the dome and break a generator
 var issHackFn;function issHack(m){return issHackFn?issHackFn(m):null}
 // armed aliens climb out of a wreck; the army rolls in and they fight it out on the street
 async function fallShip(s,gx,big){const e=wdEl('ufow',s.x,s.y,UFO);if(big)e.style.scale='2.6';const sm=setInterval(()=>{const q=wp(e);dust(q.x,q.y,big?2:1,big?1.6:.8,'#44403c');if(Math.random()<.4)dust(q.x,q.y,1,.6,'#f97316')},110);
  await go(e,[{transform:'none'},{transform:`translate(${gx-s.x}px,${s.y-36}px) rotate(${big?24:-38}deg)`}],reduce?1:big?3200:2200,'ease-in');clearInterval(sm);e.remove();
  const g={x:gx,y:36};pop(g);S.boom();if(big)S.boom();for(let i=0;i<(big?12:6);i++){const f=wdEl('reent',g.x,g.y);go(f,[{transform:'none',opacity:1},{transform:`translate(${(Math.random()-.5)*(big?240:120)}px,${-20-Math.random()*(big?100:50)}px)`,opacity:0}],1100).then(()=>f.remove())}
  wd.animate([{translate:'0 0'},{translate:'8px -4px'},{translate:'-8px 4px'},{translate:'0 0'}],{duration:260,iterations:big?4:2});
  const hb=[...wd.querySelectorAll('.bld.door-on:not(.house)')].find(b=>!b._ruin&&Math.abs(roof(b).x-gx)<(big?70:30));if(hb){if(big&&!hb.classList.contains('main'))collapse(hb,'the falling mothership');else{hb.classList.add('fire');blaze(hb)}}
  const w=wdEl('ufowr',gx-(big?42:20),28,WRK(big));w.style.cssText+=';position:absolute;z-index:5';return w}
 // ---------- ground battle: aliens leave each wreck at once, security answers in seconds, the army follows from HQ
 // CITY_DEATHS=false: nobody dies in the city, people are hurt and the ambulance takes them to hospital
 const CITY_DEATHS=false;var GB=null,invOn=false;
 const civs=()=>[...wd.querySelectorAll('.ped:not(.alien):not(.sold):not(.dead):not(.sec)')];
 function gbFlee(x){for(const p of civs().filter(p=>Math.abs(p._x-x)<460).slice(0,16)){bubble(p,rnd(['😱','🏃','‼']),1400);move(p,p._x<x?-40:Wd.w+40,170).then(()=>p.remove())}}
 function gbAdd(p){const st=GB||gbStart();st.pts.push(p);gbFlee(p.x);const capA=MOB()?5:8,n=Math.max(1,Math.min(p.n,capA-st.al.length));if(n<=0||st.al.length>=capA)return st;
  S.clank();log(`👽 the hatch of the wreck hisses open · ${n} armed alien${n>1?'s climb':' climbs'} out`,'#ef4444');
  for(let k=0;k<n;k++){const a=actor('ped alien',ALIEN,Math.max(10,Math.min(Wd.w-20,p.x+(k-n/2)*12)),30);a._hp=3;a.style.opacity=0;sleep(reduce?0:k*220).then(()=>{a.style.opacity=''});st.al.push(a)}return st}
 function gbStart(){const st={al:[],pts:[],sec:[],so:[],tanks:[],bar:[],inj:[],hurtC:0,hurtS:0,dead:0,lost:0,hold:invOn,stop:false,burnt:new Set()};GB=st;S.siren(4);
  st.done=gbRun(st).catch(()=>{}).finally(()=>{if(GB===st)GB=null});return st}
 async function gbRun(st){
  const alive=()=>st.al.filter(a=>a.isConnected&&a._hp>0&&!a._sur),ours=()=>[...st.sec,...st.so].filter(s=>s.isConnected&&!s.classList.contains('dead')),tks=()=>st.tanks.filter(t=>t.isConnected&&t._hp>0);
  // a person who is hit: hurt and waiting for the ambulance, or (only with CITY_DEATHS) killed
  const down=(p,civ)=>{if(!p||!p.isConnected||p.classList.contains('dead'))return;if(civ&&Math.random()<.45){bubble(p,'😱',1200);move(p,Math.random()<.5?-40:Wd.w+40,190).then(()=>p.remove());return}
   const kd=CITY_DEATHS&&Math.random()<.3&&(!civ||st.dead<(MOB()?4:6));p.classList.add('dead');p.getAnimations().forEach(a=>a.cancel());p.style.transform=`translateX(${p._x}px)`;bubble(p,kd?'💀':'🤕',1600);
   go(p,[{rotate:'0deg'},{rotate:'-90deg',translate:'0 6px'}],400,'ease-in');if(civ)kd?st.dead++:st.hurtC++;else kd?st.lost++:st.hurtS++;
   if(kd)sleep(reduce?0:6000).then(()=>go(p,[{opacity:1},{opacity:0}],800)).then(()=>p.remove());else st.inj.push(p)};
  const hitA=(a,n)=>{if(!a.isConnected||a._dn||a._sur)return;a._hp-=n;a.animate([{filter:'brightness(3)'},{filter:'none'}],150);if(a._hp<=0){a._dn=1;pop(wp(a));go(a,[{opacity:1},{opacity:0,transform:`translateX(${a._x}px) translateY(8px) rotate(-90deg)`}],600).then(()=>a.remove())}};
  const blast=(p,r,n)=>{pop(p);S.boom();dust(p.x,p.y,4,1,'#57534e');for(const a of alive())if(Math.abs(a._x+7-p.x)<r)hitA(a,n)};
  const near=(arr,x,r=300)=>arr.filter(e=>Math.abs(e._x-x)<r);
  const ashoot=a=>{const r=Math.random(),os=near(ours(),a._x,280),cs=near(civs(),a._x,240);
   if(r<.4&&os.length){const s=rnd(os);beam(wp(a),wp(s),'#a855f7',200,2);if(Math.random()<.28){down(s,false);if(st.hurtS===1)log('🚑 a responder is hit and pulled back behind the barricade','#f59e0b')}}
   else if(r<.55&&cs.length){const p=rnd(cs);beam(wp(a),wp(p),'#a855f7',220,2);down(p,true)}
   else if(r<.7&&tks().length){const t=rnd(tks());beam(wp(a),wp(t),'#a855f7',220,3);t._hp--;t.animate([{filter:'brightness(2)'},{filter:'none'}],200);if(t._hp<=0){pop(wp(t));S.boom();t.style.filter='grayscale(1) brightness(.5)';t._sm=setInterval(()=>{const q=wp(t);dust(q.x,q.y+10,1,1,'#292524')},200);log('💥 a tank is knocked out, the crew climbs out','#ef4444')}}
   else if(r<.85){const b=anyTarget();if(b)zap(wp(a),b,'#a855f7',{nodome:true,ms:600}).then(h=>{if(h&&!st.burnt.has(b)){st.burnt.add(b);log(`👽 aliens set ${name(b)} on fire`,'#ef4444')}})}
   else{const t=rnd([...wd.querySelectorAll('.aegis'),...gens()]);if(t)zap(wp(a),t,'#a855f7',{nodome:true,ms:600})}};
  const cen=()=>{const A=alive();return A.length?A.reduce((s,a)=>s+a._x,0)/A.length:(st.pts[0]?st.pts[0].x:Wd.w/2)};
  // 1) within a second or two: police and building security already in the street
  await sleep(reduce?0:1400);if(st.stop)return;
  {const fx0=cen(),s=fx0<Wd.w/2?1:-1,px=Math.max(20,Math.min(Wd.w-110,fx0+s*190)),pc=actor('car',CAR,s>0?Wd.w+20:-110,16);pc.style.setProperty('--c','#1e3a8a');bubble(pc,'🚓',3000);S.siren(3);st.pc=pc;
   log('👮 police and building security are first on the scene · barricades up, people sent away from the wreck','#38bdf8');move(pc,px,260);
   const bs=doors(),n=MOB()?2:3;for(let k=0;k<n;k++){const b=bs.length?bs.reduce((m,b)=>Math.abs(doorX(b)-fx0)<Math.abs(doorX(m)-fx0)?b:m):null,p=pedAt(b?doorX(b):(s>0?Wd.w+10:-30),' sec');p.style.setProperty('--c','#1e3a8a');p.style.setProperty('--p','#0f172a');bubble(p,'👮',2000);st.sec.push(p);move(p,fx0+s*(120+k*18),120)}
   for(const d of [130,-130]){const bx=fx0+s*d;if(bx<10||bx>Wd.w-40)continue;const br=actor('barr',BARR,bx,30);br.style.opacity=0;go(br,[{opacity:0},{opacity:1}],400);st.bar.push(br)}}
  const toHQ=()=>{const m=wd.querySelector('.bld.main');return m?doorX(m):null};let t=0,army=false;const cap=MOB()?70:90;
  while(!st.stop){const A=alive();if(!A.length&&!st.hold)break;if(t>=cap&&A.length){A.forEach(a=>a._sur=1);break}
   // 2) the army arrives from HQ: soldiers out of the HQ door, tanks down the road from that side, then two jets
   if(!army&&t>=7&&A.length){army=true;const fx=cen(),hx=toHQ(),dir=hx!=null?(hx>fx?1:-1):(fx>Wd.w/2?-1:1),ent=dir>0?Wd.w+70:-170,at=d=>Math.max(15,Math.min(Wd.w-110,fx+dir*d));st.dir=dir;st.ent=ent;
    st.t0=t;log(`🪖 the army rolls out of ${hx!=null?'HQ':'the base'}: infantry, ${MOB()?'a tank':'two tanks'} and two fighter jets`,'#22c55e');S.siren(3);
    for(let i=0;i<(MOB()?1:2);i++){const tk=actor('tank',TANK,ent+dir*i*110,24);tk._hp=6;st.tanks.push(tk);move(tk,at(250+i*100),110)}
    for(let k=0;k<(MOB()?4:6);k++){const p=pedAt(hx!=null?hx:ent+dir*(40+k*18),' sold');p.style.filter='sepia(1) hue-rotate(40deg) saturate(2.5) brightness(.75)';p.style.opacity=0;sleep(reduce?0:k*200).then(()=>{p.style.opacity=''});st.so.push(p);move(p,at(170+k*16),140)}}
   const ar=army?t-st.t0:-1;
   if(army&&(ar===4||ar===10))fighter(st,alive,blast);
   if(army&&ar>=3&&t%2===0)tks().forEach((tk,i)=>setTimeout(()=>tankFire(st,tk,alive,blast),i*300));
   // responders fire at the nearest alien
   for(const s of ours()){const a=near(A,s._x,320).sort((p,q)=>Math.abs(p._x-s._x)-Math.abs(q._x-s._x))[0];if(!a||Math.random()<.4)continue;beam(wp(s),wp(a),'#fde047',140,1.5);if(Math.random()<.45)hitA(a,1)}
   // Aegis railguns take ground shots too
   if(t%3===1)for(const g of [...wd.querySelectorAll('.aegis')]){const a=rnd(alive());if(!a)break;rail(g,wp(a)).then(()=>{if(Math.random()<.7)hitA(a,2)})}
   // aliens move and shoot
   for(const a of alive()){if(Math.random()<.35)move(a,Math.max(20,Math.min(Wd.w-20,a._x+(Math.random()-.5)*(army?80:200))),45);if(Math.random()<.55)ashoot(a)}
   // outnumbered aliens give up
   const L=alive();if(army&&L.length&&L.length<=2&&ours().length>=L.length*3&&Math.random()<.2){L.forEach(a=>a._sur=1);break}
   t++;await sleep(reduce?0:700)}
  const sur=st.al.filter(a=>a.isConnected&&a._sur);
  if(sur.length){sur.forEach(a=>{a.getAnimations().forEach(x=>x.cancel());a.style.transform=`translateX(${a._x}px)`;bubble(a,'🏳️',2400)});log(sur.length>1?`👽 the last ${sur.length} aliens drop their weapons and surrender`:'👽 the last alien drops its weapon and surrenders','#a855f7');await sleep(reduce?0:1200);
   const vx=sur.reduce((s,a)=>s+a._x,0)/sur.length,s=vx<Wd.w/2?-1:1,v=actor('van',VAN,s>0?Wd.w+20:-120,14);if(s>0)v.classList.add('fl');S.siren(3);await move(v,Math.max(10,Math.min(Wd.w-110,vx-40)),220);log('🚓 police load them into the prison van');
   await Promise.all(sur.map(a=>move(a,v._x+20,50).then(()=>go(a,[{opacity:1},{opacity:0}],300)).then(()=>a.remove())));await sleep(reduce?0:600);v.classList.toggle('fl');move(v,s>0?Wd.w+30:-130,220).then(()=>v.remove())}
  const tot=st.hurtC+st.hurtS;
  log(CITY_DEATHS&&st.dead+st.lost?`✅ the city is safe · ${st.dead} civilian${st.dead===1?'':'s'} and ${st.lost} soldier${st.lost===1?'':'s'} lost, ${tot} hurt`:`✅ the city is safe · ${tot?tot+' hurt, none critical':'no one was hurt'}`,tot+st.dead+st.lost?'#f59e0b':'#22c55e');
  // the ambulance picks up everyone who is hurt
  const inj=st.inj.filter(p=>p.isConnected).sort((a,b)=>a._x-b._x);if(inj.length){const am=actor('car',CAR,-120,14);am.style.setProperty('--c','#f8fafc');bubble(am,'🚑',4000);S.siren(4);log(`🚑 paramedics arrive for ${inj.length} injured`,'#f8fafc');
   for(const p of inj){await move(am,Math.max(-40,p._x-50),200);await sleep(reduce?0:500);bubble(p,'🩹',900);await go(p,[{opacity:1},{opacity:0}],400);p.remove()}log('🏥 everyone hurt is on the way to hospital and will be fine','#22c55e');move(am,Wd.w+30,220).then(()=>am.remove())}
  // recovery: the crane loads the wrecks, responders pull out
  const mc=actor('mcr',MCR,Wd.w+20,8);for(const p of st.pts){if(!p.w||!p.w.isConnected)continue;await move(mc,Math.min(Wd.w-130,p.x+30),160);mc.classList.remove('fl');mc.classList.add('up');log('🏗️ a crane lifts the alien wreck onto a truck');await sleep(reduce?0:1500);done(p.w,900);mc.classList.remove('up');await sleep(reduce?0:600)}
  move(mc,Wd.w+30,160).then(()=>mc.remove());st.bar.forEach(b=>done(b,500));st.tanks.forEach(tk=>{clearInterval(tk._sm);move(tk,st.ent??-170,110).then(()=>tk.remove())});
  [...st.so,...st.sec].forEach(p=>p.isConnected&&!p.classList.contains('dead')&&walkOff(p));if(st.pc&&st.pc.isConnected)move(st.pc,Wd.w+30,200).then(()=>st.pc.remove());await sleep(reduce?0:2500)}
 function tankFire(st,t,alive,blast){const a=rnd(alive());if(!a||!t.isConnected||t._hp<=0)return;const dir=st.dir||1,q=wp(t),m={x:q.x-dir*46,y:q.y+8},to={x:a._x+7,y:42},sh=wdEl('shl',m.x,m.y);t.animate([{translate:`${dir*4}px 0`},{translate:'0 0'}],250);dust(m.x,m.y,2,.8,'#d6d3d1');S.boom();
  go(sh,[{transform:'none'},{transform:`translate(${to.x-m.x}px,${m.y-to.y}px)`}],reduce?1:350,'linear').then(()=>{sh.remove();blast(to,40,2)})}
 async function fighter(st,alive,blast){const a=rnd(alive());if(!a)return;const dir=st.dir||1,y=Math.min(Wd.h-60,Wd.h*.55+Math.random()*26),sp=560,tx=a._x,s0=dir<0?-140:Wd.w+60,j=actor('jet',JET,s0,y);S.rumble&&S.rumble(2);
  move(j,dir<0?Wd.w+160:-160,sp).then(()=>j.remove());const fx0=tx-dir*170;await sleep(reduce?0:Math.abs(fx0-s0)/sp*1000);if(!j.isConnected)return;
  for(let i=0;i<2;i++){const m=wdEl('msl',fx0+dir*i*10,y+8),to={x:tx+(i-.5)*30,y:40};go(m,[{transform:'none'},{transform:`translate(${to.x-fx0}px,${y+8-to.y}px)`}],reduce?1:500,'ease-in').then(()=>{m.remove();blast(to,50,3)})}log('✈️ a jet fires two missiles on its strafing run','#22c55e')}
 async function groundBattle(pts){if(!pts||!pts.length){const x=Wd.w*(.3+Math.random()*.4);log('👽 a saucer is shot down over the city!','#ef4444');const w=await fallShip({x:x+180,y:Wd.h-40},x,false);pts=[{x,n:MOB()?3:5,w}]}
  let st=null;for(const p of pts)st=gbAdd(p);if(st)await st.done}
 async function invasion(){if(!spc)return;invOn=true;lastHit={k:'an alien beam',t:Date.now()+12e4};try{await invasion2()}finally{invOn=false;if(GB)GB.hold=false}}
 async function invasion2(){S.siren(4);log('👽 ALERT: an alien fleet is entering orbit','#a855f7');shieldUp();reinforce();
  const n=MOB()?3:5,fleet=[],falls=[];let M=null,on=true;for(let i=0;i<n;i++){const u=document.createElement('div');u.className='ufo';u.innerHTML=UFO;spc.appendChild(u);u._x=Wd.w*(.15+i*.7/n);u._hp=3;fleet.push(u);go(u,[{transform:`translate(${Wd.w+60+i*40}px,${-20}px)`},{transform:`translate(${u._x}px,${30+(i%2)*26}px)`}],2400+i*250,'cubic-bezier(.2,.7,.3,1)')}
  const crash=u=>{u._down=1;const s=wp(u),big=u===M;u.getAnimations().forEach(a=>a.cancel());u.remove();log(big?'💥 the mothership is hit hard and falling!':'💥 a saucer is hit and going down!','#ef4444');const gx=Math.max(60,Math.min(Wd.w-60,s.x+(Math.random()-.5)*200));return fallShip(s,gx,big).then(w=>{const p={x:gx,n:big?(MOB()?4:6):(MOB()?1:2)+(Math.random()<.5?1:0),w};gbAdd(p);return p})};
  await sleep(2900);
  // every defence fires at whatever is up there, the whole time
  const gl=(async()=>{while(on){const us=[...fleet,M].filter(u=>u&&u.isConnected&&!u._down);const u=rnd(us);if(u){guard(u,wp(u));spShoot(u);if(u._hp<=0)falls.push(crash(u))}await sleep(140)}})();
  for(let r=0;r<3;r++){for(const u of fleet){if(!u.isConnected||u._down)continue;const rr=Math.random();if(rr<.3&&visOrbs().length){const o=rnd(visOrbs()),p=wp(o);beam(wp(u),p,'#a3e635',400,3);pop(p);o.remove();sats--;orbCnt()}else if(rr<.5&&spStrike(wp(u))){}else if(rr<.58&&issHit(wp(u))){}else{const t=anyTarget({orbit:true});if(t)zap(wp(u),t,'#a3e635')}await sleep(reduce?0:250)}await sleep(reduce?0:1100)}
  M=document.createElement('div');M.className='ufo mom';M.innerHTML=UFO;M._hp=16;spc.appendChild(M);const mx=Wd.w*.45;log('👽 the MOTHERSHIP arrives','#ef4444');S.siren(3);
  await go(M,[{transform:`translate(${Wd.w*.45}px,-140px) scale(3)`},{transform:`translate(${mx}px,40px) scale(3)`}],reduce?1:3000,'ease-out');
  if(!M._down){log('⚡ the mothership is charging a massive shot…','#ef4444');const glow=M.animate([{filter:'drop-shadow(0 0 2px #a3e635)'},{filter:'drop-shadow(0 0 26px #a3e635) brightness(1.8)'}],{duration:reduce?1:3500,fill:'forwards'});await sleep(reduce?0:3600);glow.cancel();
   if(!M._down&&M.isConnected){const b=anyTarget()||victim(),P=wp(M);if(b){const e=wdEl('pbolt big',P.x,P.y);e.style.setProperty('--c','#bef264');S.boom();log('⚡ it fires the charge shot!','#ef4444');
    const o=await threat(e,tgtPt(b),{ms:1900,hp:4,ease:'ease-in'});
    if(o.res==='shot')log('🛡️ the defences broke up the charge shot in mid-air!','#22c55e');
    else if(o.res==='dome'){while(shp>0)shieldHit(o.p);log('💥 the charge shot emptied the shield and blew the dome!','#ef4444');const g=rnd(gens());if(g){await sleep(700);hurt(g,3)}}
    else{pop(o.p);wd.animate([{translate:'0 0'},{translate:'6px -3px'},{translate:'-6px 3px'},{translate:'0 0'}],{duration:300,iterations:3});if(isDef(b))hurt(b,6);else{await wreck(b,'the mothership charge shot');if(!b.classList.contains('main'))await collapse(b,'the mothership charge shot')}}}}}
  for(let k=0;k<24&&M.isConnected&&!M._down;k++){if(k%4===0){if(!(Math.random()<.3&&spStrike(wp(M),'#bef264',2))){const t=anyTarget({orbit:true});if(t)zap(wp(M),t,'#bef264',{hp:2})}}await sleep(reduce?0:300)}
  on=false;await gl;const pts=await Promise.all(falls);
  for(const u of [M,...fleet])if(u&&u.isConnected&&!u._down)go(u,[{opacity:1},{opacity:0,transform:'translate(-200px,-120px)'}],1800,'ease-in').then(()=>u.remove());
  if(!pts.length)log('👽 the fleet withdraws','#a855f7');await sleep(1500);
  invOn=false;if(GB){GB.hold=false;if(pts.length>1)log(`🔥 ${pts.length} alien ships came down in the city · the ground fight goes on`,'#ef4444');await GB.done}
  healAll();setTimeout(shieldDown,3000)}
 async function alien(){if(!spc)return;lastHit={k:'an alien beam',t:Date.now()+6e4};const u=document.createElement('div');u.className='ufo';u.innerHTML=UFO;spc.appendChild(u);const hx=Wd.w*.42;S.siren(3);
  log('👽 an unknown object is entering orbit','#a855f7');await go(u,[{transform:`translate(${Wd.w+40}px,10px)`},{transform:`translate(${hx}px,44px)`}],3200,'cubic-bezier(.2,.7,.3,1)');
  const mc=lotEl&&lotEl.querySelector('.mcc');if(mc)mc.classList.add('alert');
  let abd=null;const zapG=(p)=>beam(wp(u),p,'#a3e635',600,8);
  for(const o of visOrbs().sort(()=>Math.random()-.5).slice(0,MOB()?4:6)){const p=wp(o);zapG(p);await sleep(260);pop(p);o.remove();sats--;orbCnt();await sleep(300)}
  log('👽 it is shooting our satellites down','#ef4444');const el=spc.querySelector('.iss');
  if(el&&iss>1){const p=wp(el);zapG(p);await sleep(300);pop(p);const m=wdEl('wcap',p.x,p.y);go(m,[{transform:'none'},{transform:'translate(70px,30px) rotate(200deg)',opacity:0}],2600).then(()=>m.remove());iss--;drawISS();log('💥 a module was torn off the ISS','#ef4444');await sleep(900)}
  const el2=spc.querySelector('.iss');if(el2){el2.classList.add('cmd');log('🛰️ the ISS takes command: coordinating every defence from orbit','#fde047');await sleep(1200)}
  if(!domeOn()&&Math.random()<.6){const ped=rnd([...wd.querySelectorAll('.ped')].filter(p=>p.isConnected&&!p.classList.contains('sold')));if(ped){const q=wp(ped);log('👽 it dives into the street, tractor beam on, '+rnd(['collecting human samples','studying how we commute','it wants to learn about bakso','looking for the person who runs this server']),'#a855f7');
   await go(u,[{transform:`translate(${hx}px,44px)`},{transform:`translate(${q.x-30}px,${Math.max(20,Wd.h-q.y-170)}px)`}],1800,'ease-in-out');const bu=wdEl('beamup',q.x-22,q.y-10);bu.style.height='150px';bu.animate([{opacity:0},{opacity:1}],400);
   bubble(ped,'😱',1600);await go(ped,[{transform:'none'},{transform:'translateY(-120px) scale(.5)',opacity:0}],1800,'ease-in');ped.remove();abd={x:q.x};bu.remove();log('👽 a citizen was abducted!','#ef4444');
   await go(u,[{transform:`translate(${q.x-30}px,${Math.max(20,Wd.h-q.y-170)}px)`},{transform:`translate(${hx}px,44px)`}],1500,'ease-in-out')}}
  shieldUp();await reinforce();
  const tg=victim();if(tg){if(await zap(wp(u),tg,'#a3e635'))log('👽 it fired on '+name(tg),'#ef4444');;await sleep(700)}
  u._hp=MOB()?7:9;let told=0;while(u._hp>0&&(allGuns().length||visOrbs().length||spGun())){const p=wp(u);const os=visOrbs().slice(0,3);os.forEach(o=>beam(wp(o),p,'#38bdf8',350,2));if(os.length&&!told++)log('🛰️ the sadamsats open fire on the object','#38bdf8');if(allGuns().length)await fire(allGuns(),p);else await sleep(500);spShoot(u,true);u.classList.remove('hit');void u.offsetWidth;u.classList.add('hit');if(Math.random()<.85)u._hp--;await sleep(450);
   if(u._hp>0&&u._hp<=3&&Math.random()<.3)break;
   if(u._hp>0&&u._hp%3===0){if(!(Math.random()<.35&&spStrike(wp(u)))){const t=anyTarget({orbit:true});if(t)zap(wp(u),t,'#a3e635',{dmg:2})}log('👽 it fights back')}}
  const end=()=>{if(tg&&tg.classList.contains('fire'))douse(tg);if(el2)setTimeout(()=>el2.classList.remove('cmd'),3000);if(mc)mc.classList.remove('alert');setTimeout(shieldDown,2500);healAll()};
  if(u._hp<=0){log('💥 the object is hit hard and falls out of the sky!','#ef4444');const s0=wp(u);u.getAnimations().forEach(a=>a.cancel());u.remove();const gx=Math.max(60,Math.min(Wd.w-60,s0.x+(Math.random()-.5)*160)),w=await fallShip(s0,gx,false);let r=null;
   if(abd){r=pedAt(gx+24);bubble(r,'🙌',2400);log('🙌 the abducted citizen crawls out of the wreck, shaken but unhurt','#22c55e');await sleep(reduce?0:1800)}
   end();await groundBattle([{x:gx,n:MOB()?1:2,w}]);if(r&&r.isConnected)walkOff(r)}
  else{log('👽 the object is damaged and retreats','#a855f7');const p=wp(u);for(let i=0;i<4;i++)dust(p.x,p.y,1,.8,'#475569');
   if(abd){const r=pedAt(abd.x);r.style.opacity=0;go(r,[{opacity:0},{opacity:1}],700);bubble(r,'😵',2200);log('👽 it beams the abducted citizen back down before it runs','#a855f7');walkOff(r)}
   await go(u,[{transform:`translate(${hx}px,44px)`},{transform:`translate(-120px,-40px) rotate(-20deg)`}],1800,'ease-in');u.remove();end()}
  log(`✅ ISS command: all stations, stand down · ${sats} sadamsats left, the next launches refill the orbit`)}
 // ---------- new city events
 EVENTS.push(
  ['weekend festival',(h,d)=>life>=8&&(d===4||d===5||d===6)&&h>=18&&h<23,async()=>{const L=lotEl;log('🎪 weekend festival on '+(L?'the plaza':'the street'),'#f59e0b');let f=L&&L.querySelector('.fstg');if(L&&!f){await lotFestGround();f=L.querySelector('.fstg')}
   const host=L||null,yb=L?44:30,band=[],cx=L?830:600;if(f)f.classList.add('live');
   for(let i=0;i<3;i++){const p=pedAt(X(cx+20+i*40));p.style.bottom=(L?78:30)+'px';if(host)host.appendChild(p);band.push(p);bubble(p,['🎸','🎤','🥁'][i],20000)}
   const t1=foodTruck(L?X(120):-130,L?44:16,host),t2=foodTruck(L?X(240):Wd.w+20,L?44:16,host);t1.classList.add('open');t2.classList.add('open','fl');if(!L){await Promise.all([move(t1,X(380),120),move(t2,X(860),120)])}
   const g=[];for(let i=0;i<(MOB()?9:16);i++){const p=pedAt(i%2?-30:Wd.w+10);if(host){p.style.bottom=yb+'px';host.appendChild(p)}g.push(p);move(p,X((L?700:520)+Math.random()*(L?120:260)),60)}
   for(let k=0;k<6;k++){await sleep(2400);g.forEach(p=>p.isConnected&&Math.random()<.4&&p.classList.add('jump'));bubble(rnd(g),rnd(['🎶','🙌','🍢','🧋','🎉']),1600);await sleep(600);g.forEach(p=>p.classList.remove('jump'))}
   fireworks();await sleep(1500);fireworks();await sleep(2000);g.concat(band).forEach(p=>p.isConnected&&walkOff(p));if(f)f.classList.remove('live');
   await Promise.all([t1,t2].map(t=>move(t,t.classList.contains('fl')?-140:Wd.w+20,120).then(()=>t.remove())));log('festival: see you next weekend')}],
  ['rail damage',h=>life>=4,async()=>{const stn=wd.querySelector('.stn'),trk=wd.querySelector('.trk');for(let i=0;i<40&&mrt.running;i++)await sleep(500);if(!stn||!trk||mrt.running)return;mrt.running=true;let seg=null,scf=null,mc=null,crew=[];
   try{const y=+stn.dataset.y,ty=parseFloat(trk.style.bottom)||y-9,sx=X(+stn.dataset.x),gw=MOB()?70:90,gx=Math.max(MOB()?30:50,sx-gw-70),cause=Date.now()-lastHit.t<9e4?lastHit.k:rnd(['a cracked pier','a failed bearing']),A=gx/Wd.w*100,B=(gx+gw)/Wd.w*100,shake=n=>wd.animate([{translate:'0 0'},{translate:'6px -3px'},{translate:'-6px 3px'},{translate:'0 0'}],{duration:280,iterations:n});
    // 1. the warning: cracks, sparks, grit falling
    const gap=wdEl('rgap',gx+gw/2-28,ty-6,'<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true" style="overflow:visible"><path d="M8 10l10 6-6 5 7 6M48 10l-9 6 6 5-8 7" stroke="#111827" stroke-width="2.5" fill="none"/><circle cx="28" cy="14" r="5" fill="#fb923c" opacity=".7"><animate attributeName="opacity" values=".2;.9;.2" dur=".5s" repeatCount="indefinite"/></circle><text x="28" y="-4" text-anchor="middle" font-size="12">⚠️</text></svg>');gap.style.cssText+=';position:absolute;z-index:9;pointer-events:none';
    log(`⚠️ ${cause}: cracks are spreading through the MRT viaduct`,'#f59e0b');for(let k=0;k<6;k++){const q=rel(gap);sparkAt(q.x+28,q.y+16,3);dust(gx+gw/2,ty,1,.6,'#a8a29e');await sleep(reduce?0:350)}
    // 2. the span gives way
    trk.style.clipPath=`polygon(0 -60px,${A}% -60px,${A}% 4000px,${B}% 4000px,${B}% -60px,100% -60px,100% 4000px,0 4000px)`;gap.remove();S.boom();shake(3);
    seg=wdEl('tseg',gx,ty);seg.style.width=gw+'px';const pier=wdEl('tseg pr',gx+gw/2-5,30);pier.style.cssText+=`;width:10px;height:${Math.max(10,ty-30)}px`;
    go(pier,[{transform:'none'},{transform:`translate(${gw*.3}px,${(ty-30)*.3}px) rotate(70deg)`}],reduce?1:1300,'ease-in');await go(seg,[{transform:'none'},{transform:`translate(10px,${ty-44}px) rotate(18deg)`}],reduce?1:1100,'cubic-bezier(.5,0,1,.5)');
    S.boom();for(let i=0;i<8;i++)dust(gx+Math.random()*gw,36,1,1.4,'#78716c');log(`💥 a span of the MRT viaduct collapsed!`,'#ef4444');
    // 3. a train is already on its way
    let cars=[];if(Math.random()<.6&&!mrt.closed){const cw=92;cars=[0,1,2].map(i=>actor('train',TRAINC(1),-cw*(i+1)-20,y,`width:${cw}px`));log('🚇 a train is already on its way and cannot stop in time…','#ef4444');S.siren(2);
     const stop=gx-cw+26;await Promise.all(cars.map((c,i)=>move(c,stop-i*(cw+2),380)));S.boom();
     go(cars[0],[{transform:`translateX(${stop}px)`},{transform:`translateX(${stop+40}px) translateY(${ty-40}px) rotate(68deg)`}],reduce?1:1300,'cubic-bezier(.5,0,1,.6)');await sleep(reduce?0:350);
     go(cars[1],[{transform:`translateX(${stop-cw-2}px)`},{transform:`translateX(${stop-cw+38}px) translateY(${(ty-30)*.55}px) rotate(38deg)`}],reduce?1:1200,'ease-in');go(cars[2],[{transform:`translateX(${stop-2*cw-4}px)`},{transform:`translateX(${stop-2*cw+14}px) rotate(7deg)`}],reduce?1:900,'ease-out');
     await sleep(reduce?0:1300);S.boom();shake(4);for(let i=0;i<10;i++)dust(gx+gw/2+(Math.random()-.5)*80,34,1,1.6,'#57534e');const q=wp(cars[0]);sparkAt(rel(cars[0]).x+20,rel(cars[0]).y+20,14);
     log('💥 derailment! the lead car fell off the viaduct, the second hangs over the gap','#ef4444');
     for(let i=0;i<(MOB()?4:7);i++){const p=pedAt(gx-60+Math.random()*160);bubble(p,rnd(['😱','🆘','🤕','📞']),1600);move(p,i%2?-30:Wd.w+10,160).then(()=>p.remove())}
     carC('#f8fafc','🚑',300);await carC('#dc2626','🚒',260);log('🚑 rescuers get every passenger out. the line is closed')}
    mrt.closed=nowT()+300;mrt.down=true;stnLabel();
    // 4. heavy equipment: a mobile crane lifts the cars onto a low loader
    log('🏗️ heavy recovery: a mobile crane and a low loader are on the way','#f59e0b');crew=hire(5,3);mc=actor('mcr',MCR,Wd.w+20,8);await Promise.all([move(mc,Math.min(Wd.w-130,gx+gw+10),150),...crew.map((w,i)=>move(w,gx-40+i*20,120))]);mc.classList.remove('fl');mc.classList.add('up');dust(mc._x+20,30,4,.6);await sleep(reduce?0:1000);
    for(const c of cars.slice(0,2)){const lb=actor('flb',FLATBED,-150,10);await move(lb,Math.max(10,gx-150),160);const q=wp(c);log('🏗️ the crane hooks the car and lifts it clear');
     await go(c,[{transform:getComputedStyle(c).transform},{transform:`translateX(${q.x-46}px) translateY(-40px) rotate(0deg)`}],reduce?1:1800,'ease-in-out');await go(c,[{transform:`translateX(${q.x-46}px) translateY(-40px)`},{transform:`translateX(${lb._x+12}px) translateY(${y-30}px)`}],reduce?1:1600,'ease-in-out');
     c.remove();lb.classList.add('load');S.clank&&S.clank();await sleep(reduce?0:500);await move(lb,-160,140);lb.remove()}
    if(cars[2]){await go(cars[2],[{transform:getComputedStyle(cars[2]).transform},{transform:`translateX(${cars[2]._x}px)`}],reduce?1:700);cars[2].animate([{opacity:1},{opacity:0}],{duration:600,fill:'forwards'});await move(cars[2],-120,120);cars[2].remove()}
    await go(seg,[{opacity:1},{opacity:0}],600);seg.remove();seg=null;pier.remove();log('🏗️ wreckage cleared. now the viaduct');
    // 5. scaffolding up to the deck, then a new pier and a new span lowered in by the crane
    const sh=Math.max(20,ty-30);scf=wdEl('scf',gx-10,30,SCAF(gw+20,sh));scf.style.cssText+=';position:absolute;z-index:2';log('🔧 crew: shoring scaffold under the gap');
    await go(scf,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],reduce?1:3200,'steps(8,end)');crew.forEach(w=>w.classList.add('weld'));
    const np=wdEl('tseg pr',gx+gw/2-5,30);np.style.cssText+=`;width:10px;height:${sh}px`;await go(np,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],reduce?1:2400,'ease-out');log('🔧 crew: a new pier is cast');
    const ns=wdEl('tseg',gx,ty+60);ns.style.width=gw+'px';log('🏗️ the crane lowers the new span into place');await go(ns,[{transform:'translateY(-30px)',opacity:0},{transform:'translateY(0)',opacity:1,offset:.3},{transform:'translateY(60px)'}],reduce?1:2600,'ease-in-out');
    for(let k=0;k<6;k++){const q=rel(ns);sparkAt(q.x+(k%2?q.w:0),q.y+6,4);S.clank&&S.clank();await sleep(reduce?0:500)}
    trk.style.clipPath='';ns.remove();np.remove();crew.forEach(w=>w.classList.remove('weld'));log('🔧 welded, bolted and load tested');
    await go(scf,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(100% 0 0 0)'}],reduce?1:2200,'steps(8,end)');scf.remove();scf=null;mc.classList.remove('up');await crewLeave(crew);crew=[];await move(mc,Wd.w+30,150);mc.remove();mc=null;
    mrt.down=false;mrt.closed=0;stnLabel();log('✅ the viaduct is rebuilt, MRT service resumes','#22c55e')}
   finally{const t=wd.querySelector('.trk');if(t)t.style.clipPath='';wd.querySelectorAll('.tseg,.rgap,.scf').forEach(e=>e.remove());if(mc)mc.remove();crew.forEach(w=>w.remove());mrt.running=false}}],
  ['someone faints',h=>life>=3&&h>=7&&h<23,async()=>{const x=X(150+Math.random()*700),p=pedAt(x);await sleep(800);p.style.transition='transform .6s';p.style.transform+=' rotate(-90deg)';bubble(p,'😵',2500);log('🆘 someone collapsed on the sidewalk','#ef4444');
   const hl=[0,1,2].map(k=>{const q=pedAt(x+(k?1:-1)*(60+k*30));move(q,x+(k-1)*14,120);return q});await sleep(1200);hl.forEach(q=>bubble(q,rnd(['📞','😟','🆘']),1600));log('📞 bystanders call 119 for an ambulance');
   await sleep(1500);await carC('#f8fafc','🚑',300);log('🚑 paramedics stabilise the patient and take them to hospital','#22c55e');p.style.opacity='0';await sleep(600);p.remove();hl.forEach(q=>move(q,Wd.w+20,90).then(()=>q.remove()))}],
  ['train collision',h=>life>=4&&h>=6&&h<22,async()=>{const stn=wd.querySelector('.stn');for(let i=0;i<40&&mrt.running;i++)await sleep(500);if(!stn||mrt.running)return;mrt.running=true;try{const y=+stn.dataset.y,sx=X(+stn.dataset.x),W=280;
   let busOn=false,mc=null;const a=actor('train',TRAINC(4),-W-20,y,`width:${W}px`);try{await move(a,sx+150-W,260);log('🚇 a train waits at the platform','#94a3b8');await sleep(reduce?0:900);
   log('🚦 signal fault · the next train gets a green it should not have','#f59e0b');const b=actor('train',TRAINC(4),-W-20,y,`width:${W}px`);await move(b,sx+150-2*W-150,300);
   log('🛑 the driver sees the stopped train and brakes hard, too late','#ef4444');S.siren(1);const bk=setInterval(()=>{const q=rel(b);sparkAt(q.x+q.w*.15,q.y+q.h-3,2);sparkAt(q.x+q.w*.85,q.y+q.h-3,2)},110);await move(b,sx+150-2*W+14,110);clearInterval(bk);
   S.boom();wd.animate([{translate:'0 0'},{translate:'4px -2px'},{translate:'-4px 2px'},{translate:'0 0'}],{duration:300,iterations:2});const cq=rel(b);sparkAt(cq.x+cq.w,cq.y+10,10);
   a.style.rotate='-1deg';b.style.rotate='3deg';log('💥 low-speed train collision at Sadamverse station!','#ef4444');mrt.closed=nowT()+240;stnLabel();
   for(let i=0;i<(MOB()?5:9);i++){const p=pedAt(sx+20+Math.random()*120);bubble(p,rnd(['😨','🤕','‼','🆘']),1600);move(p,i%2?-30:Wd.w+10,150+Math.random()*60).then(()=>p.remove())}
   await carC('#f8fafc','🚑',280,3);log('🚑 passengers are walked out along the track · minor injuries only');busOn=true;log('🚌 replacement buses run while the line is closed','#f59e0b');
   (async()=>{while(busOn){await carC('#f59e0b','🚌',150,16);await sleep(reduce?0:1800)}})();
   const crew=hire(4,3);await Promise.all(crew.map((w,i)=>move(w,sx+i*22,120)));log('🏗️ a rail crane comes to lift the derailed car back onto the track','#f59e0b');
   mc=actor('mcr',MCR,Wd.w+20,8);await move(mc,Math.min(Wd.w-130,sx+170),150);mc.classList.remove('fl');mc.classList.add('up');crew.forEach(w=>w.classList.add('weld'));
   const sp=setInterval(()=>{const q=rel(b);sparkAt(q.x+q.w*Math.random(),q.y+10,2)},260);await sleep(reduce?0:2200);b.style.transition='rotate 2.4s ease-in-out';a.style.rotate='';b.style.rotate='0deg';await sleep(reduce?0:2600);
   log('🏗️ rerailed · now the brakes and the signal are checked');await sleep(reduce?0:2200);clearInterval(sp);log('investigators: a faulty signal, not the driver');
   crew.forEach(w=>w.classList.remove('weld'));mc.classList.remove('up');move(mc,Wd.w+30,150).then(()=>{mc.remove();mc=null});await Promise.all([move(a,Wd.w+20,90),sleep(800).then(()=>move(b,Wd.w+20,90))]);a.remove();b.remove();await crewLeave(crew);
   mrt.closed=0;stnLabel();log('✅ signal repaired, the line reopens and the buses go back to the depot','#22c55e')}finally{busOn=false;a.remove();if(mc)mc.remove()}}finally{mrt.running=false}}],
  ['station breakdown',()=>life>=4,async()=>{const s=wd.querySelector('.stn');if(!s)return;s._x=+s.dataset.x;s._w=150;s._h=150;s.classList.add('fire');blaze(s);mrt.down=true;stnLabel();S.boom();
   log('⚡ electrical fire on the MRT station escalators','#ef4444');await panic(s);await douse(s);const crew=hire(3,4);await Promise.all(crew.map((w,i)=>move(w,X(s._x)+10+i*20,110)));crew.forEach(w=>w.classList.add('weld'));
   log('crew: new wiring for the escalators');await sleep(3500);crew.forEach(w=>w.classList.remove('weld'));await crewLeave(crew);mrt.down=false;stnLabel();log('🚇 the station reopens')}],
  ['kantin damage',()=>life>=3,async()=>{const k=wd.querySelector('.kantin');if(!k)return;k._x=+k.dataset.x;k._w=86;k._h=58;k.classList.add('fire');blaze(k);S.boom();log('🔥 a gas canister caught fire at the kantin','#ef4444');
   await panic(k);await douse(k);const crew=hire(2,1);await Promise.all(crew.map((w,i)=>move(w,X(k._x)+i*24,110)));crew.forEach(w=>w.classList.add('weld'));log('crew: new stove, new awning');await sleep(3000);crew.forEach(w=>w.classList.remove('weld'));await crewLeave(crew);log('🍜 the kantin is cooking again')}],
  ['cheat: alien ground battle',()=>life>=6,()=>groundBattle()],
  ['alien invasion',()=>life>=9&&sats>=20,invasion,()=>{if(sats<30)setSats(50);if(!iss){iss=4;drawISS()}}],
  ['alien attack',()=>life>=9&&sats>=30,alien,()=>{if(sats<40)setSats(70);if(!iss){iss=5;drawISS()}}],
  ['satellite deorbit',()=>life>=9&&sats>=20,async()=>{const os=visOrbs().slice(0,3);if(!os.length)return;log('🔥 three retired sadamsats burn up on re-entry, on schedule');for(const o of os){const p=wp(o);o.remove();sats--;burnUp(p);await sleep(500)}orbCnt();await sleep(2200)},()=>{if(sats<20)setSats(40)}]);
 // ---------- defences have HP. Up to 3 Aegis, 3 Sentinels, 2 shield generators; destroyed ones get rebuilt later
 const CAPS={aegis:3,sent:3,shg:2},lostDef={aegis:0,sent:0,shg:0};
 const allGuns=()=>[...document.querySelectorAll('.ft .aegis'),...(spc?spc.querySelectorAll('.sent'):[])];
 const gens=()=>lotEl?[...lotEl.querySelectorAll('.shg')]:[];
 const kindOf=e=>e.classList.contains('aegis')?'aegis':e.classList.contains('sent')?'sent':'shg',LBL={aegis:'Aegis',sent:'Sentinel',shg:'a shield generator'};
 const onScr=()=>{const r=wd.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};const HPM=e=>kindOf(e)==='shg'?4:3;
 function hpPaint(e){let b=e.querySelector(':scope>.hpb');if(!b){b=document.createElement('em');b.className='hpb';b.innerHTML='<i></i>';e.appendChild(b)}const h=Math.max(0,e._hp??HPM(e)),f=h/HPM(e);b.firstChild.style.width=f*100+'%';b.classList.toggle('lo',f<=.34);b.title=h+'/'+HPM(e)+' HP'}
 setInterval(()=>{if(document.hidden||!wd.isConnected||life<6||!onScr())return;const all=[...allGuns(),...gens()];all.forEach(hpPaint);
  if(gens().length&&shp<6*gens().length){shp=Math.min(6*gens().length,shp+.06*gens().length);domeE&&domeE();if(!domeOn()&&shp>=1.8*gens().length&&!wd.querySelector('.dome.crk')&&busy)shieldUp()}},3000);
 setInterval(()=>{if(document.hidden||reduce||life<6||!onScr())return;const d=[...allGuns(),...gens()].find(e=>e.isConnected&&(e._hp??HPM(e))<HPM(e));if(!d||Math.random()<.4)return;
  const q=rel(d);let t=0;const sp=setInterval(()=>{sparkAt(q.x+q.w/2,q.y+q.h*.4,3);if(++t>8)clearInterval(sp)},160);d._hp=Math.min(HPM(d),(d._hp??HPM(d))+1);d.classList.toggle('hurt',d._hp<=1);hpPaint(d);log(`🔧 technicians patch up ${kindOf(d)==='shg'?'a shield generator':kindOf(d)==='sent'?'a Sentinel (remote fix)':'an Aegis'} · ${d._hp}/${HPM(d)} HP`,'#94a3b8')},20000);
 function hurt(e,n=1){if(!e||!e.isConnected)return false;e._hp=(e._hp??(kindOf(e)==='shg'?4:3))-n;e.animate([{filter:'brightness(3)'},{filter:'none'}],400);e.classList.toggle('hurt',e._hp<=1);hpPaint(e);if(e._hp>0)return false;
  const k=kindOf(e),p=wp(e);pop(p);S.boom();for(let i=0;i<5;i++){const f=wdEl('reent',p.x,p.y);go(f,[{transform:'none',opacity:1},{transform:`translate(${(Math.random()-.5)*90}px,${10+Math.random()*60}px)`,opacity:0}],900).then(()=>f.remove())}
  if(k==='aegis'&&e._B)e._B._aeg=0;if(k==='sent')burnUp(p);if(k==='shg'){const x=+e.dataset.x;setTimeout(()=>{if(lotEl){const c=lput('crt eg','',x,60);c._gen=1}},300);if(gens().length<=1)shieldDown()}
  e.remove();lostDef[k]++;log(`💥 ${LBL[k]} destroyed`,'#ef4444');return true}
 const healAll=()=>[...allGuns(),...gens()].forEach(g=>{g._hp=null;g.classList.remove('hurt')});
 async function buildGen(){if(!lotEl||gens().length>=CAPS.shg)return null;const x=[300,190].find(x=>!gens().some(g=>+g.dataset.x===x));if(x==null)return null;
  lotEl.querySelectorAll('.crt').forEach(c=>{if(c._gen&&Math.abs(+c.dataset.x-x)<30)c.remove()});
  const g=lput('shg eg','<i></i><u></u><b>SHIELD GEN</b>',x,62,'height:0;overflow:hidden;transition:height 1.6s');await sleep(50);g.style.height='96px';log(`crew: shield generator ${gens().length} of ${CAPS.shg} on the plaza`);await sleep(reduce?0:1800);g.style.overflow='visible';if(domeOn())shp+=6;return g}
 // after every attack the board adds one more defence, up to the caps
 async function reinforce(){const a=wd.querySelectorAll('.aegis').length,se=spc?spc.querySelectorAll('.sent').length:0,g=gens().length;
  if(!a){log('ceo: build the Aegis railgun. now.','#f59e0b');return buildAegis()}if(!se&&spc)return buildSentinel();
  const opts=[];if(a<CAPS.aegis)opts.push(()=>{log(`board: approved Aegis #${a+1}`,'#f59e0b');return buildAegis()});if(spc&&se<CAPS.sent)opts.push(()=>{log(`board: approved Sentinel #${se+1}`,'#f59e0b');return buildSentinel()});if(lotEl&&g<CAPS.shg)opts.push(()=>buildGen());
  if(spc&&se<CAPS.sent)opts.push(opts[1]||opts[0]);if(opts.length&&Math.random()<.85)return rnd(opts)()}
 // ---------- buildings, the kantin and the MRT station can be destroyed, then rebuilt
 async function collapse(b,cause){if(!b||b._ruin)return;b._ruin=1;document.querySelectorAll('.aegis').forEach(a=>{if(a._B===b){log('💥 the Aegis on the roof goes down with it','#ef4444');hurt(a,9)}});{const R=b.getBoundingClientRect();b._att=[...wd.children,...b.children].filter(e=>{if(e===b||e.classList.contains('aegis')||e.classList.contains('ac')||e.classList.contains('bld'))return false;if(b.contains(e))return e.classList.contains('pv')||e.classList.contains('dish');const r=e.getBoundingClientRect();return r.width>0&&Math.abs(r.bottom-R.top)<8*Wd.k&&r.left+r.width/2>R.left&&r.left+r.width/2<R.right});b._att.forEach(e=>{const q=wp(e);e.classList.add('rfall');for(let i=0;i<3;i++){const f=wdEl('reent',q.x+(i-1)*8,q.y);go(f,[{transform:'none',opacity:1},{transform:`translate(${(Math.random()-.5)*50}px,${q.y-34}px) rotate(${Math.random()*500}deg)`,opacity:.6}],reduce?1:1200,'ease-in').then(()=>f.remove())}})}b.classList.add('fire','ruin');S.boom();const isB=b.classList.contains('bld');if(isB){b.classList.remove('door-on');floors(b,.22)}
  if(b.classList.contains('stn')){mrt.down=true;stnLabel()}log(`🏚️ ${name(b)} collapsed (${cause}). the city will rebuild it soon`,'#ef4444');setTimeout(()=>{if(b._ruin&&!b._rb)rebuild(b).finally(()=>{b._rb=0})},reduce?3000:25000);await panic(b);await douse(b);b.classList.add('fire');setTimeout(()=>b.classList.remove('fire'),100)}
 async function rebuild(b){if(!b||!b._ruin||b._rb)return;b._rb=1;const isB=b.classList.contains('bld');log(`🏗️ reconstruction: rebuilding ${name(b)}`,'#f59e0b');const crew=hire(6,2),x0=X(b._x);
  await Promise.all(crew.map((w,i)=>move(w,x0+6+i*16,110)));crew.forEach(w=>w.classList.add('weld'));b.classList.remove('ruin','broke');
  if(isB){b.classList.add('bu');for(let f=1;f<=5;f++){floors(b,.22+.78*f/5);S.clank();const q=rel(b);sparkAt(q.x+Math.random()*q.w,q.y+q.h*(1-f/5),4);await sleep(reduce?0:1000)}b.classList.remove('bu');b.classList.add('door-on')}
  else{await sleep(reduce?0:3000)}crew.forEach(w=>w.classList.remove('weld'));b._ruin=0;(b._att||[]).forEach(e=>e.classList.remove('rfall'));b._att=null;if(b.classList.contains('stn')){mrt.down=false;stnLabel()}await crewLeave(crew);log(`✅ ${name(b)} is rebuilt and open again`)}
 const ruins=()=>[...wd.querySelectorAll('.bld,.stn,.kantin')].filter(b=>b._ruin);
 // ---------- meteors: small, medium, large, and storms of all three
 async function rockHit(e,from,b,sz){const t=roof(b),fly=(a,c,ms)=>go(e,[{transform:'translate(0,0)'},{transform:`translate(${c.x-a.x}px,${a.y-c.y}px)`}],reduce?1:ms,'ease-in');
  if(domeOn()){const d={x:t.x,y:domeY(t.x)};await fly(from,d,1300);e.remove();pop(d);shieldHit(d);if(sz==='l')shieldHit(d);return null}
  // without the dome a piece can land on a defence
  const def=[...wd.querySelectorAll('.aegis'),...gens()].find(g=>Math.random()<(sz==='s'?.05:.18));if(def){const q=wp(def);await fly(from,q,1300);e.remove();pop(q);hurt(def,sz==='l'?3:1);return null}
  await fly(from,t,1300);e.remove();pop(t);return b}
 async function meteor(sz='m',quiet){const M=MET[sz],tg=anyTarget();if(!tg)return;if(!quiet){log(`🔭 observatory: tracking ${M.lbl} · impact expected in about half an hour`,'#f59e0b');await sleep(reduce?0:3500);if(!tg.isConnected)return;log(`☄️ ${M.lbl} enters the atmosphere, heading for Sadamverse!`,'#ef4444');S.siren(2);shieldUp()}
  const sx=Wd.w*(.55+Math.random()*.4),sy=Wd.h+40,m=wdEl(M.cls,sx,sy);if(!quiet&&allGuns().length)setTimeout(()=>log(`🛡️ ${allGuns().length} defence${allGuns().length>1?'s':''} tracking ${M.lbl}`,'#22d3ee'),1200);
  const o=await threat(m,tgtPt(tg),{ms:quiet?3800:5800,hp:M.hp,ease:'cubic-bezier(.45,0,.9,.6)',trail:[sz==='l'?1.4:.7,'#78716c']});let land=[];
  if(o.res==='shot'){if(!M.split){if(!quiet)log('💥 vaporised. nothing reaches the ground');return}if(!quiet)log(`💥 hit! ${M.lbl} breaks into ${M.split} pieces, the defences keep firing`);
   const fr=await Promise.all(Array.from({length:M.split},(_,i)=>{const t=anyTarget()||tg,e=wdEl('met s',o.p.x+(i-(M.split-1)/2)*26,o.p.y+(Math.random()-.5)*16);return sleep(i*90).then(()=>threat(e,tgtPt(t),{ms:1800+Math.random()*900,hp:1,trail:[.5,'#78716c']})).then(x=>x.res==='hit'?(pop(x.p),[t,'s']):null)}));land=fr.filter(Boolean)}
  else if(o.res==='dome'){if(sz==='l')shieldHit(o.p);if(!quiet)log('🛡️ the dome stopped it');return}
  else{pop(o.p);land=[[tg,sz]]}
  if(!land.length){if(!quiet)log('🛡️ every fragment was shot down or stopped by the dome','#22d3ee');return}
  S.boom();lastHit={k:'a meteor fragment',t:Date.now()};wd.animate([{translate:'0 0'},{translate:'5px -3px'},{translate:'-5px 3px'},{translate:'0 0'}],{duration:280,iterations:sz==='l'?4:2});
  if(lotEl&&sz!=='s'&&o.res==='hit'&&lotEl.querySelectorAll('.crt').length<3){const c=lput('crt eg','',380+Math.random()*300,48);if(sz==='l')c.style.scale='2'}
  for(const [b,z] of land){if(!b.isConnected)continue;if(isDef(b)){hurt(b,z==='l'?4:z==='m'?2:1);continue}if(z==='l')await collapse(b,'a meteor impact');else if(z==='s'){b.classList.add('fire');log(`🔥 a fragment hit ${name(b)}`,'#ef4444')}else await wreck(b,'a meteor')}
  if(!quiet)await Promise.all([...new Set(land.map(x=>x[0]))].filter(b=>b.isConnected&&b.classList.contains('fire')&&!b._ruin).map(b=>douse(b)))}
 // comet nights, a scheduled eclipse and a failed satellite's slow decay, checked on each clock tick
 function skyTick(h){const nt=h<5.6||h>=19;
  if(cmt){if(!nt&&day>cmt.end){cmt.el.remove();cmt=null;log('☄️ the comet fades as it heads back out of the inner solar system','#94a3b8')}
   else{const e=cmt.el,nk=h>=19?day:day-1,f=(h>=19?h-19:h+5)/10.6;e.style.opacity=nt?'.95':'0';if(nt){e.style.left=(cmt.x0-((nk-cmt.st)+f)*Wd.w*.07)+'px';e.style.setProperty('--ct',h>=12?'16deg':'164deg');
    if(cmt.told!==nk){cmt.told=nk;log(`☄️ the comet is back tonight, night ${nk-cmt.st+1} of 3 · its tail points away from the sun`,'#7dd3fc')}}}}
  if(ecl){if(day>ecl.d||(day===ecl.d&&h>=ecl.h+3))ecl=null;else if(day===ecl.d&&h>=ecl.h&&!ecl.on){ecl.on=1;const s=wd.querySelector('.sun');log('🌑 the partial solar eclipse begins, right on schedule','#94a3b8');
   if(s)s.animate([{boxShadow:'inset 0 0 0 0 #1f2937'},{boxShadow:'inset -30px 0 0 0 #1f2937'},{boxShadow:'inset 0 0 0 0 #1f2937'}],{duration:reduce?1:18000});
   for(let i=0;i<3;i++){const p=pedAt(X(320+i*160));bubble(p,'🕶️',5000);setTimeout(()=>walkOff(p),5500)}setTimeout(()=>log('🌞 the eclipse is over · the next one is years away'),reduce?0:18000)}}
  for(const q of sdec)if(day>=q.d&&!q.done){q.done=1;log('🔥 the failed sadamsat re-enters today, on the predicted track','#f59e0b');burnUp({x:Math.max(160,q.x),y:Wd.h-170});
   setTimeout(()=>log(lotEl&&Math.random()<.12?'⚠️ one phone-sized fragment survived and landed in the empty front lot field · collected, nobody hurt':'✅ it burned up high over the ocean · nothing reached the ground','#22c55e'),2600)}
  if(sdec.length&&sdec.every(q=>q.done))sdec=[]}
 // a crater in the front lot stays until a crew fills it
 async function fillCrater(){const c=lotEl&&lotEl.querySelector('.crt');if(!c)return;log('🚜 a crew comes to fill the crater in the front lot','#f59e0b');const cx=X(+c.dataset.x),w=[lotPed(-30),lotPed(-60)];
  w.forEach(p=>{p.style.setProperty('--c','#f59e0b');p.style.filter='saturate(1.4)'});try{await Promise.all(w.map((p,i)=>move(p,cx-8+i*30,90)));w.forEach(p=>bubble(p,'⛏️',3000));
   for(let i=0;i<5;i++){const r=rel(c);puff({x:r.x+r.w/2,y:r.y},'',(Math.random()-.5)*20,-10);await sleep(reduce?0:600)}
   await go(c,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.3)'}],reduce?1:1500);c.remove();log('✅ crater filled and the grass reseeded','#22c55e')}finally{w.forEach(walkOff)}}
 // between events: a cargo tug runs between the ISS and the spaceport, and now and then a tanker tops up the depot
 let tugN=0,tugT=-1e9;setInterval(async()=>{const sp=spport();if(!vis||reduce||document.hidden||!sp||!sp.classList.contains('open')||spBld||spEv||GB||invOn||spc.querySelector('.ufo'))return;
  if(Math.random()>.35)return;const tk=++tugN%3===0,issEl=spc.querySelector('.iss');if(!tk&&!issEl)return;const d=tk?spPt(sp,SPM.depot.x,SPM.depot.y):spPort(sp),a=tk?{x:Wd.w+30,y:d.y+30}:wp(issEl),e=wdEl(tk?'tug tnk':'tug',a.x,a.y);
  if(Date.now()-tugT>3e5){tugT=Date.now();log(tk?'⛽ a tanker tops up the spaceport fuel depot':'📦 a cargo tug carries supplies from the ISS to the spaceport','#94a3b8')}
  const to=q=>`translate(${q.x-a.x}px,${a.y-q.y}px)`;await go(e,[{transform:'none'},{transform:to(d)}],5200,'ease-in-out');await sleep(2500);const b=tk?{x:Wd.w+30,y:d.y+50}:issEl.isConnected?wp(issEl):a;
  await go(e,[{transform:to(d)},{transform:to(b)}],5200,'ease-in-out');e.remove()},20000);
 async function meteorStorm(){const n=MOB()?8:13;log(`☄️☄️ meteor storm! ${n} rocks incoming, small to huge`,'#ef4444');S.siren(4);shieldUp();await sleep(1200);
  const all=[];for(let i=0;i<n;i++){const r=Math.random(),sz=r<.55?'s':r<.9?'m':'l';all.push(meteor(sz,true));await sleep(reduce?0:700+Math.random()*700)}
  await Promise.all(all);const burning=[...wd.querySelectorAll('.bld.fire,.kantin.fire,.stn.fire')].filter(b=>!b._ruin);for(const b of burning.slice(0,3))await douse(b);burning.slice(3).forEach(b=>b.classList.remove('fire'));
  setTimeout(shieldDown,2500);healAll();log(`☄️ the storm is over · ${ruins().length} building${ruins().length===1?'':'s'} to rebuild`)}
 EVENTS.push(['meteor strike',()=>life>=5,()=>meteor('m')],['small meteor',()=>life>=3,()=>meteor('s')],['huge meteor',()=>life>=6,()=>meteor('l')],['meteor storm',()=>life>=6,meteorStorm],
  ['crater repair',()=>!!(lotEl&&lotEl.querySelector('.crt')),fillCrater],
  ['reconstruction',()=>ruins().length>0,async()=>{const b=ruins()[0];if(b)await rebuild(b)}],
  ['defence rebuild',()=>lostDef.aegis+lostDef.sent+lostDef.shg>0,async()=>{const k=['shg','aegis','sent'].find(k=>lostDef[k]>0);if(!k)return;lostDef[k]--;log(`🔧 rebuilding ${LBL[k]} that was destroyed`,'#f59e0b');
   if(k==='aegis')await buildAegis();else if(k==='sent')await buildSentinel();else await buildGen()}]);
 // people walk the front lot too
 setInterval(()=>{if(!vis||reduce||!lotEl||crowded()||Math.random()<hush||Math.random()>demand()/3+.1)return;const p=lotPed(Math.random()<.5?-30:Wd.w+10);if(Math.random()<.25)bubble(p,rnd(['📱','🛍️','🍦','🐕','☕']),2000);walkOff(p)},2200);
 // every 4–6 city hours: one mission. It carries satellites, an ISS module or Sentinel; some fail.
 let nextL=0;setInterval(async()=>{if(!vis||reduce||life<9||document.hidden||!spc)return;const T=nowT();
  if(busy||evOn||padBusy)return;if(!nextL){nextL=T+240;return}if(T<nextL)return;if(badWx()||Date.now()-eqT<6e4){nextL=T+30;return}nextL=T+240+Math.random()*120;evOn=busy=true;try{await launch()}catch{}evOn=busy=false},1000);
 // ---------- weather, disasters and festivals added in the 2026 rework
 const wfx=(cls,css)=>{const e=document.createElement('div');e.className=cls;e.style.cssText=css||'';wd.appendChild(e);return e};
 EVENTS.push(
  ['flood',()=>life>=3,async()=>{const r=wfx('rain on');S.rain(1);log('🌧️ hours of heavy rain, the drains start to back up','#60a5fa');const f=wfx('flood'),lv=(px,s)=>{f.style.transition=reduce?'none':`height ${s}s ease-in-out`;f.style.height=px+'px'};f.style.height='0';void f.offsetWidth;f.classList.add('on');
   let bags=[],c=null;try{lv(8,6);await sleep(reduce?0:4500);log('🌊 water rising on the main road · the MRT keeps running on the viaduct','#60a5fa');S.water(6);lv(20,8);
    bags=doors().slice(0,5).map(b=>wdEl('sbag',doorX(b)+2,44));log('city: sandbags at the doors, pump trucks on the way','#f59e0b');carC('#1d4ed8','💧',130);
    c=actor('car',CAR,-200,16);c.style.setProperty('--c',rnd(['#ef4444','#22c55e','#f59e0b']));await move(c,X(250),200);bubble(c,'↩️',1600);log('🚗 drivers stop at the water and turn back');await sleep(reduce?0:900);await move(c,-200,150);
    lv(32,8);const g=crowd(5,300,800);await talk(g,['🌊','☔','🩴','🚣'],3,1800);r.classList.remove('on');S.rain(0);log('💧 the rain stops · the pumps slowly bring the water down','#60a5fa');lv(0,12);await bye(g);await sleep(reduce?0:11000);
    log('✅ the road is clear again, the sandbags are collected','#22c55e')}finally{if(c)c.remove();bags.forEach(e=>done(e));r.remove();f.remove()}}],
  ['earthquake',()=>life>=4,async()=>{eqT=Date.now();log('📳 earthquake! magnitude 5.1, everyone out of the buildings','#ef4444');S.rumble(5);ft.classList.add('quake');
   wd.animate([{translate:'0 0'},{translate:'6px -2px'},{translate:'-6px 2px'},{translate:'4px 1px'},{translate:'0 0'}],{duration:240,iterations:reduce?1:14});const bs=anyB(),g=[];
   for(let i=0;i<Math.min(8,bs.length*3);i++){const p=pedAt(doorX(rnd(bs)));g.push(p);bubble(p,rnd(['😨','📳','🏃']),1400);await sleep(160)}await sleep(2400);ft.classList.remove('quake');
   log('🏃 everyone waits in the open, away from walls and glass','#f59e0b');await Promise.all(g.map((p,i)=>move(p,X(470)+(i-g.length/2)*15,70)));
   const b=bs.length?rnd(bs):null;if(b&&Math.random()<.5){b.classList.add('fire');log(`🔥 a short circuit in ${name(b)} after the shaking`,'#ef4444');await douse(b)}
   const ins=hire(2,2);let k=0;for(const t of bs.slice(0,MOB()?3:4)){if(!t.isConnected)continue;await Promise.all(ins.map((w,i)=>move(w,doorX(t)+i*16,120)));bubble(ins[0],'📋',1500);log(`👷 inspectors check ${name(t)}`);await sleep(reduce?0:1400);
    if(k++===1&&Math.random()<.6){log('📳 a small aftershock, magnitude 3.4 · everyone stays outside','#f59e0b');S.rumble(2);wd.animate([{translate:'0 0'},{translate:'3px -1px'},{translate:'-3px 1px'},{translate:'0 0'}],{duration:220,iterations:reduce?1:5});const p=rnd(g);if(p)bubble(p,'😨',1200);await sleep(reduce?0:1400)}}
   await crewLeave(ins);log('inspectors: no structural damage, everyone can go back in 👷','#22c55e');await talk(g,['😮‍💨','👍'],2,1200);await bye(g)}],
  ['blackout',h=>life>=5&&(h<5.5||h>=18.5),async()=>{wd.classList.add('dark');log('⚫ city-wide blackout · the grid is down','#f59e0b');S.siren(2);await sleep(2500);
   if(wd.querySelector('.wind,.sol,.shg'))log('⚡ wind, solar and batteries take over the critical racks','#22c55e');else log('⛽ diesel generators kick in for the data hall','#f59e0b');
   const t=pedAt(-30);t.style.setProperty('--c','#f59e0b');bubble(t,'🔦',4000);await move(t,X(500),80);await sleep(2500);bubble(t,'🔧',1800);await sleep(2000);
   wd.classList.remove('dark');log('💡 power back · uptime 100%, thanks to whoever bought the batteries');await walkOff(t)}],
  ['concert',(h,d)=>life>=6&&h>=19&&h<23&&d>=4,async()=>{log('🎸 night concert in the plaza · local bands, free entry');const st=put('cst eg','<i></i><i></i><i></i><b></b>',660,46);const g=crowd(12,560,800);
   for(let k=0;k<6;k++){g.forEach(p=>p.isConnected&&p.classList.add('jump'));S.cheer();bubble(rnd(g),rnd(['🎸','🤘','🎶','🔥']),900);await sleep(900);g.forEach(p=>p.classList.remove('jump'));await sleep(700)}
   S.fireworks();log('🎆 encore, then fireworks');await sleep(2500);await bye(g);done(st)}],
  ['DevFest',(h,d)=>life>=5&&d>=5&&h>=8&&h<17,async()=>{log('💙 DevFest at Sadamverse · talks, codelabs and too much free merch');const bn=put('dvf eg','<span>DevFest</span><i></i><i></i><i></i><i></i>',560,150);const g=crowd(12,430,760);
   await talk(g,['💻','🎤','🚀','☁️','🤖','🧑‍💻'],6,1900);log('🎤 last talk: how this city was deployed (it crashed ten times)');await sleep(2500);await bye(g);done(bn)}],
  ['bazar Ramadan',h=>eng.cal().ramadan&&life>=4&&h>=15.5&&h<18.5,async()=>{log('🌙 bazar Ramadan · takjil stalls along the road before iftar');const L=[430,560,690].map(x=>put('kantin eg','<div class="aw"></div><i class="po a"></i><i class="po b"></i><div class="ct"></div>',x,46,'transform:scale(.7);transform-origin:50% 100%'));
   const g=crowd(12,400,760);await talk(g,['🍢','🥤','🍡','🥟','🍧'],6,1900);log('🕌 the adzan for maghrib · iftar time');await sleep(2500);await bye(g);L.forEach(done)}],
  ['malam takbiran',h=>eng.cal().takbiran&&life>=3&&h>=19&&h<23.5,async()=>{log('🏮 malam takbiran · a lantern parade down the main road');S.bell();const g=[];for(let i=0;i<10;i++){const p=dress(actor('ped',PERSON,-30-i*24,16));g.push(p)}
   for(let k=0;k<g.length;k++){const p=g[k];move(p,Wd.w+20,50).then(()=>p.remove());if(k%2)bubble(p,rnd(['🏮','🥁','🏮']),9000)}await sleep(reduce?300:9000);S.fireworks();log('🎆 fireworks over the city · selamat hari raya');await sleep(2500)}]
 );
 // the cheat's event menu: an event that needs a later stage (or more satellites, or the ISS) gets there first
 async function prepFor(e){if(e[3])e[3]();const h0=hr(),d0=day%7,ok=(L,h,d)=>{const s=life;life=L;try{return !!e[1](h,d)}catch{return false}finally{life=s}};
  if(life>=3&&wd.classList.contains('day')&&ok(life,h0,d0))return;let best=null;
  for(let L=Math.max(3,life);L<=10&&!best;L++){if(ok(L,h0,d0)){best=[L,h0,d0];break}for(let d=0;d<7&&!best;d++)for(let h=0;h<24&&!best;h+=.5)if(ok(L,h,(d0+d)%7))best=[L,h,(d0+d)%7]}
  if(!best)return;const [L,h,d]=best;if(L>crashes||!wd.classList.contains('day'))await goTo(L);if(e[3])e[3]();day=day-day%7+d;clock=h*60;dayTick(0)}
 setInterval(spawn,1500);
 // ---------- stage helpers
 const focus=async()=>{ft.classList.add('big');fit();await sleep(60);const go=b=>scrollTo({top:document.documentElement.scrollHeight,behavior:b});go(reduce?'auto':'smooth');for(let i=0;i<8;i++){await sleep(250);if(innerHeight+scrollY<document.documentElement.scrollHeight-4)go(reduce||i>4?'auto':'smooth')}};
 async function bang(el,lines){busy=true;const isRack=el===rk;el.classList.remove('warm');el.classList.add('hot');
  for(const m of lines){log(m,'#ef4444');const q=rel(el);for(let i=0;i<3;i++)fx('puff',q.x+q.w*(.2+Math.random()*.6),q.y,'',[{transform:'translate(0,0) scale(.6)',opacity:.7},{transform:`translate(${(Math.random()-.5)*40}px,-${50+Math.random()*40}px) scale(2.4)`,opacity:0}],1200);await sleep(reduce?250:420)}
  const s=rel(el);ft.classList.add('flash','quake');S.boom();el.classList.remove('hot');el.classList.add(isRack?'dead':'broke');
  if(!reduce){fx('boom',s.x+s.w*.2,s.y-10,'BOOM',[{transform:'scale(.3)',opacity:1},{transform:'scale(1.6) rotate(-8deg)',opacity:0}],900);for(let i=0;i<16;i++){const a=Math.random()*6.28,d=40+Math.random()*70;fx('spark',s.x+s.w/2,s.y+s.h/3,'',[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`,opacity:0}],650)}}
  if(!isRack&&!reduce)el.classList.add('fire');L2.innerHTML='<span style="color:#ef4444">●</span> failed (Result: core-dump), oops';log('$ ping sadamverse → request timed out','#9ca3af');
  setTimeout(()=>ft.classList.remove('flash','quake'),700);await sleep(1300)}
 // the technician: peeks in from the right; `shout` stays up until he is halfway back in
 async function visit(jobs,{shout='?',units=0}={}){const s=spot();if(reduce){log('a technician is on the way…');await sleep(900);for(const m of jobs){log(m);await sleep(600)}rk.classList.add(...(units?['big']:[]));rk.querySelectorAll('.ux').forEach(u=>units&&u.classList.add('in'));return}
  const t=tech('flip');t.style.bottom=Math.max(8,s.b-6)+'px';const tw=t.offsetWidth,W=s.W;t.style.transform=`translateX(${W+8}px)`;void t.offsetWidth;
  t.style.transition='transform .5s ease-out';t.style.transform=`translateX(${W-tw*.55}px)`;await sleep(600);
  const b=bubble(t,shout);b.classList.add('peek');await sleep(1300);t.classList.add('jump');await sleep(500);t.classList.remove('jump','flip');await walkTo(t,W+10,450);await sleep(400);
  t.classList.add('tool','flip');log(units?'tech: grabbing the toolbox and two new units…':'tech: grabbing the toolbox…');const tx=s.x+s.w-tw*.25,mid=(W+tx)/2;
  await walkTo(t,mid,Math.max(500,(W-mid)*4.2));b.remove();await walkTo(t,tx,Math.max(500,(mid-tx)*4.2));
  t.classList.add('fix');const sp=setInterval(()=>{const q=spot();sparkAt(q.x+q.w-6,q.y+q.h*.55)},160);
  for(const m of jobs){log(m);await sleep(900)}
  if(units){rk.classList.add('big');for(const [i,u] of [...rk.querySelectorAll('.ux')].entries()){log(`tech: racking unit ${4+i}/5, screwing it in`);u.classList.add('in');await sleep(400);const q=spot();sparkAt(q.x+q.w*.5,q.y+q.h*.5,6);await sleep(700)}}
  clearInterval(sp);t.classList.remove('fix');
  log('$ sudo systemctl restart sadamverse');rk.classList.remove('dead');rk.classList.add('boot');await sleep(1000);rk.classList.remove('boot');
  bubble(t,'👍 fixed',1100);await sleep(1100);t.classList.remove('flip','tool');await walkTo(t,W+20,Math.max(900,(W-tx)*3.6));t.remove()}
 const online=m=>{rk.classList.remove('dead','boot','warm','hot');site.querySelectorAll('.bld').forEach(b=>b.classList.remove('warm','hot','broke'));L2.innerHTML='<span style="color:#22c55e">●</span> '+m;heat=0;busy=false};
 const crewLeave=async crew=>{await Promise.all(crew.map((w,i)=>sleep(i*110).then(()=>move(w,Wd.w+30+i*8,125)).then(()=>w.remove())))};
 const cheer=async(crew,t)=>{S.cheer();crew.forEach((w,i)=>setTimeout(()=>{w.classList.add('jump');bubble(w,rnd(['🎉','🥳','👏','🙌']),900)},i*80));await sleep(1200);crew.forEach(w=>w.classList.remove('jump'));if(t)log(t)};
 // ---------- stage 2: one server building (5 crew)
 // paving: the paver lays hot asphalt one stretch at a time and the roller follows; stretches scale with the screen
 async function pave(){const n=Math.max(5,Math.round(Wd.w/120)),seg=Wd.w/n;if(reduce){wd.style.setProperty('--r',1);return}
  const pv=actor('pav fl',PAVER,-130,10),ro=actor('rol fl',ROLLER,-240,10);for(let i=1;i<=n;i++){log(`paver: laying asphalt, stretch ${i}/${n} (${Math.round(seg)} m)`);
   const r0=seg*(i-1)/Wd.w,r1=seg*i/Wd.w,t0=performance.now(),dd=Math.abs(seg*i-40-pv._x)/110*1000;
   const fol=()=>{const k=Math.min(1,(performance.now()-t0)/dd);wd.style.setProperty('--r',(r0+(r1-r0)*k).toFixed(4));if(k<1)requestAnimationFrame(fol)};requestAnimationFrame(fol);
   await Promise.all([move(pv,seg*i-40,110),move(ro,Math.max(-110,seg*(i-1)-110),110)]);dust(pv._x+10,30,3,.6,'#57534e');await sleep(300)}
  move(pv,Wd.w+30,150).then(()=>pv.remove());await move(ro,Wd.w-100,130);move(ro,Wd.w+30,150).then(()=>ro.remove());wd.style.setProperty('--r',1)}
 async function stage2(){log('tech: a rack won’t cut it. we need a building 🏗️');await focus();sky(true);log('city: permit approved, first the road');await pave();
  const B=building(640,150,150,{cls:'main',brand:'dc-01',cols:4});log('surveyor: marking the plot');
  const dg=actor('dig',DIG,-130,12);await move(dg,X(520),140);dg.classList.add('dgw');log('excavator: digging the foundation');const pl=put('pile','',575,40);
  for(let i=1;i<=6&&!reduce;i++){await sleep(600);dust(dg._x+108,44,3,.7,'#92400e');pl.style.setProperty('--g',Math.min(1,i/5))}dg.classList.remove('dgw');B.classList.add('fnd');log('excavator: pit dug, footings ready');setTimeout(()=>done(pl),9000);
  const mx=actor('mix',MIXER,-140,8);move(dg,-140,160).then(()=>dg.remove());await move(mx,X(500),120);mx.classList.add('spin','fl');log('mixer: pouring the foundation slab');mx.classList.add('pour');await sleep(reduce?0:1600);mx.classList.remove('pour');
  const crew=hire(5);const walkIn=Promise.all(crew.map((w,i)=>sleep(i*300).then(()=>move(w,X(560+i*20),80))));const c=await crane(B);await walkIn;
  const job={on:true};crew.forEach(w=>haul(w,job,X(500),X(645)));log('crew(5): hauling cement and bricks');
  const msgs=['crew(5): ground floor','crew(5): floor 2, more cement!','crew(5): floor 3','crew(5): roof and cooling'];let k=0;const lt=setInterval(()=>log(msgs[Math.min(k++,3)]),1600);
  await construct(B,{F:4,ms:1600,c});clearInterval(lt);job.on=false;await sleep(900);openSign(B);done(c);
  rk.classList.add('boot');await sleep(600);await cheer(crew,'🎉 dc-01 is online. a real server building');rk.classList.remove('boot');
  mx.classList.remove('spin');move(mx,Wd.w+20,140).then(()=>mx.remove());crewLeave(crew)}
 // ---------- stage 3: three buildings, the company is born (10 crew)
 // fire brigade: one engine for a small building, two (one each side) for a wide one; each jet arcs from its nozzle onto the flames
 function jet(x0,y0,x1,y1){const H=Wd.h,sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','jet');sv.setAttribute('width',Wd.w);sv.setAttribute('height',H);
  const cx=(x0+x1)/2,cy=Math.max(y0,y1)+50;sv.innerHTML=`<path d="M${x0} ${H-y0}Q${cx} ${H-cy} ${x1} ${H-y1}" stroke="#7dd3fc" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x0} ${H-y0}Q${cx} ${H-cy-6} ${x1} ${H-y1+4}" stroke="#e0f2fe" stroke-width="1.6" fill="none"/>`;wd.appendChild(sv);return sv}
 async function douse(b){if(!b.classList.contains('fire')||b._dz)return;b._dz=1;try{return await douse0(b)}finally{b._dz=0}}
 async function douse0(b){const two=b._w>=140,bx=X(b._x),by=46+(b.classList.contains('far')?0:0);
  log(two?'🚒🚒 two fire engines on the way':'🚒 fire engine on the way');
  const spots=[{x:Math.max(4,bx-128),r:true}];if(two)spots.push({x:Math.min(Wd.w-124,bx+b._w+4),r:false});
  const tr=spots.map(sp=>{const t=actor('ftk',FTRUCK,sp.r?-130:Wd.w+20,8);return t});
  await Promise.all(tr.map((t,i)=>move(t,spots[i].x,220)));tr.forEach((t,i)=>t.classList.toggle('fl',!spots[i].r));
  log('firefighters: hoses on the fire 💦');S.siren(3);S.water(3);const js=tr.map((t,i)=>{const r=spots[i].r,nx=r?t._x+80:t._x+40,tx=bx+b._w*(r?(two?.3:.5):.7);return jet(nx,50,tx,by+b._h*.8)});
  const q=rel(b);if(!reduce)for(let i=0;i<10;i++){fx('puff',q.x+Math.random()*q.w,q.y+q.h*.3*Math.random(),'',[{transform:'scale(.8)',opacity:.8},{transform:`translate(${(Math.random()-.5)*40}px,-${40+Math.random()*50}px) scale(3)`,opacity:0}],1400);await sleep(260)}
  b.classList.remove('fire');await sleep(700);js.forEach(j=>j.remove());log('firefighters: fire is out, building is safe');tr.forEach((t,i)=>move(t,spots[i].r?-140:Wd.w+20,220).then(()=>t.remove()))}
 async function fix(b,crew,lines){await douse(b);const tx=X(b._x);await Promise.all(crew.map((w,i)=>move(w,tx+10+i*22,90)));crew.forEach(w=>w.classList.add('weld'));
  const sp=setInterval(()=>{const q=rel(b);sparkAt(q.x+Math.random()*q.w,q.y+Math.random()*q.h,3)},180);for(const m of lines){log(m);await sleep(reduce?300:1000)}clearInterval(sp);crew.forEach(w=>w.classList.remove('weld'));b.classList.remove('broke')}
 async function stage3(){log('ops: dc-01 can’t take it alone. calling 10 engineers 📞');await focus();const A=tgt();
  const crew=hire(10,2);const mx=actor('mix',MIXER,-140,8);move(mx,X(330),120).then(()=>mx.classList.add('spin'));
  await Promise.all(crew.slice(0,4).map((w,i)=>sleep(i*250).then(()=>move(w,X(700+i*16),80))));
  await fix(brk||A,crew.slice(0,4),['crew: patching '+name(brk||A),'crew: new cooling, new wiring']);
  const L=building(450,120,120,{brand:'dc-02',cols:3}),R=building(810,120,130,{brand:'dc-03',cols:3});const [c1,c2]=await Promise.all([crane(L),sleep(900).then(()=>crane(R))]);
  crew.slice(4).forEach((w,i)=>move(w,X(460+i*14),80));
  const j1={on:true},j2={on:true,box:true};crew.slice(0,5).forEach(w=>haul(w,j1,X(345),X(455)));crew.slice(5).forEach(w=>haul(w,j2,X(345),X(815)));
  log('crew(10): two more buildings at once');await Promise.all([construct(L,{F:4,ms:1500,c:c1}),sleep(500).then(()=>construct(R,{F:4,ms:1500,c:c2}))]);
  j1.on=j2.on=false;await sleep(900);done(c1);done(c2);openSign(L);openSign(R);
  log('legal: registering the company…');await sleep(1100);A.querySelector('.logo').innerHTML='<b>S</b>Sadamverse';A.classList.add('brand');openSign(A);
  log('crew: street lamps, benches, planters and a canteen 🍜');furnish();for(const x of [180,420,600,800,960]){put('lamp eg','',x,46);await sleep(reduce?0:150)}put('kantin eg','<div class="aw"></div><i class="po a"></i><i class="po b"></i><div class="ct"></div><i class="stm"></i><i class="stm"></i>',140,46);const ib=pedAt(X(170));ib.style.setProperty('--c','#f8fafc');ib.classList.add('eg');
  await cheer(crew,'🏢 Sadamverse is now a company · 3 buildings, a canteen');life=3;
mx.classList.remove('spin');move(mx,Wd.w+20,140).then(()=>mx.remove());crewLeave(crew)}
 // ---------- stage 4: repair, then the grand opening
 async function stage4(){log('ceo: fix it, then let’s make it official');await focus();const A=tgt();const crew=hire(10,4);
  await Promise.all(crew.map((w,i)=>sleep(i*150).then(()=>move(w,X(560+i*14),85))));await fix(brk||A,crew.slice(0,6),['crew: replacing the burnt racks in '+name(brk||A),'crew: fire suppression installed','crew: double power feeds']);
  // crew dress the site: flags, banner, red carpet, a podium
  if(hr()<8||hr()>16){clock=9*60;dayTick(0);log('next morning, 09:00 · setting up for the grand opening 🎀')}else log('crew: setting up for the grand opening 🎀');const door=A._x+A._w/2;
  const fl=[put('flag','',A._x-16,46),put('flag','',A._x+A._w+12,46),put('flag','',A._x-200,46)];fl.forEach((f,i)=>setTimeout(()=>f.classList.add('on'),i*250));
  if(!A.querySelector('.banner'))A.insertAdjacentHTML('beforeend','<div class="banner">GRAND OPENING</div>');A.classList.add('gala');
  const cp=put('carpet','',door-230,40,'width:230px'),pd=put('podium','<b></b>',door-190,44),sk=[put('spk eg','',door-240,46),put('spk eg','',door-110,46)],pq=put('plaq eg','SADAMVERSE<br>officially<br>opened<br>2026<i></i>',A._x+A._w-46,52);
await sleep(200);cp.classList.add('on');pd.classList.add('on');A.classList.add('ribbon');
  await Promise.all(crew.map((w,i)=>move(w,X(door+70+i*14),80)));crew.forEach(w=>w.classList.add('fl'));
  // guests and a photographer gather on the pavement
  const g=[];for(let i=0;i<9;i++){const fromL=i%2===0,p=actor('ped'+(i%3?'':' brief'),PERSON,fromL?-30-i*10:Wd.w+10+i*10,30);['--c','--p','--hr'].forEach((v,k)=>p.style.setProperty(v,rnd([['#3b82f6','#ef4444','#f8fafc','#0f766e','#a855f7','#f59e0b'],['#1f2937','#334155','#78350f','#1e3a8a'],['#1f2937','#78350f','#facc15','#111']][k])));p.style.setProperty('--sk',rnd(['#e8b98a','#c68e5e','#f1c9a0','#a86f45']));g.push(p)}
  log('guests arriving…');await Promise.all(g.map((p,i)=>sleep(i*180).then(()=>move(p,X(door-330+i*15),46))));g.forEach(p=>p.classList.remove('fl'));
  const flash=n=>{if(reduce)return;for(let i=0;i<n;i++)setTimeout(()=>{const q=rel(g[Math.random()*g.length|0]);fx('flashbulb',q.x,q.y,'',[{transform:'scale(.3)',opacity:1},{transform:'scale(2.2)',opacity:0}],350)},i*230)};
  // the CEO's car pulls up, the CEO walks the carpet to the podium
  const car=actor('car',CAR,-110,16);car.style.setProperty('--c','#111827');log('🚘 the CEO arrives');await move(car,X(door-300),170);flash(5);
  const vip=actor('ped vip',PERSON,X(door-262),30);vip.style.setProperty('--c','#111827');vip.style.setProperty('--p','#111827');vip.style.setProperty('--hr','#111');await sleep(300);await move(vip,X(door-200),40);
  move(car,Wd.w+20,170).then(()=>car.remove());
  const mc=dress(actor('ped mc',PERSON,X(door-262),30));log('mc: ladies and gentlemen, please welcome our CEO');bubble(mc,'🎤',1800);await sleep(1800);
  for(const [m,t] of [['ceo: welcome to Sadamverse 👋',1500],['ceo: three buildings, one goal: never go down again',1800],['ceo: thank you, crew 🙏',1200]]){bubble(vip,m.slice(5),t);log(m);await sleep(t)}
  await cheer(g.concat(crew));flash(4);
  // ribbon cut: scissors, the ribbon drops, fireworks and confetti, every window lights up
  await move(vip,X(A._x+A._w-40),50);bubble(vip,'✍️',1100);log('ceo: signing the plaque');await sleep(1200);pq.classList.add('open');flash(4);log('📜 plaque unveiled');await cheer(g);
  await move(vip,X(door-9),50);bubble(vip,'✂️',1000);log('ceo: 3… 2… 1…');await sleep(1200);A.classList.add('cut');S.pop();log('🎉 Sadamverse is officially open!');
  confetti(X(door));fireworks();flash(8);await cheer(g.concat(crew,[vip]));await sleep(800);
  // everyone heads inside, the crew packs up
  vip.classList.add('in');setTimeout(()=>vip.remove(),600);
  await Promise.all(g.map((p,i)=>sleep(i*260).then(()=>move(p,X(door-9),40)).then(()=>{p.classList.add('in');setTimeout(()=>p.remove(),600)})));
  A.classList.remove('ribbon','cut');cp.classList.remove('on');pd.classList.remove('on');setTimeout(()=>{cp.remove();pd.remove();sk.forEach(x=>x.remove());mc.remove();A.classList.remove('gala')},1500);
  // the MRT is a city project: a sign goes up, a crane sets the pillars one by one, the deck follows, then the station
  log('city: government MRT project starts here 🚧');const Y=168,gv=put('gov eg','<b>PROYEK MRT</b><span>Pemerintah Kota · 2026</span>',250,46);
  const tr=document.createElement('div');tr.className='trk eg';tr.style.bottom=Y+'px';const N=9,pct=i=>i*11.5+3;
  tr.innerHTML=[...Array(N)].map((_,i)=>`<i style="left:${pct(i)}%;--h:0px"></i>`).join('');tr.style.clipPath='inset(0 100% 0 0)';tr.style.transition='clip-path .9s linear';wd.appendChild(tr);
  const pil=[...tr.children],mcr2=actor('mcr',MCR,-130,8);const crew2=crew.slice(0,4);
  for(let i=0;i<N;i++){const px=Wd.w*pct(i)/100;await move(mcr2,px-106,reduce?9999:170);mcr2.classList.add('fl');crew2.forEach((w,k)=>move(w,px-30+k*14,120));mcr2.classList.add('up');
   pil[i].style.transition='height .7s cubic-bezier(.3,1.2,.5,1)';pil[i].style.setProperty('--h',(Y-46)+'px');await sleep(reduce?0:700);dust(px+6,46,4,.8);
   tr.style.clipPath=`inset(0 ${Math.max(0,100-pct(i)-11.5)}% 0 0)`;log(`crew: MRT pillar ${i+1}/${N} and deck`);await sleep(reduce?0:500);mcr2.classList.remove('up')}
  tr.style.clipPath='inset(0 0 0 0)';move(mcr2,Wd.w+30,170).then(()=>mcr2.remove());
  const st=put('stn eg stg','<i class="sup" style="left:-6px"></i><i class="sup" style="right:-6px"></i><i class="sup" style="left:68px"></i><i class="col" style="left:10px"></i><i class="col" style="left:60px"></i><div class="st"></div><div class="gl"></div><div class="roof"></div><b>MRT · Sadamverse</b>',120,46,'height:'+(Y-46+40)+'px');
  log('crew: building the station, step by step');const mc3=actor('mcr',MCR,Wd.w+20,8);await move(mc3,X(120)+160,reduce?9999:170);mc3.classList.remove('fl');
  crew2.forEach((w,k)=>move(w,X(130)+k*22,100).then(()=>w.classList.add('weld')));
  const sp=setInterval(()=>{const q=rel(st);sparkAt(q.x+Math.random()*q.w,q.y+q.h*(.3+Math.random()*.7),2)},220);
  for(const [sel,m] of [['.sup','crew: scaffolding and temporary supports'],['.col','crew: steel columns up'],['.st','crew: stairs to the platform'],['.gl','crew: glass walls and the platform'],['.roof','crane: lifting the roof on'],['b','crew: station sign']]){
   log(m);mc3.classList.add('up');st.querySelectorAll(sel).forEach(e=>e.classList.add('on'));S.clank();dust(X(120)+75,50,4,.7);await sleep(reduce?0:1100);mc3.classList.remove('up');await sleep(reduce?0:300)}
  log('crew: temporary supports down');st.querySelectorAll('.sup').forEach(e=>e.classList.remove('on'));setTimeout(()=>st.querySelectorAll('.sup').forEach(e=>e.remove()),1000);
  move(mc3,Wd.w+30,170).then(()=>mc3.remove());clearInterval(sp);crew2.forEach(w=>w.classList.remove('weld'));
  st.dataset.y=Y+9;const mayor=dress(actor('ped vip',PERSON,X(130),30));bubble(mayor,'🚇 MRT open!',1600);log('mayor: the Sadamverse MRT line is open 🚇');await sleep(1600);mayor.classList.add('in');setTimeout(()=>mayor.remove(),600);
  setTimeout(()=>done(gv),4000);life=4;crewLeave(crew)}
 function fireworks(){if(reduce)return;S.fireworks();for(let b=0;b<4;b++)setTimeout(()=>{const x=X(200+Math.random()*700),y=190+Math.random()*80,c=rnd(['#f59e0b','#2dd4bf','#ef4444','#a855f7','#fde047']);
   for(let i=0;i<22;i++){const f=document.createElement('i');f.className='fw';f.style.cssText=`left:${x}px;bottom:${y}px;background:${c};color:${c}`;wd.appendChild(f);const a=i/22*6.283,v=30+Math.random()*16;
    f.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*v}px,${-Math.sin(a)*v}px)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*v*1.2}px,${-Math.sin(a)*v*1.2+18}px)`,opacity:0}],{duration:1300,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>f.remove()}},b*450)}
 function confetti(x){if(reduce)return;for(let i=0;i<46;i++){const c=document.createElement('i');c.className='cf';c.style.left=x+'px';c.style.bottom='170px';c.style.background=rnd(['#2dd4bf','#f59e0b','#ef4444','#a855f7','#3b82f6','#22c55e']);wd.appendChild(c);
  const a=Math.random()*Math.PI,v=60+Math.random()*120;c.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*v}px,${-Math.sin(a)*v*.6}px) rotate(200deg)`,offset:.3},{transform:`translate(${Math.cos(a)*v*1.4}px,${130+Math.random()*30}px) rotate(${400+Math.random()*400}deg)`,opacity:.9}],{duration:2200+Math.random()*900,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>c.remove()}}
 // ---------- stage 5: the campus. HQ grows into a tower, a data hall opens, trees go in. Nothing breaks it after this.
 async function stage5(){log('board: one more outage? then we go enterprise 🚀');await focus();const A=tgt();const crew=hire(10,1);
  await Promise.all(crew.map((w,i)=>sleep(i*140).then(()=>move(w,X(520+i*18),85))));await fix(brk||A,crew.slice(0,5),['crew: clearing the damage at '+name(brk||A),'crew: reinforcing the frame']);
  const mx=actor('mix',MIXER,-140,8);move(mx,X(200),120).then(()=>mx.classList.add('spin'));
  const c=await crane(A);log('crew(10): HQ goes up to 8 floors');A.classList.add('bu','grow');A.style.height='235px';A._h=235;floors(A,.62);{const bd=A.querySelector('.body');bd.innerHTML='<i></i>'.repeat(4*8);[...bd.children].forEach(i=>{if(Math.random()<.6)i.classList.add('on');if(Math.random()<.2)i.classList.add('tw')})}
  const H=building(240,200,100,{cls:'dc',brand:'Sadamverse Cloud',cols:6,rows:3});const job={on:true,box:true};crew.slice(0,5).forEach(w=>haul(w,job,X(215),X(250)));crew.slice(5).forEach(w=>haul(w,{on:true,get on(){return job.on}},X(215),X(640)));
  await Promise.all([(async()=>{for(let f=1;f<=3;f++){await lift(c,235*(.62+f*.126));floors(A,.62+f*.126);await sleep(reduce?0:700)}A.classList.remove('bu')})(),construct(H,{F:3,ms:1600})]);
  job.on=false;done(c);openSign(H);A.classList.remove('grow');await sleep(700);
  log('crew: planting trees 🌳');for(const x of [585,935,990]){put('tree',TREE,x,40);await sleep(reduce?0:260)}    log('city: a row of kiosks in front of dc-03 🏪');const ks=[880,918,956].map((x,i)=>{const k=building(x,34,40,{cls:'kios k'+i,brand:false,cols:1,rows:1});k.insertAdjacentHTML('beforeend','<div class="aw2"></div>');return k});
  for(const k of ks){crew.slice(0,3).forEach((w,i)=>move(w,X(k._x)-10+i*12,110));await construct(k,{F:1,ms:700})}
put('halte eg','<i></i><u></u>',300,46);log('city: a bus stop by the data hall 🚏');
  await cheer(crew,'🌆 Sadamverse campus · tower, data hall, 3 sites');mx.classList.remove('spin');move(mx,Wd.w+20,140).then(()=>mx.remove());life=5;crewLeave(crew)}
 // ---------- stage 6: Sadamverse Academy, a campus behind the offices; students arrive, the first graduation
 async function stage6(){log('hr: we need more engineers. let’s train them ourselves 🎓');await focus();const crew=hire(10,3);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(470+i*16),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: new fire doors']);
  const C=building(430,220,190,{cls:'far campus',brand:'Sadamverse Academy',cols:7,rows:5});C.insertAdjacentHTML('beforeend','<div class="tower"></div>');const c=await crane(C);
  const job={on:true};crew.forEach(w=>haul(w,job,X(400),X(600)));log('crew(10): building the campus');await construct(C,{F:5,ms:1100,c});job.on=false;done(c);openSign(C);dayTick(0);
    log('city: houses going up behind the station 🏠');const hs=[[128,46,62],[176,44,74],[222,46,58]].map(([x,w,h])=>{const b=building(x,w,h,{cls:'far house',brand:false,cols:2,rows:2});b.insertAdjacentHTML('beforeend','<div class="roof"></div>');return b});
  for(const h of hs){crew.slice(0,4).forEach((w,i)=>move(w,X(h._x)-10+i*12,110));await construct(h,{F:2,ms:600})}
log('🎓 Sadamverse Academy opens. first intake arriving');const st=[];for(let i=0;i<8;i++){const p=pedAt(i%2?-30:Wd.w+10,' brief');st.push(p);move(p,X(585+(i%4)*12),60+i*4)}
  await sleep(reduce?0:3200);log('academy: first graduation, caps in the air 🎓');if(!reduce){const q=rel(C);for(let i=0;i<12;i++)fx('boom',q.x+q.w*(.2+Math.random()*.6),q.y+20,'🎓',[{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translateY(-${50+Math.random()*50}px) rotate(${Math.random()*720}deg)`,opacity:0}],1400)}
  await cheer(st.concat(crew));st.forEach(p=>{p.classList.add('in');setTimeout(()=>p.remove(),600)});crewLeave(crew);await buildLot();life=6}
 // ---------- stage 7: green power. wind turbines, solar on the roofs, chargers on the street
 async function stage7(){log('board: the power bill is huge. go green ⚡');await focus();const crew=hire(8,5);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(620+i*16),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: surge protection']);
  for(const [i,x] of [880,935,990].entries()){const t=put('tb eg','<div class="bl"><i></i><i></i><i></i></div>',x,46,'height:0;transition:height 1.6s');await sleep(80);t.style.height=(200-i*18)+'px';log(`crew: wind turbine ${i+1}/3 up`);await sleep(reduce?0:1300)}
  for(const b of wd.querySelectorAll('.bld:not(.far):not(.main)')){if(!b.querySelector('.pv')){b.insertAdjacentHTML('beforeend','<div class="pv"></div>');const q=rel(b);sparkAt(q.x+q.w/2,q.y,6);log('crew: solar panels on '+name(b));await sleep(reduce?0:700)}}
  for(const x of [455,475])put('evc eg','',x,46);log('city: EV chargers on the street');await cheer(crew,'⚡ Sadamverse runs on wind and sun');life=7;crewLeave(crew)}
 // ---------- stage 8: a park in front of HQ: fountain, benches, a food truck
 async function stage8(){log('ceo: people need somewhere to breathe 🌳');await focus();const crew=hire(8,0);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(560+i*14),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: sprinklers on every floor']);
  const mx=actor('mix',MIXER,-140,8);await move(mx,X(500),140);mx.classList.add('spin','fl','pour');log('crew: pouring the plaza');await sleep(reduce?0:1500);mx.classList.remove('pour');
  put('ftn eg','<i></i>',588,40);put('bench eg','',545,40);put('bench eg','',615,40);put('tree',TREE,520,40);put('tree',TREE,630,38);log('crew: fountain, benches, trees');
  const fdt=foodTruck(-130,16);await move(fdt,X(250),120);fdt.classList.add('open');bubble(fdt,'🌮 food truck',2500);
  mx.classList.remove('spin');move(mx,Wd.w+20,140).then(()=>mx.remove());await cheer(crew,'⛲ Sadamverse park is open');await sleep(1000);move(fdt,Wd.w+20,120).then(()=>fdt.remove());crewLeave(crew);await lotFestGround();life=8}
 // ---------- stage 9: a ground station and a satellite of our own
 async function stage9(){log('cto: one region per continent. we need space 🛰️');await focus();const crew=hire(8,2);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(300+i*16),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: backup generators']);
  const d=put('dish eg','<div class="ms"></div><div class="pl"></div>',330,46,'height:0;overflow:hidden;transition:height 2s');await sleep(50);d.style.height='130px';log('crew: ground station dish');await sleep(reduce?0:2200);d.style.overflow='visible';
  log('crew: launch pad and service tower 🚀');const pd=put('pad eg','<i></i>',958,46,'height:0;overflow:hidden;transition:height 2s');await sleep(50);pd.style.height='120px';await sleep(reduce?0:2200);pd.style.overflow='visible';
  log('🌌 with a launch pad, the sky opens up: low Earth orbit');space(true);await focus();await launch('ok');if(reduce)setSats(sats+14);
  log('🛰️ sadamsat-1 in orbit · ping from anywhere');await cheer(crew);crewLeave(crew);await lotDefence();life=9}
 // ---------- stage 10: anniversary night. drones draw the logo, fireworks. After this it can't crash.
 async function stage10(){log('ceo: ten outages, ten upgrades. let’s celebrate 🌃');await focus();const crew=hire(6,1);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(600+i*16),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: final hardening, every site']);
  clock=20*60;dayTick(0);log('🌃 anniversary night show');const g=[];for(let i=0;i<10;i++)g.push(pedAt(i%2?-30:Wd.w+10));await Promise.all(g.map((p,i)=>move(p,X(480+i*18),70)));
  const S=[],R=Math.PI/180;for(let i=0;i<18;i++){const a=(25+i/17*245)*R;S.push([Math.cos(a)*20,20+Math.sin(a)*20])}for(let i=1;i<18;i++){const a=(90-i/17*245)*R;S.push([Math.cos(a)*20,-20+Math.sin(a)*20])}
  const cx=X(560),dr=S.map(()=>{const e=document.createElement('i');e.className='drn';e.style.left=cx+'px';e.style.bottom='60px';wd.appendChild(e);return e});
  await Promise.all(dr.map((e,i)=>e.animate([{transform:'translate(0,0)'},{transform:`translate(${S[i][0]*2.2}px,${-170-S[i][1]*2.2}px)`}],{duration:reduce?1:2600+i*30,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'}).finished.catch(()=>{})));
  log('drones: S for Sadamverse ✨');fireworks();await sleep(1200);fireworks();await cheer(g.concat(crew));await sleep(1500);dr.forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:900,fill:'forwards'}).onfinish=()=>e.remove());
  g.forEach(p=>walkOff(p));life=10;crewLeave(crew)}
 // ---------- stage 11: the street is full, so the next region goes up. Four shuttle flights from the pad build a spaceport in orbit,
 // then the first passengers fly on to Mars. After this it can't crash.
 const spport=()=>spc&&spc.querySelector('.spport');let spTold=0;
 // crew flights use the same two-stage rocket as every other mission, with the crew capsule on top instead of a fairing
 function capIn(R){const pl=R.querySelector('.pl');if(pl)pl.innerHTML=`<svg viewBox="${CAPSULE.v}" aria-hidden="true">${CAPSULE.g}</svg>`}
 function spBuild(){if(!spc)space(true);let sp=spport();if(!sp){sp=document.createElement('div');sp.className='spport';sp.innerHTML=SPPORT;spc.appendChild(sp)}sp.classList.toggle('lo',MOB());return sp}
 // the five spaceport modules in build order: name, where the robot arm grips it (svg units), what the log says when it is berthed
 const SPM={core:{n:'core module',x:80,y:42,t:'core module docks itself · the robot arm unfolds and the lights come on'},truss:{n:'truss and solar arrays',x:118,y:42,t:'solar arrays unroll · the spaceport has its own power'},
  ring:{n:'habitat ring',x:104,y:30,t:'the habitat ring spins up · gravity for the passengers'},depot:{n:'fuel depot and radiators',x:94,y:60,t:'propellant tanks and radiators connected · ships can refuel here'},dock:{n:'Mars dock',x:83,y:58,t:'Mars dock pressurised · the beacon is on'}};let spK='core';
 // a point of the spaceport drawing (svg units) in world units (left, bottom)
 function spPt(sp,x,y){const w=rel(wd),r=rel(sp.querySelector('svg'));return{x:(r.x-w.x+x/160*r.w)/Wd.k,y:(w.y+w.h-(r.y+y/100*r.h))/Wd.k}}
 // two-joint robot arm: shoulder on the core at (94,35.5), links of 18 and 16 units; null folds it back
 function spArm(sp,t){if(!t){sp.style.removeProperty('--a1');sp.style.removeProperty('--a2');return}const L1=18,L2=16,dx=t.x-94,dy=t.y-35.5,d=Math.min(L1+L2-.5,Math.max(4,Math.hypot(dx,dy))),th=Math.atan2(dy,dx),
  al=Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)),be=Math.acos((L1*L1+L2*L2-d*d)/(2*L1*L2)),D=180/Math.PI;sp.style.setProperty('--a1',(th-al)*D+'deg');sp.style.setProperty('--a2',(Math.PI-be)*D+'deg')}
 // the module leaves the upper stage, coasts to a hold point next to the spaceport, the arm grapples it and berths it in place
 async function spInstall(P){const sp=spBuild(),k=spK,m=SPM[k],g=sp.querySelector(`[data-p=${k}]`);if(!g)return;const T=spPt(sp,m.x,m.y),H={x:T.x-34,y:T.y-26},c=wdEl('wcap spm',P.x,P.y),tr=(q,s=1)=>`translate(${q.x-P.x}px,${P.y-q.y}px) scale(${s})`;
  log(`🔓 the upper stage lets go of the ${m.n}`);await go(c,[{transform:'none'},{transform:tr({x:P.x-14,y:P.y+8})}],reduce?1:900,'ease-out');log(`🛰️ ${m.n}: own thrusters on, coasting to the spaceport`);
  await go(c,[{transform:tr({x:P.x-14,y:P.y+8})},{transform:tr(H,.9)}],reduce?1:3000,'ease-in-out');
  if(k==='core'){log('⏸️ hold point · the core lines up for its own docking');await go(c,[{transform:tr(H,.9)},{transform:tr(T,.7),opacity:.3}],reduce?1:1600,'ease-in-out')}
  else{log(`🦾 the robot arm reaches out and grapples the ${m.n}`);spArm(sp,{x:m.x-14,y:m.y-12});S.clank();await sleep(reduce?0:1300);spArm(sp,{x:m.x,y:m.y});await go(c,[{transform:tr(H,.9)},{transform:tr(T,.7),opacity:.3}],reduce?1:1500,'ease-in-out')}
  c.remove();g.classList.add('on','new');setTimeout(()=>g.classList.remove('new'),1200);S.chime();const q=rel(sp.querySelector('svg'));sparkAt(q.x+m.x/160*q.w,q.y+m.y/100*q.h,6);
  log(`🔩 ${m.n} berthed · bolts driven, power and air connected`);await sleep(reduce?0:900);spArm(sp,null);log(`✨ ${m.t}`,'#7dd3fc');await sleep(reduce?0:1200)}
 // where the spaceport's docking port is, in world units (left, bottom)
 function spDock(sp){const w=rel(wd),r=rel(sp);return{x:(r.x-w.x+r.w/2)/Wd.k,y:(w.y+w.h-(r.y+r.h*.55))/Wd.k}}
 // the docking port under the hub, in world units (left, bottom)
 function spPort(sp){const w=rel(wd),r=rel(sp);return{x:(r.x-w.x+r.w/2)/Wd.k,y:(w.y+w.h-(r.y+r.h*85/100))/Wd.k}}
 // a passenger flight that docks the way real ones do. The two-stage rocket lifts off, the booster flies back to the pad,
 // the upper stage puts the capsule in orbit and the capsule flies on alone: hold point under the port, slow approach,
 // soft capture (the ring catches), hard capture (hooks close, airtight), then the hatch opens. Returns the docked capsule.
 async function crewUp(pad,s,board){const x=+pad.dataset.x;await padClear();const R=put('msn eg cr',ROCKET2('crew'),x+11,52);R.style.clipPath='inset(100% 0 0 0)';capIn(R);
  log('🏗 the crew rocket is stacked on the pad','#94a3b8');await stackUp(R,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],1600,'steps(6,end)');
  log('⛽ propellant load · the tanks frost over');R.classList.add('fuel');if(board)await board(R);else await sleep(reduce?0:1600);
  log('⏱️ T-10 · crew strapped in, go for launch','#f59e0b');await sleep(reduce?0:1300);
  log('🔥 ignition · lift-off with the crew!');R.classList.add('burn');S.rumble(4);for(let i=0;i<(MOB()?3:6);i++)setTimeout(()=>{dust(X(x)-6,54,2,1.8,'#f8fafc');dust(X(x)+32,54,2,1.8,'#f8fafc')},i*170);await sleep(reduce?0:900);
  R.classList.remove('fuel');const sm=setInterval(()=>{if(!R.isConnected){clearInterval(sm);return}const p=wp(R.querySelector('.rkb'));dust(p.x,Math.max(52,p.y-34),MOB()?1:3,1.1,'#e5e7eb')},120);
  setTimeout(()=>R.isConnected&&log('Max-Q · the rocket throttles down through the thickest air'),1900);
  await go(R,[{transform:'none'},{transform:tf(0,-60),offset:.36},{transform:tf(s*6,-150,s*4),offset:.7},{transform:tf(s*30,-230,s*12)}],3600,'ease-in');clearInterval(sm);
  const bp=wp(R.querySelector('.rkb'));R.querySelector('.rkb').style.visibility='hidden';R.classList.remove('burn');R.classList.add('s2');log('MECO · stage separation · the booster flips for home');boostBack(bp,x);
  await go(R,[{transform:tf(s*30,-230,s*12)},{transform:tf(s*120,-(Wd.h-185),s*58)}],2600,'ease-out');
  const P=wp(R.querySelector('.pl'));R.querySelector('.pl').style.visibility='hidden';R.classList.remove('s2');log('the capsule separates · the upper stage burns back down into the sea');
  go(R,[{opacity:1},{opacity:0,transform:tf(s*210,-(Wd.h-215),s*95)}],2400,'ease-in').then(()=>R.remove());return P}
 // the crew rides the tower lift and crosses the access arm into the capsule on top of the rocket
 const towerBoard=(g,x,who)=>async R=>{const cy=wp(R.querySelector('.pl')).y,H=Math.round(cy-52+8),tw=wdEl('sarm eg',x-16,52,`<svg viewBox="0 0 30 ${H}" width="30" height="${H}" aria-hidden="true"><path d="M4 ${H}V4h22M26 4V${H}${Array.from({length:H/22|0},(_,i)=>`M4 ${H-i*22}h22M4 ${H-i*22}l22 -22`).join('')}M26 10h12" stroke="#94a3b8" stroke-width="2" fill="none"/></svg>`);tw.style.height=H+'px';
  log(`🧑‍🚀 ${who} ride the tower lift and cross the access arm into the capsule`);for(const p of g){await sleep(reduce?0:260);go(p,[{transform:getComputedStyle(p).transform},{transform:`translateX(${x-6}px) translateY(${-(cy-60)}px)`,opacity:0}],reduce?1:1100,'ease-in').then(()=>p.remove())}
  await sleep(reduce?0:1500);log('🚪 hatch closed · the access arm swings back');S.clank&&S.clank();await go(tw,[{opacity:1},{opacity:0,transform:'translateX(-20px)'}],reduce?1:1000);tw.remove()};
 async function dockFlight(sp,ab,board){const pad=wd.querySelector('.pad');if(!pad||!sp||reduce)return null;const s=spPort(sp).x<X(+pad.dataset.x)?-1:1;
  const P=await crewUp(pad,s,board);if(!sp.isConnected)return null;const c=capsule();c.style.left=P.x+'px';c.style.bottom=P.y+'px';
  const d=spPort(sp),T={x:d.x,y:d.y-CAPH/2},H={x:T.x,y:T.y-70},tr=(q,r=0)=>`translate(${q.x-P.x}px,${P.y-q.y}px) rotate(${r}deg)`;c._P=P;c._T=T;c._H=H;c._s=s;c._tr=tr;
  await go(c,[{transform:tr(P,s*58)},{transform:tr({x:P.x+s*6,y:P.y+8},s*50)}],1200,'ease-out');
  log('🛰️ the capsule raises its orbit to catch up with the spaceport');thr(c,-6);
  await go(c,[{transform:tr({x:P.x+s*6,y:P.y+8},s*50)},{transform:tr({x:(P.x+H.x)/2,y:Math.min(H.y,(P.y+H.y)/2+10)},s*20),offset:.5},{transform:tr(H)}],3600,'cubic-bezier(.3,.5,.3,1)');
  log('⏸️ hold point · 30 m under the port, crew checks the approach');await go(c,[{transform:tr(H)},{transform:tr({x:H.x,y:H.y-2})},{transform:tr(H)}],1100,'ease-in-out');
  if(ab){log('🎯 final approach · lined up with the docking port');thr(c,4);const M={x:T.x,y:T.y-26};await go(c,[{transform:tr(H)},{transform:tr(M)}],1400,'cubic-bezier(.2,.7,.3,1)');
   S.siren(1);log('⛔ approach aborted · the docking target drifted out of line, the capsule backs away','#f59e0b');thr(c,-4);await go(c,[{transform:tr(M)},{transform:tr({x:H.x,y:H.y-8})},{transform:tr(H)}],2000,'ease-in-out');
   log('🔁 back at the hold point · lasers re-aligned, second try');await sleep(1400)}
  log('🎯 final approach · lined up with the docking port');thr(c,4);const N={x:T.x,y:T.y-7};await go(c,[{transform:tr(H)},{transform:tr(N)}],2000,'cubic-bezier(.2,.7,.3,1)');
  await sleep(400);await go(c,[{transform:tr(N)},{transform:tr(T)}],700,'ease-in');sp.classList.add('cap');S.clank();log('🔒 soft capture · the docking ring catches the capsule');
  await sleep(900);sp.classList.add('hard');S.chime();log('🔩 hard capture · hooks closed, the seal holds air · hatch open');return c}
 // the capsule comes home: back off, deorbit burn, re-entry glow, parachutes, a soft landing next to the pad
 async function undockFlight(sp,c){const pad=wd.querySelector('.pad');if(!sp||reduce){if(c)c.remove();return}sp.classList.remove('hard');log('🚪 hatch closed · hooks open');await sleep(700);
  if(!c||!c.isConnected||!pad){sp.classList.remove('cap');if(c)c.remove();return}const{_T:T,_H:H,_s:s,_tr:tr}=c;sp.classList.remove('cap');
  thr(c,-4);await go(c,[{transform:tr(T)},{transform:tr(H)}],1600,'ease-out');
  const O={x:H.x-s*40,y:H.y-6};await go(c,[{transform:tr(H)},{transform:tr(O,s*-90)}],1400,'ease-in-out');log('🔥 deorbit burn');for(let k=0;k<5;k++){thr(c,8);await sleep(reduce?0:250)}
  const L=X(+pad.dataset.x)-46-Math.random()*40,gy=52+c._h/2,E={x:(O.x+L)/2,y:Math.max(gy+120,O.y-(O.y-gy)*.45)};
  log('☄️ re-entry: the heat shield glows');c.style.filter='drop-shadow(0 0 10px #f97316)';
  await go(c,[{transform:tr(O,s*-90)},{transform:tr(E,0)}],3200,'ease-in');c.style.filter='drop-shadow(0 0 3px #e0f2fe)';
  log('🪂 drogue, then the main parachutes');const ch=document.createElement('i');ch.className='cch';c.appendChild(ch);
  await go(c,[{transform:tr(E,0)},{transform:tr({x:L,y:gy+18},0),offset:.8},{transform:tr({x:L,y:gy},0)}],4600,'cubic-bezier(.2,.6,.4,1)');
  S.clank();dust(L,52,MOB()?3:5,1,'#d6d3d1');ch.classList.add('dn');log('✅ touchdown next to the pad · the recovery crew opens the hatch','#22c55e');
  await sleep(reduce?0:2600);await go(c,[{opacity:1},{opacity:0}],900);c.remove()}
 // ---------- Mars mission: a crew flies up to the spaceport, boards the parked Mars ship, it tanks up at the depot
 // and leaves when the transfer window opens. Earth and Mars line up about every 26 months, so the next window
 // comes a few city days later. A small panel shows the ~210 day cruise, then the landing next to mars-1.
 const MARS_DAYS=210,MARS_GAP=3;
 function marsPanel(){let p=site.querySelector('.mpan');if(!p){p=document.createElement('div');p.className='mpan';site.appendChild(p)}p.classList.remove('edl','lun','live');return p}
 // a point on a circle orbit (degrees, counter-clockwise) inside the 64×64 diagram, sun in the middle
 const orbPt=(r,a)=>[32+r*Math.cos(a*Math.PI/180),32-r*Math.sin(a*Math.PI/180)];
 async function marsCruise(p){const R1=15,R2=26,A=(R1+R2)/2,C=(R2-R1)/2,B=Math.sqrt(R1*R2);
  p.innerHTML=`<svg class="orb2" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R1}" class="o"/><circle cx="32" cy="32" r="${R2}" class="o"/><path class="tr" d="M${32-R1} 32A${A} ${B} 0 0 0 ${32+R2} 32"/><circle cx="32" cy="32" r="3" fill="#fde047"/><circle class="e" r="2.2" fill="#38bdf8"/><circle class="m" r="1.9" fill="#ef4444"/><circle class="s" r="1.3" fill="#f8fafc"/></svg><div class="mt"><b>EARTH → MARS</b><span class="d">day 0 of ${MARS_DAYS}</span><i class="bar"><i></i></i><small>${flyCrew?flyCrew.join(' · '):'crew of 4'} · Red Line 1</small></div>`;
  const [e,m,sh,d,bar]=['.e','.m','.s','.d','.bar i'].map(q=>p.querySelector(q)),put2=(el,[x,y])=>{el.setAttribute('cx',x.toFixed(2));el.setAttribute('cy',y.toFixed(2))},
   notes={40:'🛰️ day 40 · small course correction burn, right on track',120:'☀️ day 120 · solar storm, the crew shelters behind the water tanks for a day',196:'🔴 day 196 · Mars ahead, the crew straps in for landing'};
  p.classList.add('on');const N=reduce?1:100;
  for(let i=0;i<=N;i++){const t=i/N,dd=Math.round(t*MARS_DAYS),E=Math.PI+t*Math.PI;
   // Earth moves 360° a year, Mars 360° in 687 days; the ship rides half an ellipse that touches both orbits
   put2(e,orbPt(R1,180+dd/365*360));put2(m,orbPt(R2,360-(MARS_DAYS-dd)/687*360));put2(sh,[32-C+A*Math.cos(E)+2*C,32-B*Math.sin(E)]);
   d.textContent=`day ${dd} of ${MARS_DAYS}`;bar.style.width=t*100+'%';for(const k in notes)if(+k<=dd&&!notes[k+'x']){notes[k+'x']=1;log(notes[k],'#7dd3fc')}
   await sleep(reduce?0:200)}}
 async function marsLanding(p){p.classList.add('edl');
  p.innerHTML=`<svg class="mls" viewBox="0 0 250 64" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="250" height="64" fill="url(#msk)"/><defs><linearGradient id="msk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1917"/><stop offset="1" stop-color="#9a3412"/></linearGradient></defs><path d="M0 52Q40 46 80 51T170 49T250 50V64H0z" fill="#b45309"/><path d="M0 57Q60 53 120 57T250 56V64H0z" fill="#92400e"/><g transform="translate(196 38)"><path d="M0 14a10 10 0 0 1 20 0z" fill="#e7e5e4" stroke="#a8a29e" stroke-width=".6"/><rect x="22" y="4" width="7" height="10" fill="#16191a" stroke="#2dd4bf" stroke-width=".6"/><circle class="led" cx="25.5" cy="7" r="1.1"/><circle class="led" cx="25.5" cy="10.5" r="1.1"/><path d="M33 14V2M30 2h6" stroke="#a8a29e" stroke-width=".8"/><text x="10" y="11" text-anchor="middle" font-size="4.2" font-weight="700" fill="#57534e">mars-1</text></g></svg><div class="cap"><i class="ch"></i><i class="cp"></i><i class="fl"></i></div><b class="lbl">MARS · landing</b>`;
  const c=p.querySelector('.cap'),W=p.clientWidth,H=p.clientHeight,ms=k=>reduce?1:k,T=(x,y)=>`translate(${x}px,${y}px)`,gx=W*.62,gy=H-22;
  log('🔥 entry · the heat shield glows as the ship hits the thin Martian air','#f97316');c.classList.add('hot');
  await go(c,[{transform:T(6,-14)},{transform:T(W*.3,H*.22)}],ms(3200),'ease-in');c.classList.remove('hot');
  log('🪂 supersonic parachute out · the heat shield drops away');c.classList.add('chute');
  await go(c,[{transform:T(W*.3,H*.22)},{transform:T(gx-8,H*.42)}],ms(3000),'ease-out');
  log('🔥 parachute cut · landing engines on');c.classList.remove('chute');c.classList.add('burn');S.rumble&&S.rumble(2);
  await go(c,[{transform:T(gx-8,H*.42)},{transform:T(gx,gy)}],ms(2600),'cubic-bezier(.3,.6,.4,1)');c.classList.remove('burn');
  c.animate([{filter:'none'},{filter:'drop-shadow(0 0 6px #fdba74)'},{filter:'none'}],600);S.chime();log('✅ touchdown on Mars, a short walk from mars-1','#22c55e');
  await sleep(reduce?0:1800);p.classList.add('live');log(`📡 mars-1 is online · ${flyCrew?flyCrew[0]+' reports in, ':''}a ping takes about 12 minutes each way`,'#22c55e');await sleep(reduce?0:3500)}
 async function marsMission(){const sp=spport();if(!sp||spBld||!sp.classList.contains('open')||spDown())return;padBusy=true;emit('launch',{kind:'shuttle'});const p0=sp.querySelector('.msh');
  const crew=newCrew('mars',WS);flyCrew=crew;try{log(`🔴 the Mars transfer window opens in a few hours · ${crewLine('mars',crew)} walk out to the pad`,'#ef4444');const pad=wd.querySelector('.pad'),x=pad?X(+pad.dataset.x):Wd.w*.8;
   const cr=[0,1,2,3].map(k=>{const q=pedAt(x-150-k*14);q.style.filter='grayscale(1) brightness(1.6)';return q});await Promise.all(cr.map((q,k)=>move(q,x-12+k*3,90)));
   const sh=await dockFlight(sp,false,towerBoard(cr,x,crewLine('mars',crew,false)));cr.forEach(q=>q.isConnected&&q.remove());await sleep(reduce?0:1200);log('🧑‍🚀 the crew floats through the dock into the Mars ship');await sleep(reduce?0:2500);
   log('🛬 the empty capsule undocks and comes home');await undockFlight(sp,sh);
   log('⛽ the Mars ship tanks up from the depot · liquid oxygen and methane');sp.classList.add('fuel','hose');await sleep(reduce?0:3500);sp.classList.remove('fuel','hose');
   log('⏱️ transfer window open · departure burn in 10 seconds','#f59e0b');await sleep(reduce?0:2000);
   log('🔥 departure burn · Red Line 1 leaves orbit for Mars','#ef4444');S.rumble&&S.rumble(3);lineOut.mars=1;depPaint();
   if(p0){p0.classList.add('burn');await go(p0,[{transform:'none'},{transform:'translate(40px,-6px)',offset:.35},{transform:'translate(420px,-70px) scale(.25)',opacity:0}],reduce?1:4200,'ease-in');p0.classList.add('away');p0.classList.remove('burn')}
   const p=marsPanel();await marsCruise(p);await marsLanding(p);
   p.classList.remove('on');setTimeout(()=>{if(!p.classList.contains('on'))p.remove()},800);
   Object.assign(WS,setCrew('mars',crew,WS));WS.mars++;wsSave();emit('world',{w:'mars',n:WS.mars,crew});
   marsAt=day+MARS_GAP;depPaint();log(`🗓️ next Mars window in about 26 months (${MARS_GAP} city days) · a new ship is docked for it`,'#94a3b8')}
  finally{padBusy=false;lineOut.mars=0;depPaint();if(p0){p0.getAnimations().forEach(a=>a.cancel());p0.classList.remove('away','burn')}}}
 // ---------- Moon line: Silver Line 1 waits at the spaceport. Three crew fly up in the crew rocket, cross over, and the ship
 // takes three days to the Moon. The landing is powered all the way down (no air, so no parachute) next to luna-1.
 // Every landing adds a light to the Moon in the city sky, and the first one opens the Moon world.
 var moonAt=0,flyCrew=null,lineOut={moon:0,mars:0},WS=(()=>{try{return Object.assign({moon:0,mars:0},JSON.parse(localStorage.getItem('city-worlds')||'{}'))}catch{return{moon:0,mars:0}}})();
 const MOON_DAYS=3,MOON_GAP=2;
 function wsSave(){try{localStorage.setItem('city-worlds',JSON.stringify(WS))}catch{}}
 function moonLights(){const m=wd.querySelector('.sky .moon');if(!m)return;m.querySelectorAll('.lb').forEach(e=>e.remove());const n=Math.min(WS.moon,5);
  for(let i=0;i<n;i++){const l=document.createElement('i');l.className='lb';l.style.left=(28+i*10)+'%';l.style.top=(48+(i%2)*14)+'%';l.style.animationDelay=i*.4+'s';m.appendChild(l)}}
 function depPaint(){const sp=spc&&spc.querySelector('.spport'),d=sp&&sp.querySelector('.dep');if(!d)return;const f=(n,k)=>lineOut[k]?'en route':n<=day?'boarding':`in ${n-day}d`;
  d.innerHTML=`<span><i class="sl"></i>SILVER LINE · MOON <em>${f(moonAt,'moon')}</em></span><span><i class="rl"></i>RED LINE · MARS <em>${f(marsAt,'mars')}</em></span>`}
 moonLights();
 async function moonCruise(p){p.innerHTML=`<svg class="orb2" viewBox="0 0 64 64" aria-hidden="true"><path class="tr" d="M18 30C26 10 46 10 50 25"/><circle cx="11" cy="35" r="8" fill="#38bdf8"/><path d="M6 32q5-4 9 1q-2 5-7 3z" fill="#22c55e"/><circle cx="55" cy="30" r="5.5" fill="#cbd5e1"/><circle cx="53.5" cy="28.5" r="1.2" fill="#94a3b8"/><circle cx="57" cy="32" r=".8" fill="#94a3b8"/><circle class="s" r="1.3" fill="#f8fafc"/></svg><div class="mt"><b class="ml">EARTH → MOON</b><span class="d">day 0 of ${MOON_DAYS}</span><i class="bar ml"><i></i></i><small>${flyCrew?flyCrew.join(' · '):'crew of 3'} · Silver Line 1</small></div>`;
  const tr=p.querySelector('.tr'),sh=p.querySelector('.s'),d=p.querySelector('.d'),bar=p.querySelector('.bar i'),L=tr.getTotalLength(),
   notes={1:'🛰️ day 1 · small course correction, the Moon grows in the window',2:'🌍 day 2 · the crew photographs the whole Earth from 300,000 km',3:'🌕 day 3 · braking burn into lunar orbit'};
  p.classList.add('on');const N=reduce?1:60;
  for(let i=0;i<=N;i++){const t=i/N,q=tr.getPointAtLength(L*t),dd=t*MOON_DAYS;sh.setAttribute('cx',q.x.toFixed(2));sh.setAttribute('cy',q.y.toFixed(2));
   d.textContent=`day ${Math.floor(dd)} of ${MOON_DAYS}`;bar.style.width=t*100+'%';for(const k in notes)if(+k<=dd+.001&&!notes[k+'x']){notes[k+'x']=1;log(notes[k],'#cbd5e1')}
   await sleep(reduce?0:200)}}
 async function moonLanding(p){p.classList.add('edl','lun');
  p.innerHTML=`<svg class="mls" viewBox="0 0 250 64" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="250" height="64" fill="#020617"/><g fill="#e2e8f0"><circle cx="20" cy="10" r=".5"/><circle cx="70" cy="18" r=".4"/><circle cx="120" cy="8" r=".5"/><circle cx="160" cy="22" r=".4"/><circle cx="230" cy="12" r=".5"/><circle cx="100" cy="26" r=".35"/></g><circle cx="130" cy="16" r="7" fill="#38bdf8"/><path d="M125 14q4-3 8 1q-2 4-6 3z" fill="#22c55e"/><path d="M0 50Q30 44 70 49T150 47T250 49V64H0z" fill="#94a3b8"/><ellipse cx="90" cy="55" rx="14" ry="2.4" fill="#64748b"/><ellipse cx="170" cy="58" rx="9" ry="1.6" fill="#64748b"/><path d="M0 57Q60 53 120 57T250 56V64H0z" fill="#78716c" opacity=".55"/><g transform="translate(196 36)"><path d="M0 14a10 10 0 0 1 20 0z" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".6"/><rect x="22" y="4" width="7" height="10" fill="#16191a" stroke="#cbd5e1" stroke-width=".6"/><circle class="led" cx="25.5" cy="7" r="1.1"/><circle class="led" cx="25.5" cy="10.5" r="1.1"/><path d="M33 14V2M30 2h6" stroke="#94a3b8" stroke-width=".8"/><text x="10" y="11" text-anchor="middle" font-size="4.2" font-weight="700" fill="#475569">luna-1</text></g></svg><div class="cap ll"><i class="ch"></i><i class="cp"></i><i class="fl"></i></div><i class="dst"></i><b class="lbl">MOON · landing</b>`;
  const c=p.querySelector('.cap'),ds=p.querySelector('.dst'),W=p.clientWidth,H=p.clientHeight,ms=k=>reduce?1:k,T=(x,y)=>`translate(${x}px,${y}px)`,gx=W*.62,gy=H-22;
  ds.style.left=gx-11+'px';ds.style.top=gy+4+'px';
  log('🌕 the lander leaves lunar orbit · powered descent, no air here so no parachute','#cbd5e1');c.classList.add('burn');
  await go(c,[{transform:T(6,-12)},{transform:T(W*.35,H*.2)}],ms(3000),'ease-in-out');
  log('🔭 pitch-over · the engine keeps braking while the crew picks a flat spot');
  await go(c,[{transform:T(W*.35,H*.2)},{transform:T(gx-6,H*.45)}],ms(2600),'ease-out');
  log('🌫️ the engine blows grey dust sideways · 10 metres, 5, contact');S.rumble&&S.rumble(2);ds.classList.add('on');
  await go(c,[{transform:T(gx-6,H*.45)},{transform:T(gx,gy)}],ms(2600),'cubic-bezier(.3,.6,.4,1)');c.classList.remove('burn');
  S.chime();log('✅ touchdown on the Moon, a short walk from luna-1','#22c55e');await sleep(reduce?0:1500);p.classList.add('live');
  log(WS.moon?`📡 luna-1 has a new crew · ${flyCrew?flyCrew[0]:'the commander'} takes the base over`:`📡 luna-1 is online · ${flyCrew?flyCrew[0]+' leaves':'first'} footprints in the grey dust. The Moon world is open`,'#22c55e');await sleep(reduce?0:3500)}
 async function moonMission(){const sp=spport();if(!sp||spBld||!sp.classList.contains('open')||spDown())return;padBusy=true;emit('launch',{kind:'shuttle'});const l0=sp.querySelector('.lsh');
  const crew=newCrew('moon',WS);flyCrew=crew;try{log(`⚪ Silver Line 1 is docked and fuelled · ${crewLine('moon',crew)} walk out to the pad for the Moon`,'#e2e8f0');const pad=wd.querySelector('.pad'),x=pad?X(+pad.dataset.x):Wd.w*.8;
   const cr=[0,1,2].map(k=>{const q=pedAt(x-150-k*14);q.style.filter='grayscale(1) brightness(1.6)';return q});await Promise.all(cr.map((q,k)=>move(q,x-12+k*3,90)));
   const sh=await dockFlight(sp,false,towerBoard(cr,x,crewLine('moon',crew,false)));cr.forEach(q=>q.isConnected&&q.remove());await sleep(reduce?0:1200);
   log('🧑‍🚀 the crew floats through the dock into Silver Line 1');await sleep(reduce?0:2200);
   log('🛬 the empty capsule undocks and comes home');await undockFlight(sp,sh);
   log('⛽ Silver Line 1 tops up its tanks from the depot');sp.classList.add('fuel','hose');await sleep(reduce?0:3000);sp.classList.remove('fuel','hose');
   log('🔥 trans-lunar injection · one long burn and Silver Line 1 heads for the Moon','#e2e8f0');S.rumble&&S.rumble(3);lineOut.moon=1;depPaint();
   if(l0){l0.classList.add('burn');await go(l0,[{transform:'none'},{transform:'translate(30px,-4px)',offset:.35},{transform:'translate(260px,-120px) scale(.25)',opacity:0}],reduce?1:4200,'ease-in');l0.classList.add('away');l0.classList.remove('burn')}
   const p=marsPanel();await moonCruise(p);await moonLanding(p);p.classList.remove('on');setTimeout(()=>{if(!p.classList.contains('on'))p.remove()},800);
   Object.assign(WS,setCrew('moon',crew,WS));WS.moon++;wsSave();moonLights();emit('world',{w:'moon',n:WS.moon,crew});
   moonAt=day+MOON_GAP;depPaint();log(`🗓️ next Silver Line flight in ${MOON_GAP} city days · a fresh ship docks at the spaceport`,'#94a3b8')}
  finally{padBusy=false;lineOut.moon=0;depPaint();if(l0){l0.getAnimations().forEach(a=>a.cancel());l0.classList.remove('away','burn')}}}
 // ---------- spaceport events and damage. A module gets damaged and repaired, never destroyed (set SP_DESTROY to true to lose it
 // and rebuild it with a new launch). While any module is damaged the shuttles stay on the ground. The robot arm carries two crew
 // out on a spacewalk to fix it. Only one spaceport event at a time, and none while a shuttle uses the pad.
 const SP_DESTROY=false,SP_HP=3,spHP={};var spEv=false;
 const spG=(sp,k)=>sp&&sp.querySelector(`[data-p=${k}]`),spOn=(sp,ks)=>ks.filter(k=>{const g=spG(sp,k);return g&&g.classList.contains('on')&&!g.classList.contains('dmg')});
 const spDown=()=>{const sp=spport();return!!sp&&!!sp.querySelector('g.dmg,g.lost')};
 const spOk=()=>{const sp=spport();return!!sp&&!spBld&&!spEv&&!padBusy&&sp.classList.contains('open')};
 // a point of the spaceport drawing on the screen (footer coordinates, for sparks and puffs)
 function spScr(sp,x,y){const q=rel(sp.querySelector('svg'));return{x:q.x+x/160*q.w,y:q.y+y/100*q.h}}
 const puff=(p,cls,dx,dy,ms=900)=>fx('puff'+(cls?' '+cls:''),p.x,p.y,'',[{transform:'translate(0,0) scale(.4)',opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.7)`,opacity:0}],reduce?1:ms);
 function spHit(k,n=1,why='a hit'){const sp=spport(),g=spG(sp,k);if(!g||!g.classList.contains('on'))return;const m=SPM[k],p=spScr(sp,m.x,m.y);spHP[k]=Math.max(0,(spHP[k]??SP_HP)-n);sparkAt(p.x,p.y,6);S.boom();g.classList.add('dmg');
  if(!g._sp)g._sp=setInterval(()=>{if(!g.isConnected||!g.classList.contains('dmg')){clearInterval(g._sp);g._sp=0;return}if(document.hidden||!onScr())return;const q=spScr(sp,m.x+Math.random()*10-5,m.y+Math.random()*6-3);sparkAt(q.x,q.y,2)},700);
  if(spHP[k]>0)log(`⚠️ ${why} damaged the ${m.n} (${spHP[k]}/${SP_HP}) · shuttle flights on hold`,'#f59e0b');
  else if(SP_DESTROY){g.classList.remove('on','dmg');g.classList.add('lost');log(`💥 ${m.n} torn apart · it has to be built again`,'#ef4444')}
  else log(`⚠️ ${m.n} offline after ${why} · shuttles grounded until repaired`,'#ef4444')}
 async function spRepair(k){const sp=spport(),g=spG(sp,k);if(!g)return;const m=SPM[k];
  if(g.classList.contains('lost')){while(padBusy||spBld)await sleep(2000);spK=k;log(`🏭 a replacement ${m.n} is built and launched`,'#94a3b8');if(!await launch('ok','spport'))g.classList.add('on');g.classList.remove('lost');spHP[k]=SP_HP;return}
  if(!g.classList.contains('dmg'))return;log(`🧑‍🚀 spacewalk · two crew suit up and the robot arm carries them to the ${m.n}`,'#38bdf8');spArm(sp,{x:m.x+4,y:m.y-4});await sleep(reduce?0:1300);
  const a=document.createElement('i');a.className='spw';a.textContent='🧑‍🚀';a.style.left=m.x+3+'px';a.style.top=m.y-5+'px';sp.appendChild(a);const iv=setInterval(()=>{if(document.hidden)return;const q=spScr(sp,m.x,m.y);sparkAt(q.x,q.y,2)},300);
  try{for(const t of [`🔧 the crew cuts away the damaged panel on the ${m.n}`,'🔩 new panel bolted on, seals and cables checked',`✅ ${m.n}: back online`]){log(t);await sleep(reduce?0:1700)}}finally{clearInterval(iv);a.remove();spArm(sp,null)}
  g.classList.remove('dmg');spHP[k]=SP_HP;S.chime();if(!spDown())log('🟢 every module is green · shuttle flights resume','#22c55e')}
 // damage from outside an event (aliens, later) gets fixed by the next free crew
 setInterval(()=>{if(!vis||document.hidden||spEv||!spc||GB||invOn||spc.querySelector('.ufo'))return;const sp=spport(),g=sp&&sp.querySelector('g.dmg,g.lost');if(!g||g._fix)return;g._fix=1;spRepair(g.dataset.p).finally(()=>{g._fix=0})},15000);
 // ---------- the spaceport in an alien attack: a target, a small laser turret, a lifeboat for the passengers
 let spEvT=-1e9,spTold2=-1e9;
 function spEvac(){const sp=spport(),pad=wd.querySelector('.pad');if(!sp||!pad||performance.now()-spEvT<60000)return;spEvT=performance.now();log('🧑‍🚀 spaceport: passengers board the lifeboat and head down to the pad','#38bdf8');
  const a=spPt(sp,80,48),b={x:X(+pad.dataset.x)+24,y:52+CAPH/2},e=capsule();e.style.left=a.x+'px';e.style.bottom=a.y+'px';const ch=document.createElement('i');ch.className='cch';e.appendChild(ch);go(e,[{transform:'none',opacity:1},{transform:`translate(${b.x-a.x}px,${a.y-b.y}px)`,opacity:1,offset:.92},{transform:`translate(${b.x-a.x}px,${a.y-b.y}px)`,opacity:0}],reduce?1:5200,'cubic-bezier(.4,0,.6,1)').then(()=>{e.remove();if(pad.isConnected){const p=pedAt(b.x);bubble(p,'😮‍💨',1800);walkOff(p)}})}
 // an alien beam hits one working module of the spaceport
 function spStrike(from,c='#a3e635',n=1){const sp=spport();if(!sp||spBld||!sp.classList.contains('open'))return false;const ks=spOn(sp,Object.keys(SPM));if(!ks.length)return false;const k=rnd(ks),m=SPM[k];beam(from,spPt(sp,m.x,m.y),c,600,6);setTimeout(()=>spHit(k,n,'an alien beam'),300);log(`👽 it fires on the spaceport's ${m.n}`,'#ef4444');setTimeout(spEvac,1600);return true}
 // an alien beam tears a module off the ISS
 function issHit(from){const el=spc&&spc.querySelector('.iss');if(!el||iss<=1)return false;const p=wp(el);beam(from,p,'#a3e635',600,7);setTimeout(()=>{pop(p);const m=wdEl('wcap',p.x,p.y);go(m,[{transform:'none'},{transform:'translate(70px,30px) rotate(200deg)',opacity:0}],2600).then(()=>m.remove());iss--;drawISS()},300);log('💥 a module was torn off the ISS','#ef4444');return true}
 // the hub's small laser turret works while the core module is up
 const spGun=()=>{const sp=spport();return!!sp&&!spBld&&sp.classList.contains('open')&&spOn(sp,['core']).length>0};
 function spShoot(u){if(!u||!u.isConnected||!spGun())return;const now=performance.now();if((u._spc||0)>now)return;u._spc=now+1400+Math.random()*600;const sp=spport();if(now-spTold2>60000){spTold2=now;log('🛰️ the spaceport turret engages','#f472b6')}
  const t=sp.querySelector('.spt');if(t)t.animate([{opacity:1},{opacity:.4},{opacity:1}],220);beam(spPt(sp,66.5,32),wp(u),'#f472b6',300,3);if(Math.random()<.7){u._hp--;u.animate([{filter:'brightness(3)'},{filter:'none'}],160)}}
 async function spRun(f){const sp=spport();if(!spOk())return;spEv=true;try{await f(sp)}finally{spEv=false;sp.classList.remove('alarm','fold','dim','thr','hkd')}}
 // a passenger shuttle to the spaceport; ab makes the first approach abort and retry from the hold point
 async function spShuttle(ab){const sp=spport();if(!sp||spDown())return;padBusy=true;emit('launch',{kind:'shuttle'});try{log('🧑‍🚀 spaceport shuttle · 6 passengers walk out to the pad','#38bdf8');const pad=wd.querySelector('.pad'),x=pad?X(+pad.dataset.x):Wd.w*.8;
   if(!spTold){spTold=1;log('ℹ️ the spaceport is a passenger hub: shuttles dock here and people change to the Mars line. The ISS is the research lab','#7dd3fc')}
   const g=[0,1,2,3,4,5].map(k=>pedAt(x-150-k*14));await Promise.all(g.map((p,k)=>move(p,x-12+k*2,90)));
   const sh=await dockFlight(sp,ab,towerBoard(g,x,'passengers'));g.forEach(p=>p.remove());
   spPax=Math.min(240,spPax+6);orbCnt();log('🪐 passengers walk into the ring · next stop Mars');await sleep(3500);
   log('🛬 undocking · the capsule comes home');await undockFlight(sp,sh)}finally{padBusy=false}}
 // a micrometeoroid punches a hole: alarm, crew moves to a safe module, the hatches close, then a spacewalk patch
 async function spLeak(sp){const k=rnd(spOn(sp,['ring','core','dock']));if(!k)return;const m=SPM[k],q=spScr(sp,m.x,m.y);
  fx('mmet',q.x-90,q.y-30,'',[{transform:'translate(0,0) rotate(18deg)'},{transform:'translate(90px,30px) rotate(18deg)'}],reduce?1:450);await sleep(reduce?0:450);
  spHit(k,1,'a micrometeoroid');sp.classList.add('alarm');S.siren(2);log(`🚨 pressure dropping in the ${m.n} · crew to the safe module, hatches closed`,'#ef4444');
  const v=setInterval(()=>{if(!document.hidden)puff(spScr(sp,m.x+3,m.y-2),'',8+Math.random()*12,-6-Math.random()*10)},MOB()?420:230);
  try{await sleep(reduce?0:3500);log('🔍 leak found · a hole the size of a grain of rice');await sleep(reduce?0:1500)}finally{clearInterval(v)}sp.classList.remove('alarm');
  await spRepair(k);log('💨 air back to normal pressure · hatches open','#22c55e')}
 // a solar storm: aurora, the arrays turn edge-on and fold in, power comes from the batteries, the lights dim
 async function spStorm(sp){log('☀️ solar storm warning · a burst from the sun arrives in minutes','#f59e0b');const au=document.createElement('div');au.className='aur';spc.appendChild(au);await sleep(40);au.classList.add('on');
  try{await sleep(reduce?0:1800);sp.classList.add('fold','dim');log('🔋 solar arrays folded in · running on batteries, lights dimmed');await sleep(reduce?0:7000);log('🌌 aurora over Sadamverse tonight · the storm is passing');await sleep(reduce?0:3000)}
  finally{sp.classList.remove('fold','dim');au.classList.remove('on');setTimeout(()=>au.remove(),2200)}log('☀️ storm over · arrays out again, full power','#22c55e')}
 // a battery pack overheats: smoke from the vents, masks on, the module is sealed so the fire runs out of air
 async function spFire(sp){const k=rnd(spOn(sp,['core','ring','depot']));if(!k)return;const m=SPM[k];sp.classList.add('alarm');S.siren(2);log(`🚨 smoke alarm in the ${m.n} · the crew puts on masks`,'#ef4444');
  const v=setInterval(()=>{if(!document.hidden)puff(spScr(sp,m.x+Math.random()*8-4,m.y-3),'gr',Math.random()*10-5,-10-Math.random()*8,1200)},MOB()?450:260);
  try{await sleep(reduce?0:2600);spHit(k,1,'a battery fire');log('🧯 fans off, the module is sealed · the fire runs out of air');await sleep(reduce?0:3200);log('🌬️ smoke scrubbed out of the air');await sleep(reduce?0:1200)}finally{clearInterval(v);sp.classList.remove('alarm')}
  await spRepair(k)}
 // the bearing of the habitat ring sticks: it slows to a stop, gets fixed, then spins up slowly
 async function ramp(a,f,t,ms){const t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/ms);a.playbackRate=f+(t-f)*k;if(k>=1)return;await sleep(50)}}
 async function spJam(sp){const rg=sp.querySelector('.rg'),an=rg&&rg.getAnimations()[0];if(!an||!spOn(sp,['ring']).length)return;
  try{log('⚙️ grinding noise from the ring bearing · the habitat ring slows down','#f59e0b');await ramp(an,1,0,reduce?1:2600);spHit('ring',1,'a stuck bearing');log('🧑‍🚀 the ring has stopped · passengers float for a while');await sleep(reduce?0:1800);
   await spRepair('ring');log('🔄 the ring spins up again, slowly');await ramp(an,0,1,reduce?1:5000)}finally{an.playbackRate=1}}
 // a piece of an old rocket will pass close: an avoidance burn lifts the spaceport a little, then drag brings it down again
 async function spDebris(sp){log('🛰️ conjunction alert · a piece of an old rocket will pass within 1 km','#f59e0b');await sleep(reduce?0:1500);const q=spScr(sp,150,50);
  fx('debr',q.x+120,q.y,'',[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${-q.x-200}px,6px) rotate(720deg)`}],reduce?1:6000);await sleep(reduce?0:900);
  log('🔥 avoidance burn · the thrusters push the spaceport a little higher');sp.classList.add('thr');sp.style.translate='0 -8px';const v=setInterval(()=>{if(document.hidden)return;puff(spScr(sp,8,44),'',-3,9,600);puff(spScr(sp,152,44),'',3,9,600)},MOB()?320:180);
  try{await sleep(reduce?0:2600)}finally{clearInterval(v);sp.classList.remove('thr')}await sleep(reduce?0:2600);log('✅ the debris passed safely under the spaceport','#22c55e');setTimeout(()=>{sp.style.translate=''},25000)}
 // someone gets into the docking computer: the port lights flash, the crew docks by hand, the SOC cleans it up
 async function spHack(sp){sp.classList.add('hkd');S.siren(2);log('🛑 intrusion on the docking computer · the port lights flash, automatic docking locked','#ef4444');const soc=crowd(4,600,660);soc.forEach(p=>bubble(p,'💻',8000));
  try{await sleep(reduce?0:2600);log('🧑‍💻 SOC: the docking network is cut off from the ground link, shuttles dock by hand for now');await sleep(reduce?0:3000);log('🔑 SOC: keys rotated, the bad firmware rolled back');await sleep(reduce?0:2400)}finally{sp.classList.remove('hkd')}
  S.chime();log('✅ docking computer clean · back to automatic','#22c55e');await bye(soc)}
 // build all five modules: each one is finished in the hangar, launched like any other mission and berthed by the robot arm
 // while the spaceport is being built (spBld), its flights own the pad
 async function spBuildAll(sp){spBld=true;try{sp.querySelectorAll('g[data-p]').forEach(g=>g.classList.remove('on'));sp.classList.remove('open');
  for(const k of Object.keys(SPM)){spK=k;const m=SPM[k],g=sp.querySelector(`[data-p=${k}]`);if(reduce){g.classList.add('on');continue}
   log(`🏭 hangar: the ${m.n} is finished and trucked to the pad`,'#94a3b8');let ok=null;for(let t=0;t<4&&!ok;t++){ok=await launch('ok','spport');if(!ok){log('🕑 next launch window soon, the module waits in the hangar');await sleep(4000)}}
   if(!ok){g.classList.add('on');log(`🛰️ ${m.n} attached`)}await sleep(1800)}
  sp.classList.add('open')}finally{spBld=false}}
 async function stage11(){log('ceo: eleven outages. the street is full, so the next region goes up 🪐');await focus();const crew=hire(6,3);
  await Promise.all(crew.map((w,i)=>sleep(i*120).then(()=>move(w,X(820+i*16),85))));if(brk)await fix(brk,crew.slice(0,4),['crew: repairing '+name(brk),'crew: refitting the pad for shuttles']);
  space(true);await focus();const sp=spBuild();sp.querySelectorAll('g[data-p]').forEach(g=>g.classList.remove('on'));sp.classList.remove('open');
  await spBuildAll(sp);
  sp.classList.add('open');moonAt=day;depPaint();log('🪐 Sadamverse Spaceport is open · a passenger hub in orbit, the ISS stays the research lab');marsAt=day;spPax=18;orbCnt();
  log('🔴 the first Mars ship is parked at the dock · it leaves when the next transfer window opens','#ef4444');await cheer(crew);crewLeave(crew);life=11}
 // ---------- bankruptcy: only after ~10× the pings, and it cools 10× slower
 async function bankrupt(){busy=true;const bs=[...wd.querySelectorAll('.bld')];bs.forEach(b=>b.classList.add('hot'));
  for(const m of ['monitor: 3 regions at 100% CPU','finance: the electricity bill has its own electricity bill','📉 Sadamverse files for bankruptcy']){log(m,'#ef4444');await sleep(reduce?500:1100)}
  if(!reduce)bs.forEach(b=>{const q=rel(b);for(let i=0;i<6;i++)fx('puff',q.x+Math.random()*q.w,q.y+Math.random()*q.h,'',[{transform:'scale(.8)',opacity:.8},{transform:`translate(${(Math.random()-.5)*60}px,-${30+Math.random()*60}px) scale(3)`,opacity:0}],1500)});
  bs.forEach(b=>b.classList.add('fall'));wd.querySelectorAll('.tree').forEach(t=>done(t));life=0;await sleep(reduce?300:1700);
  log('liquidator: selling everything except one slightly toasted rack');await sleep(1200);bs.forEach(b=>b.remove());wd.querySelectorAll('.eg,.tree,.ac').forEach(e=>e.remove());clock=7*60;sky(false);wd.classList.remove('night','dusk');wd.style.setProperty('--r',0);resetSpace();
  ft.classList.remove('big');rk.classList.remove('big');rk.querySelectorAll('.ux').forEach(u=>u.classList.remove('in'));crashes=0;god=false;load=0;
  online('active (running), back to one small rack. humble beginnings');log('$ ping sadamverse → pong · 12ms · we start again');emit('bankrupt')}
 // cheat: jump to any stage. The world is wiped, then every crash replays at full speed.
 function wipe(){wd.querySelectorAll('.bld,.eg,.tree,.ac,.jet,.rain').forEach(e=>e.remove());clock=7*60;life=0;sky(false);wd.classList.remove('night','dusk','dark');wd.style.setProperty('--r',0);resetSpace();
  ft.classList.remove('big');rk.classList.remove('big','dead','hot','warm');rk.querySelectorAll('.ux').forEach(u=>u.classList.remove('in'));crashes=0;god=false;load=0;heat=0;hit=null;brk=null}
 // a jump asked for while another is still replaying runs right after it
 async function goTo(n){if(jumping){jumpNext=n;log('⏳ queued: stage jump','#94a3b8');return}jumping=true;stopScenes();await new Promise(r=>setTimeout(r,60));act.clear();evOn=false;evBorn=[];L3.querySelector('.evgo')?.remove();spBld=false;mrt.running=false;
  const r0=reduce;busy=true;reduce=true;turbo=true;log('⏩ skipping ahead…','#f59e0b');
  try{wipe();const k=n==='b'?11:n;for(let i=0;i<k;i++){hit=null;busy=false;await explode()}if(n==='b'){reduce=r0;turbo=false;await focus();await bankrupt()}}
  finally{reduce=r0;turbo=false;busy=false;jumping=false}
  if(n===0)online('active (running), one small rack');if(crashes>=2){await focus();clock=9*60;dayTick(0)}emit('stage',{n:crashes,jump:true});if(jumpNext!==null){const m=jumpNext;jumpNext=null;await goTo(m)}}
 function godPing(){rk.classList.remove('ping');void rk.offsetWidth;rk.classList.add('ping');load++;
  emit('ping');if(load>=80){bankrupt();return}const p=Math.round(load/80*100);
  log(`$ ping sadamverse → ${godQ[load%godQ.length]} · load ${p}%`,p>75?'#ef4444':p>45?'#f59e0b':null)}
 setInterval(()=>{if(god&&!busy&&load>0)load--},40000);
 async function explode(){crashes++;const n=crashes;
  if(n===1){await bang(rk,['ERROR: stack overflow','ERROR: stack overflow ×12','ERROR: stack overflow ×4096','kernel: core temp 104°C, shutting down…']);
   await visit(['tech: reseating RAM…','tech: new thermal paste, extra'],{shout:'huh?',units:2});online('active (running), patched and upgraded to 5 units');log('$ ping sadamverse → pong · 6ms · upgraded')}
  else if(n===2){await bang(rk,['ERROR: 5 units, still too many pings','ERROR: rack at 99°C','kernel: shutting down…']);
   const s=spot(),t=tech('flip');t.style.bottom=Math.max(8,s.b-6)+'px';t.style.transform=`translateX(${s.W+8}px)`;void t.offsetWidth;t.style.transition='transform .5s ease-out';t.style.transform=`translateX(${s.W-t.offsetWidth*.55}px)`;
   const b=bubble(t,'huh… again?');b.classList.add('peek');await sleep(1800);b.remove();t.style.transform=`translateX(${s.W+20}px)`;await sleep(500);t.remove();
   await stage2();online('active (running), dc-01 server building online');log('$ ping sadamverse → pong · 4ms · building-grade')}
  else{brk=hit&&hit.isConnected?hit:tgt();hit=null;const nm=name(brk);
   await bang(brk,[`ERROR: ${nm} overloaded`,`ERROR: cooling failure in ${nm}`,`kernel: ${nm} is on fire 🔥`]);
   const S=[null,null,null,stage3,stage4,stage5,stage6,stage7,stage8,stage9,stage10,stage11][n];await S();brk=null;
   const ok=['','','','Sadamverse · 3 buildings + canteen','Sadamverse · officially open, MRT station','Sadamverse · tower, data hall, bus stop','Sadamverse · + Academy campus','Sadamverse · wind + solar powered','Sadamverse · + city park','Sadamverse · + ground station, sadamsat-1','Sadamverse · 10 years, anniversary night','Sadamverse · orbital spaceport, unbreakable'][n];
   online('active (running), '+ok);log(`$ ping sadamverse → pong · ${Math.max(1,6-Math.floor(n/2))}ms`);
   if(n>=11){god=true;load=0;log('$ ping sadamverse → pong · 1ms · it can’t crash any more (probably)')}}}

 // ---------- the Moon rock museum: the samples the crews bring home from the Moon and Mars go on show on the plaza.
 // It opens after the first mission that brings samples home, stays (localStorage 'city-museum'), and comes back
 // with the front lot. Tap it to look inside: the samples, the project files found in them, and the crew wall.
 var MU=(()=>{try{return Object.assign({moon:0,mars:0,open:0},JSON.parse(localStorage.getItem('city-museum')||'{}'))}catch{return{moon:0,mars:0,open:0}}})();
 function muSave(){try{localStorage.setItem('city-museum',JSON.stringify(MU))}catch{}}
 const MUS=()=>`<svg viewBox="0 0 96 42" width="96" height="42" aria-hidden="true"><path d="M3 14L48 2L93 14z" fill="#e7e5e4" stroke="#a8a29e"/><text x="48" y="12" font-size="5" text-anchor="middle" fill="#57534e" font-family="JetBrains Mono Variable,monospace" font-weight="800">MOON ROCKS</text><rect x="5" y="14" width="86" height="4" fill="#d6d3d1"/><g fill="#f5f5f4" stroke="#d6d3d1" stroke-width=".6"><rect x="9" y="18" width="5" height="18"/><rect x="20" y="18" width="5" height="18"/><rect x="71" y="18" width="5" height="18"/><rect x="82" y="18" width="5" height="18"/></g><rect x="29" y="18" width="38" height="18" fill="#0f172a"/><rect x="31" y="20" width="34" height="14" fill="#38bdf8" opacity=".18"/><rect x="${MU.mars?36:44}" y="29" width="8" height="7" fill="#78716c"/><ellipse cx="${MU.mars?40:48}" cy="28" rx="5" ry="3" fill="#9ca3af"/><circle cx="${MU.mars?39:47}" cy="27.4" r=".8" fill="#6b7280"/>${MU.mars?'<rect x="52" y="29" width="8" height="7" fill="#78716c"/><ellipse cx="56" cy="28" rx="4.4" ry="2.8" fill="#c2410c"/>':''}<rect x="1" y="36" width="94" height="3" fill="#a8a29e"/><rect x="0" y="39" width="96" height="3" fill="#78716c"/></svg><b>MUSEUM</b>`;
 function musPaint(){if(!lotEl||!MU.open)return null;let m=lotEl.querySelector('.mus');if(!m){m=lput('mus eg','',494,62);m.setAttribute('role','button');m.setAttribute('aria-label','Moon rock museum');m.tabIndex=0}if(m.dataset.v!==MU.moon+'/'+MU.mars){m.dataset.v=MU.moon+'/'+MU.mars;m.innerHTML=MUS()}
  const t=lotEl.querySelector('.tree[data-x="520"]');if(t)t.hidden=true;return m}
 async function musBuild(){if(!lotEl){log('🏛️ the Moon rock museum will open on the plaza once the front lot is built');return}const crew=hire(4,2);crew.forEach(w=>{w.style.bottom='44px';lotEl.appendChild(w)});
  log('🏗️ crew: building a museum on the plaza for the samples the crews brought home','#f59e0b');await Promise.all(crew.map((w,i)=>move(w,X(490+i*26),110)));crew.forEach(w=>w.classList.add('weld'));
  const m=musPaint();m.style.clipPath='inset(100% 0 0 0)';const sp=setInterval(()=>{const q=rel(m);sparkAt(q.x+Math.random()*q.w,q.y+q.h*(.3+Math.random()*.6),2)},220);
  await go(m,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],reduce?1:3200,'steps(10,end)');m.getAnimations().forEach(a=>a.cancel());m.style.clipPath='';clearInterval(sp);crew.forEach(w=>w.classList.remove('weld'));
  S.chime&&S.chime();log('🏛️ the Moon rock museum is open on the plaza · tap it to look inside','#22c55e');await Promise.all(crew.map(w=>move(w,Wd.w+30,110).then(()=>w.remove())))}
 ft.addEventListener('city',async e=>{const d=e.detail||{};if(d.type!=='mission'||!d.sci||!['moon','mars'].includes(d.w))return;
  MU[d.w]+=d.sci;const first=!MU.open;MU.open=1;muSave();
  while(wpause)await new Promise(r=>setTimeout(r,600));
  if(first){emit('ach',{id:'museum'});await musBuild()}else{musPaint();log(`🏛️ ${d.sci} new ${d.w==='moon'?'Moon':'Mars'} sample${d.sci>1?'s':''} go on show at the museum`)}});
 function musPanel(){let p=site.querySelector('.mupan');if(p){p.remove();return}p=document.createElement('div');p.className='mupan';
  const P=window.PROJECTS||[],f=(()=>{try{return JSON.parse(localStorage.getItem('city-notes')||'{}').found||[]}catch{return[]}})().filter(i=>P[i]),cw=flown(WS).slice(-4).reverse();
  p.innerHTML=`<b>🏛️ Moon rock museum</b><button type="button" class="mux" aria-label="close">✕</button><p>🌕 ${MU.moon} Moon sample${MU.moon===1?'':'s'} · 🔴 ${MU.mars} Mars sample${MU.mars===1?'':'s'}<br>🚀 ${WS.moon} Moon landing${WS.moon===1?'':'s'} · ${WS.mars} Mars landing${WS.mars===1?'':'s'}</p>`
   +(f.length?`<p>📁 project files found in the rocks:<br>${f.map(i=>`<button type="button" class="mupf" data-p="${i}">${P[i].name}</button>`).join(' ')}</p>`:'<p>📁 no project files found in the rocks yet</p>')
   +(cw.length?`<p>🧑‍🚀 crew wall<br>${cw.map(c=>`${c.w==='moon'?'⚪ Silver Line':'🔴 Red Line'} · ${c.c.join(', ')}`).join('<br>')}</p>`:'');
  p.onclick=e=>{const b=e.target.closest('[data-p]');if(b&&window.__open){window.__open(+b.dataset.p);return}if(e.target.closest('.mux'))p.remove()};site.appendChild(p)}
 site.addEventListener('click',e=>{if(e.target.closest('.mus'))musPanel()});
 site.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.mus')){e.preventDefault();musPanel()}});
 // what the game layer may read and do; every action goes through the same queue as the settings menu
 const when=e=>{try{return !!e[1](hr(),day%7)}catch{return false}};
 // wd to hush are for the yearly themes (seasons/), which draw in the street themselves. snd plays one of S's sounds, tell plays
 // a story or an event by name if it fits right now
 ft._city={wd,X,put,ped:pedAt,act:actor,move,say:bubble,dress:dressers,boom:()=>S.fireworks(),snd:(k,...a)=>{try{S[k](...a)}catch{}},seen:()=>vis,hr,day:()=>day,hush:v=>{hush=v},
  tell:async k=>{await loadSt();const s=STN[k];if(!s)return ft._city.run(k);if(!canRun(k)||!fits(s,stCtx()))return false;runSt(s);return true},
  STG,stage:()=>crashes,life:()=>life,sats:()=>sats,time:()=>$('clk')?.textContent||'',busy:()=>busy||evOn,people:()=>wd.querySelectorAll('.ac.ped').length,god:()=>god,
  goTo:n=>goTo(n),log,fit,zoom:z=>z==null?Wd.z:zoomTo(z),zmax,pan:dx=>panBy(dx),
  acts:()=>loadAc().then(l=>l.map(s=>({k:s.k,n:s.n,i:s.i,kind:s.kd||'city',v:variants(s)}))),acTap:()=>{const p=[...wd.querySelectorAll('.ped.tp')].find(x=>x.getBoundingClientRect().width);if(p)acMenu(p);return !!p},acRun:async k=>{await loadAc();const s=AC.find(x=>x.k===k);if(!s)return false;const p=pedAt(X(500));await acRun(s,p);return true},
  stories:()=>loadSt().then(l=>l.map(s=>({k:s.k,i:s.i,kind:s.kd||'city',v:variants(s)}))),
  // the Moon and Mars stories for the Event Book (worlds/stories.js plays them); a world with no pack yet lists none
  wstories:w=>Promise.all((WPACKS[w]||[]).map(f=>f().then(m=>m.default.list).catch(()=>[]))).then(l=>l.flat().map(s=>({k:s.k,i:s.i,v:variants(s,w)}))),
  all:()=>EVENTS.filter(e=>!/^cheat|\(old\)/.test(e[0])).map(e=>[e[0],TAG(e[0])]),
  events:()=>EVENTS.filter(e=>!/^cheat|\(old\)/.test(e[0])&&when(e)).map(e=>e[0]),
  run:async n=>{const e=EVENTS.find(x=>x[0]===n);if(!e||!when(e))return false;if(!await waitTurn(n,120000))return false;await runEv(e);return true},
  pause:on=>{wpause=!!on;vis=inV&&!wpause;site.classList.toggle('wo',wpause)},paused:()=>wpause,
  canShield:()=>!!hasGen(),shield:()=>shieldUp(),
  damage:()=>ruins().length+wd.querySelectorAll('.bld.fire,.kantin.fire,.stn.fire').length,
  repair:async()=>{const f=[...wd.querySelectorAll('.bld.fire,.kantin.fire,.stn.fire')].filter(b=>!b._ruin);await Promise.all([...f.map(douse),...ruins().map(rebuild)]);healAll()}};
 let hit=null,brk=null;site.addEventListener('click',e=>{const b=e.target.closest('.bld');if(!b||busy)return;hit=b;b.classList.remove('ping');void b.offsetWidth;b.classList.add('ping');rk.onclick()});
 rk.onclick=e=>{if(busy)return;if(e&&e.currentTarget===rk)hit=null;if(god){godPing();return}if(!on){on=true;ft.classList.add('up')}rk.classList.remove('ping');void rk.offsetWidth;rk.classList.add('ping');heat++;
  emit('ping');if(heat>=8){explode().then(()=>emit('stage',{n:crashes}));return}paint();L3.textContent='$ ping sadamverse → '+(heat>=6?hotQ[(heat-6)%2]:heat>=4?warmQ[heat-4]:quips[q++%quips.length])}})();// ---- detail view: media viewer, overview / README tabs, info sidebar
}
