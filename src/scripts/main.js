// Main page module: hero desk scene, skills, projects, stats, contact and the footer city loader.
// Moved out of index.html as is. The desk scene lives in hero-scene.js and loads as its own chunk, so three.js no longer holds up the rest of the page.
import {share,checkShare} from './share.js';
import {PHONE,readingDown,foldButton,foldExperience} from './phone.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
// ---- request line + typing role, same rhythm as the old site
const path='/engineers/sadamdi',pe=$('path');let i=0;
(function ty(){pe.textContent=path.slice(0,++i);if(i<path.length)setTimeout(ty,reduce?0:45);else $('ok').style.opacity=1})();
readingDown();
const roles=['Backend Engineer','System Architect','AI Agent Builder','Technology Explorer','Anime Enthusiast'];
(function(){const el=$('typed');if(reduce){el.textContent=roles[0];return}let r=0,c=0,del=false;
 (function tick(){const w=roles[r];el.textContent=w.slice(0,c);
  if(!del&&c<w.length){c++;dispatchEvent(new Event('herotype'));return setTimeout(tick,95)}
  if(!del){del=true;return setTimeout(tick,1800)}
  if(c>0){c--;return setTimeout(tick,45)}
  del=false;r=(r+1)%roles.length;setTimeout(tick,300)})()})();

// ---- three.js desk scene (hero-scene.js) loads on its own; window.__ready is set once its first frame is drawn
import('./hero-scene.js').then(m=>m.default({$,reduce})).catch(()=>{document.querySelector('.hero').classList.add('no3d');window.__ready=true});
const cl=v=>Math.min(1,Math.max(0,v));
let flipSrc=null,flipPend=null,flipAt=0,flipAn=null;// project panel flip (see flipIn)
// ---- voxel layer (voxel-fx.js, shares the three.js chunk): the intro on the first page of a visit (Intro.astro has the rules), the object that follows the scroll, the burst on the way to the playground
{const ov=$('m3i'),drop=()=>{if(!ov||!ov.isConnected)return;ov.classList.add('out');setTimeout(()=>{ov.remove();document.documentElement.classList.remove('m3i-on')},550)};
 // a weak device, or graphics level 1, never downloads the cubes (events/perf.js); the boot log types out and the page opens, or a tap opens it sooner
 const plain=()=>{const s=window.__m3shown;if(!ov||!ov.isConnected||!s)return drop();s(()=>{setTimeout(drop,Math.max(0,(window.__m3at||performance.now())+(window.__m3boot||0)-performance.now()));['pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,drop,{once:true,passive:true}))})};
 if(reduce)drop();else import('./events/perf.js').then(p=>p.lite()?plain():Promise.all([import('./voxel-fx.js'),import('./season.js').then(s=>s.introTheme()).catch(()=>{})]).then(([m,theme])=>{if(!m.default({reduce,theme}))drop()})).catch(drop)}

// ---- nav: the link of the section in view is marked, like the dock on phones
{const links=[...document.querySelectorAll('nav ul a[href^="#"]')],io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
 links.forEach(a=>{const t=document.querySelector(a.getAttribute('href'));if(t)io2.observe(t)})}
// ---- misc
const EM=['sultanadamr','gmail.com'].join('@');document.querySelectorAll('.em').forEach(e=>e.textContent=EM);
document.querySelectorAll('.em-link').forEach(a=>a.href='mailto:'+EM);
const root=document.documentElement,saved=localStorage.getItem('theme');if(saved)root.dataset.theme=saved;
$('tog').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';localStorage.setItem('theme',root.dataset.theme)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
 if(el.dataset.n){const t0=performance.now();(function c(now){const n=+el.dataset.n,p=Math.min(1,(now-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-p,3))).toLocaleString('en');if(p<1)requestAnimationFrame(c)})(t0)}
 else el.classList.add('in')}),{threshold:.15});
document.querySelectorAll('[data-n],.reveal,.ti').forEach(el=>io.observe(el));
// live numbers: project count from the data file, GitHub + visit counter from stats.php (falls back to the last known values)
{const put=(id,v)=>{const el=$(id);if(!el||!(v>0))return;el.dataset.n=v;if(el.textContent!=='0')el.textContent=(+v).toLocaleString('en')};
if(window.PROJECTS)put('stP',PROJECTS.length);
// last numbers stats.php gave this browser, so a slow or failed request never shows older ones
try{const o=JSON.parse(localStorage.getItem('stats')||'null');if(o){put('stC',o.c);put('stR',o.r);put('stV',o.v)}}catch{}
if(location.protocol.startsWith('http')&&!/localhost|127\.0/.test(location.hostname)){const live=(q,n)=>fetch('stats.php'+q,{cache:'no-store'}).then(r=>r.json()).then(d=>{put('stC',d.commits);put('stR',d.repos);put('stV',d.total_views||d.views);try{localStorage.setItem('stats',JSON.stringify({c:d.commits,r:d.repos,v:d.total_views||d.views}))}catch{}}).catch(()=>{if(n)setTimeout(()=>live('',n-1),1500)});live('?hit=1',2)}}

// ---- skills: grayscale logos drifting left, hover eases to a stop and shows colour + name (old site behaviour)
// logos are copied into src/assets/icons by scripts/vendor-icons.mjs and bundled, so nothing loads from a CDN
// the logos arrive in their own chunk; the stream starts when it does
let IC=null,ICS={};const I=f=>f,icon=f=>IC['../assets/icons/'+f];
const SK=[
 ['Go',I('go.svg'),'lang'],['TypeScript',I('typescript.svg'),'lang'],['JavaScript',I('javascript.svg'),'lang'],
 ['Python',I('python.svg'),'lang'],['Dart',I('dart.svg'),'lang'],['Java',I('java.svg'),'lang'],['PHP',I('php.svg'),'lang'],
 ['C#',I('csharp.svg'),'lang'],['C++',I('cplusplus.svg'),'lang'],['HTML',I('html5.svg'),'lang'],['CSS',I('css3.svg'),'lang'],['Rust',I('rust.svg'),'lang'],['SQL',null,'lang'],['Bash',I('bash.svg'),'lang'],
 ['Node.js',I('nodejs.svg'),'be'],['Express',I('express.svg'),'be'],['Fiber',I('fiber.svg'),'be'],['NestJS',I('nestjs.svg'),'be'],
 ['FastAPI',I('fastapi.svg'),'be'],['Prisma',I('prisma.svg'),'be'],['Socket.IO',I('socketio.svg'),'be'],['Swagger / OpenAPI',I('swagger.svg'),'be'],
 ['JWT',I('jwt.svg'),'be'],['Zod',I('zod.svg'),'be'],['Vitest',I('vitest.svg'),'be'],['Jest',I('jest.svg'),'be'],['Playwright',I('playwright.svg'),'be'],['Hono',I('hono.svg'),'be'],['Elysia',null,'be'],['Chi',null,'be'],['GORM',null,'be'],['Mongoose',I('mongoose.svg'),'be'],['Drizzle',I('drizzle.svg'),'be'],
 ['PostgreSQL',I('postgresql.svg'),'data'],['PostGIS',null,'data'],['MongoDB',I('mongodb.svg'),'data'],['Redis',I('redis.svg'),'data'],
 ['MySQL',I('mysql.svg'),'data'],['SQLite',I('sqlite.svg'),'data'],['MinIO',I('minio.svg'),'data'],['Firebase',I('firebase.svg'),'data'],['Supabase',I('supabase.svg'),'data'],['pgvector',null,'data'],['Amazon S3',I('aws.svg'),'data'],
 ['React',I('react.svg'),'fe'],['Vite',I('vite.svg'),'fe'],['Tailwind CSS',I('tailwindcss.svg'),'fe'],['three.js',I('threejs.svg'),'fe'],['Flutter',I('flutter.svg'),'fe'],['Vue',I('vue.svg'),'fe'],['Next.js',I('nextjs.svg'),'fe'],['Pinia',I('pinia.svg'),'fe'],['Astro',I('astro.svg'),'fe'],['Leaflet',I('leaflet.svg'),'fe'],['Riverpod',null,'fe'],['TanStack Query',I('tanstackquery.svg'),'fe'],['Zustand',I('zustand.webp'),'fe'],['MapLibre',I('maplibre.svg'),'fe'],
 ['Gemini',I('gemini.svg'),'ai'],['OpenAI',I('openai.svg'),'ai'],['MCP',I('mcp.svg'),'ai'],['PyTorch',I('pytorch.svg'),'ai'],['LightGBM',I('lightgbm.svg'),'ai'],['scikit-learn',I('scikitlearn.svg'),'ai'],['Hugging Face',I('huggingface.svg'),'ai'],['OpenCV',I('opencv.svg'),'ai'],['ML Kit',null,'ai'],['OpenClaw',I('openclaw.svg'),'ai'],['Hermes',I('hermes.webp'),'ai'],['Muse',I('meta.svg'),'ai'],
 ['Docker',I('docker.svg'),'ops'],['Nginx',I('nginx.svg'),'ops'],['Linux',I('linux.webp'),'ops'],['GitHub Actions',I('githubactions.svg'),'ops'],
 ['Cloudflare',I('cloudflare.svg'),'ops'],['Vercel',I('vercel.svg'),'ops'],['PM2',I('pm2.svg'),'ops'],['Prometheus',I('prometheus.svg'),'ops'],['Tailscale',I('tailscale.svg'),'ops'],['Cisco',I('cisco.svg'),'ops'],['Nmap',I('nmap.webp'),'ops'],['Railway',I('railway.svg'),'ops'],['Google Cloud',I('googlecloud.svg'),'ops'],['AWS',I('aws.svg'),'ops'],
 ['Git',I('git.svg'),'tools'],['GitHub',I('github.svg'),'tools'],['VS Code',I('vscode.svg'),'tools'],['Cursor',I('cursor.svg'),'tools'],['Claude Code',I('claude.svg'),'tools'],['Codex',I('openai.svg'),'tools'],['GitHub Copilot',I('githubcopilot.svg'),'tools'],['Antigravity',I('antigravity.svg'),'tools'],['OpenCode',I('opencode.svg'),'tools'],['JetBrains',I('jetbrains.svg'),'tools'],['Arduino',I('arduino.svg'),'tools'],
 ['Android Studio',I('androidstudio.svg'),'tools'],['Postman',I('postman.svg'),'tools'],['Figma',I('figma.svg'),'tools'],['pnpm',I('pnpm.svg'),'tools'],['Storybook',I('storybook.svg'),'tools'],
 ['Project IDX',I('project-idx.webp'),'tools'],['NetBeans',I('netbeans.svg'),'tools'],['Replit',I('replit.svg'),'tools'],
 ['Termux',I('termux.webp'),'tools'],['Flowgorithm',I('flowgorithm.webp'),'tools']];
const SKC=[['all','All'],['lang','Languages'],['be','Backend & APIs'],['data','Databases & storage'],['fe','Frontend & mobile'],['ai','AI'],['ops','DevOps & cloud'],['tools','Tools']];
const skb=$('skb'),skf=$('skf');let skEls=[],skW=0,spd=1,tsp=1,sf='all',hover=false;const GAP=104;
skf.innerHTML=SKC.map(([k,n])=>`<button class="chip" data-k="${k}" aria-pressed="${k==='all'}">${n}</button>`).join('');
$('skl').innerHTML=SKC.slice(1).map(([k,n])=>`<span><b>${SK.filter(s=>s[2]===k).length}</b> ${n.toLowerCase()}</span>`).join('');
const ini=n=>n.replace(/[^A-Za-z0-9 ]/g,'').split(' ').map(w=>w[0]).join('').slice(0,3).toUpperCase();
// a stream, not a rebuild: tiles spawn at the right edge, drift left and are dropped once off the left edge.
// switching category only swaps the queue, so the old tiles finish their trip (a bit faster) while the new ones follow in.
const skList=()=>sf==='all'?SK:SK.filter(s=>s[2]===sf);let skQ=skList(),skI=0,skBoost=0;
const skImg={};import('./icons.js').then(m=>{IC=m.default;ICS=m.SIZES;SK.forEach(([n,f])=>{if(f){const i=new Image();i.src=icon(f);skImg[n]=i}});skFill()});
function skMake(x){const [n,src]=skQ[skI++%skQ.length];const d=document.createElement('div');d.className='sk';
 d.innerHTML=`<div class="tile">${src?`<img src="${icon(src)}" alt="" style="--z:${ICS[src]||1}">`:`<b class="ini">${ini(n)}</b>`}</div><span>${n}</span>`;
 const im=d.querySelector('img');if(im)im.onerror=()=>{im.replaceWith(Object.assign(document.createElement('b'),{className:'ini',textContent:ini(n)}))};
 d.title=n;d._x=x;d.style.left='0';d.style.opacity='0';d.style.transform=`translate3d(${x}px,0,0)`;d.style.willChange='transform,opacity';skb.appendChild(d);skEls.push(d);return d}
function skFill(){if(!IC)return;const W=skb.clientWidth;let r=skEls.length?skEls[skEls.length-1]._x:-GAP+24;while(r<W+GAP){r+=GAP;skMake(r)}}
skf.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;skf.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));if(sf===b.dataset.k)return;sf=b.dataset.k;skQ=skList();skI=0;{const W=skb.clientWidth;skEls=skEls.filter(d=>{if(d._x>W-30){d.remove();return false}d.classList.add('old');return true})}};
$('sksp').onchange=e=>{tsp=spd=+e.target.value};
// hovering anywhere on the track eases it to a stop; leaving eases it back (frame-rate independent)
skb.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;tsp=0}});let tapAt=null;skb.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')tapAt=[e.clientX,e.clientY]});skb.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||!tapAt)return;const m=Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1]);tapAt=null;if(m>12)return;const tile=e.target.closest('.sk');skb.querySelectorAll('.sk.on').forEach(x=>x!==tile&&x.classList.remove('on'));if(tile&&!tile.classList.contains('on')){tile.classList.add('on');hover=true;tsp=0;skb.classList.add('held')}else skRel()});const skRel=()=>{skb.querySelectorAll('.sk.on').forEach(x=>x.classList.remove('on'));hover=false;tsp=+$('sksp').value;skb.classList.remove('held')};document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&hover&&!skb.contains(e.target))skRel()});skb.addEventListener('pointercancel',()=>tapAt=null);skb.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;hover=false;tsp=+$('sksp').value});
let skT=performance.now(),skVis=true,skBW=skb.clientWidth;new IntersectionObserver(([e])=>{skVis=e.isIntersecting},{rootMargin:'100px'}).observe(skb);new ResizeObserver(()=>{skBW=skb.clientWidth}).observe(skb);
(function skLoop(now){if(!skVis||document.hidden){skT=now||performance.now();requestAnimationFrame(skLoop);return}const dt=Math.min(.05,((now||skT)-skT)/1000);skT=now||skT;
 if(!reduce){spd+=(tsp-spd)*(1-Math.exp(-dt*(tsp?2.2:5)));const dx=spd*48*dt;
  const W=skBW,FADE=56;let old=0;
  for(let i=skEls.length-1;i>=0;i--){const d=skEls[i];d._x-=dx;
   if(d._x<-GAP){if(d.classList.contains('on'))skRel();d.remove();skEls.splice(i,1);continue}if(d.classList.contains('old'))old++;
   const o=Math.max(0,Math.min(1,(d._x+40)/FADE,(W-d._x-24)/FADE));d.style.transform=`translate3d(${d._x.toFixed(2)}px,0,0)`;const ta=d.classList.contains('old')?.4:1;d._a=(d._a??1)+(ta-(d._a??1))*(1-Math.exp(-dt*3));d.style.opacity=(d._a*o).toFixed(3)}
  skFill()}else if(!skEls.length){skFill();skEls.forEach(d=>d.style.transform=`translate3d(${d._x}px,0,0)`)}requestAnimationFrame(skLoop)})();
skFill();

// ---- resume line fills as you scroll through it
const tl=$('tl'),tlf=$('tlFill');
// oldest at the top of each group, newest at the bottom: the tree grows upward through time
(()=>{let grp=[];const flush=()=>{grp.sort((a,b)=>b.y-a.y||b.z-a.z||a.k-b.k);let at=grp.anchor;grp.forEach(({e},j)=>{e.classList.toggle('r',j%2===1);at.after(e);at=e});grp=[]};
 [...tl.children].forEach((e,k)=>{if(e.classList.contains('tl-g')){if(grp.length)flush();grp.anchor=e}else if(e.classList.contains('ti'))grp.push({e,k,y:+(e.querySelector('.yr').textContent.match(/\d{4}/)||[0])[0],z:(t=>/present/i.test(t)?9999:+((t.match(/\d{4}/g)||[0]).pop()))(e.querySelector('.yr').textContent)})});if(grp.length)flush()})();
// phones: Experience starts with its three newest entries
foldExperience(tl);
// thumbnails + links into the project viewer for entries that have a project
setTimeout(()=>{const PIC={'HIMATIF Encoder website':'assets/himatif-store.webp','Gemini · OpenAI':'assets/himatif-enco.webp'}; // two entries share one project: each gets its own picture
 const TLP={'Kelilink':'Kelilink','Soko':'Soko','HIMATIF Encoder website':'HIMATIF Encoder platform','SekitarKampus':'SekitarKampus','TalentHub':'TalentHub','Tastify':'Tastify','Gemini · OpenAI':'HIMATIF Encoder platform'};
tl.querySelectorAll('.tc').forEach(c=>{const at=c.querySelector('.at').textContent;const key=Object.keys(TLP).find(k=>at.includes(k));if(!key)return;
 const i=P.findIndex(p=>p.name===TLP[key]);if(i<0)return;const p=P[i];const m=PIC[key]?{src:PIC[key]}:p.media.find(x=>x.kind!=='video'&&x.kind!=='diagram')||(p.img?{src:p.img}:null);
 if(m)c.insertAdjacentHTML('afterbegin',`<div class="tth"><img src="${m.src}" alt="" loading="lazy"></div>`);
 c.insertAdjacentHTML('beforeend',`<button class="tmore" type="button">${esc(p.name)} details →</button>`);c.querySelector('.tmore').onclick=()=>open_(i)});layTL()});
// any card tilts toward the pointer in 3D with a soft glare (mouse/pen only; touch keeps the scroll-in animations), one rAF per frame
if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){const SEL='.card,.tc,.stat,.tth';let cur=null,ev=null,raf=0;
 const apply=()=>{raf=0;if(!cur||!ev)return;if(cur.classList.contains('tc')&&!cur.parentNode.classList.contains('in'))return;
  const r=cur.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5,big=r.width>700?.45:1;
  cur.style.transform=`perspective(1000px) rotateY(${x*12*big}deg) rotateX(${-y*10*big}deg) translateZ(10px)`;
  let g=cur.querySelector(':scope>.glare');if(!g){g=document.createElement('span');g.className='glare';cur.appendChild(g)}
  g.style.background=`radial-gradient(420px circle at ${(x+.5)*100}% ${(y+.5)*100}%,rgba(45,212,191,.16),transparent 60%)`;g.style.opacity=1};
 const leave=c=>{c.style.transform='';c.classList.remove('t3d-on');const g=c.querySelector(':scope>.glare');if(g)g.style.opacity=0};
 document.addEventListener('pointermove',e=>{const c=e.target.closest(SEL);const c2=c&&c.classList.contains('tth')?c.closest('.tc'):c;
  if(c2!==cur){if(cur)leave(cur);cur=c2;if(cur)cur.classList.add('t3d','t3d-on')}ev=e;if(cur&&!raf)raf=requestAnimationFrame(apply)},{passive:true});
 document.addEventListener('pointerleave',()=>{if(cur)leave(cur);cur=null})}
// stagger left/right cards so they interlock instead of leaving half of every row empty
function layTL(){const items=[...tl.children].filter(e=>!e.classList.contains('tl-line'));
 if(innerWidth<=860){items.forEach(e=>e.removeAttribute('style'));tl.style.height='';return}
 let L=0,R=0,last=-1e9;items.forEach(e=>{e.style.position='absolute';e.style.left='0';
  if(e.classList.contains('tl-g')){e.style.width='100%';e.style.margin='0';const top=Math.max(L,R)+(L||R?36:0);e.style.top=top+'px';L=R=top+e.offsetHeight+28;last=-1e9;return}
  const r=e.classList.contains('r');const top=Math.max(r?R:L,last+90);e.style.top=top+'px';last=top;const b=top+e.offsetHeight;r?R=b:L=b});
 tl.style.height=Math.max(L,R)+'px'}
const tlc=$('tlCube');layTL();addEventListener('resize',layTL);document.fonts?.ready.then(layTL);addEventListener('load',layTL);let tlQ=0,tlV=true,tlP=-1;new IntersectionObserver(([e])=>{tlV=e.isIntersecting},{rootMargin:'200px'}).observe(tl);const tlU=()=>{tlQ=0;const r=tl.getBoundingClientRect();const pr=cl((innerHeight*.6-r.top)/r.height);if(Math.abs(pr-tlP)<.001)return;tlP=pr;tlf.style.height=(pr*100)+"%";tlc.style.transform=`rotateX(${pr*720}deg) rotateY(${pr*540}deg)`};addEventListener('scroll',()=>{if(tlV&&!tlQ)tlQ=requestAnimationFrame(tlU)},{passive:true});tlU();

// ---- media for every project (real screenshots, design renders, demo clips) from assets/media.js
const MED=window.MEDIA||{};const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=window.PROJECTS||[];P.forEach(p=>{p.media=MED[p.repo||p.name]||MED[p.name]||[];
 if(!p.media.length&&p.img&&!/\.svg$/.test(p.img))p.media=[{src:p.img,kind:'web',cap:p.demo?'Live site':'Preview'}]});
const byName=n=>P.find(p=>p.name===n)||{media:[]};
function phones(el,imgs,start=0){el.innerHTML=[0,1,2].map(k=>`<div class="ph${k===1?' mid':''}">${imgs.map((s,j)=>`<img src="${s}" alt="" loading="lazy" class="${(j===(start+k*2)%imgs.length)?'on':''}">`).join('')}</div>`).join('');
 if(reduce)return;let n=start;setInterval(()=>{n=(n+1)%imgs.length;el.querySelectorAll('.ph').forEach((ph,k)=>ph.querySelectorAll('img').forEach((im,j)=>im.classList.toggle('on',j===(n+k*2)%imgs.length)))},2600)}
function browser(el,items){if(!el||!items.length)return;el.innerHTML=`<div class="bfc"><div class="bf"><div class="tb"><i></i><i></i><i></i></div><div class="sc">${items.map((m,j)=>`<img loading="lazy" src="${m.src}" alt="${esc(m.cap)}" class="${j?'':'on'}">`).join('')}</div><span class="cap">${esc(items[0].cap)}</span></div></div>`;
 if(reduce)return;let n=0;const ims=el.querySelectorAll('.sc img'),cap=el.querySelector('.cap');setInterval(()=>{n=(n+1)%ims.length;ims.forEach((im,j)=>im.classList.toggle('on',j===n));cap.textContent=items[n].cap},3000)}
phones($('klPhones'),byName('Kelilink').media.filter(m=>m.kind==='mobile').map(m=>m.src));
browser($('skShots'),byName('SekitarKampus').media.filter(m=>m.kind==='web'));

// ---- projects grid
const grid=$('grid'),COL=['#0f766e','#1f3b37','#134e4a','#7c2d12','#1e3a8a','#3f3f46'];
function cover(p,i){const m=p.media,web=m.filter(x=>x.kind==='web'||x.kind==='design'),mob=m.filter(x=>x.kind==='mobile'),art=m.filter(x=>x.kind==='art'||x.kind==='logo');
 if(web.length)return `<img loading="lazy" src="${web[0].src}" alt="${esc(p.name)} preview">`;
 if(mob.length)return `<div class="phones">${mob.slice(0,3).map((s,k)=>`<div class="ph${k===1?' mid':''}"><img class="on" src="${s.src}" alt="" loading="lazy"></div>`).join('')}</div>`;
 if(art.length)return `<div class="cover-art"><img loading="lazy" src="${art[0].src}" alt="${esc(p.name)}"></div>`;
 return p.img?`<img loading="lazy" src="${p.img}" alt="${esc(p.name)} preview">`:`<div class="cover" style="background:linear-gradient(135deg,${COL[i%COL.length]},#141413)">${esc(p.name)}<small>${esc(p.langs.slice(0,3).join(' · '))}</small></div>`}
const fb=p=>p.fe||p.be?`<dl class="fb">${p.fe?`<div><dt>FE</dt><dd>${esc(p.fe)}</dd></div>`:''}${p.be?`<div><dt>BE</dt><dd>${esc(p.be)}</dd></div>`:''}</dl>`:'';
const cnt_=p=>{const m=p.media,c=k=>m.filter(x=>x.kind===k).length,s=[];if(c('web')+c('design'))s.push(`${c('web')+c('design')} web`);if(c('mobile'))s.push(`${c('mobile')} mobile`);if(c('video'))s.push(`${c('video')} video`);return s.join(' · ')};
grid.innerHTML=P.map((p,i)=>`<article class="card" data-i="${i}" data-cat="${p.cat}" tabindex="0" role="button" aria-label="Open ${esc(p.name)} details">
<div class="shot">${cover(p,i)}<span class="badge">${p.private?'private':p.demo?'live':'repo'}${cnt_(p)?' · '+cnt_(p):''}</span></div><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p>
${fb(p)||`<div class="lang">${p.langs.slice(0,4).map(l=>`<span>${esc(l)}</span>`).join('')}</div>`}
<div class="acts">${p.demo?`<a class="demo" href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>`:''}${p.url?`<a href="${p.url}" target="_blank" rel="noopener">Repo ↗</a>`:''}<span>Details</span></div></article>`).join('');
// cards come in with the scroll where the browser can drive it in CSS (site.css, "scroll motion"); elsewhere on first sight
if(!reduce){const sd=CSS.supports('animation-timeline','view()'),cio=sd?null:window.__cio||(window.__cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const c=e.target;window.__cio.unobserve(c);c.classList.add('pop');requestAnimationFrame(()=>c.classList.remove('pre'));setTimeout(()=>c.classList.remove('pop'),1600)}),{threshold:.12}));
 grid.querySelectorAll('.card').forEach((c,i)=>{c.style.setProperty('--ry',(i%3-1)*-18+'deg');if(sd){c.style.setProperty('--r0',(i%3)*12+'%');c.style.setProperty('--r1',(i%3)*12+70+'%')}else{c.classList.add('pre');c.style.setProperty('--d',(i%3)*90+'ms');cio.observe(c)}})}
// phones start with the first six projects; the button, a filter or a search shows the rest (.fold-i only hides in the phone layout)
const FIRST=6;let f='all',q='',all=false;const cnt=$('count'),moreB=foldButton('grid-more','grid',`show all ${P.length}`,'show fewer',o=>{if(o===all)return;all=o;apply()});cnt.before(moreB.el);PHONE.addEventListener('change',()=>apply());
function apply(){let n=0;grid.querySelectorAll('.card').forEach(c=>{const p=P[c.dataset.i];const hay=(p.name+' '+p.desc+' '+p.langs.join(' ')+' '+(p.fe||'')+' '+(p.be||'')+' '+(p.topics||[]).join(' ')).toLowerCase();
 const ok=(f==='all'||p.cat.split(' ').includes(f))&&(!q||hay.includes(q));c.classList.toggle('hide',!ok);n+=ok});
 const plain=f==='all'&&!q,cut=plain&&!all&&n>FIRST;grid.querySelectorAll('.card').forEach((c,i)=>c.classList.toggle('fold-i',cut&&i>=FIRST));moreB.el.hidden=!plain||P.length<=FIRST;
 cnt.textContent=`${cut&&PHONE.matches?FIRST:n} of ${P.length} projects`;
 // nothing matches: say so where the cards were, with a way back to the full list
 let em=$('pEmpty');if(n){em?.remove();return}if(!em){em=document.createElement('p');em.id='pEmpty';em.className='p-empty';grid.after(em)}
 em.innerHTML=`$ grep "${esc(q||f)}" ~/projects <b>no match</b> <button type="button">show all 18</button>`.replace('18',P.length);em.querySelector('button').onclick=()=>{q='';f='all';$('q').value='';document.querySelectorAll('#more .chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f==='all'));moreB.set(true);apply();$('q').focus()}}
document.querySelectorAll('#more .chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('#more .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));f=b.dataset.f;apply()});
$('q').oninput=e=>{q=e.target.value.trim().toLowerCase();apply()};apply();

// ---- terminal stats: type the command, then print the rows
(()=>{const tm=document.querySelector('.term'),ty=tm.querySelector('.typ'),s=ty.dataset.t;
 const go=()=>{if(reduce){ty.textContent=s;tm.classList.add('on');return}let k=0;const t=setInterval(()=>{ty.textContent=s.slice(0,++k);if(k>=s.length){clearInterval(t);tm.classList.add('on');tm.querySelectorAll('.tr').forEach((r,j)=>r.style.transitionDelay=j*120+'ms')}},38)};
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();go()}},{threshold:.4}).observe(tm)})();
// ---- section links land below the fixed nav and, when the music pill was dragged to the top of the screen, below the pill too
{const pl=$('mpPill'),nv=document.querySelector('nav'),root=document.documentElement;let q=0;
 const pad=()=>{q=0;let t=(nv?nv.getBoundingClientRect().bottom:56)+10;if(pl&&!pl.hidden&&getComputedStyle(pl).display!=='none'){const r=pl.getBoundingClientRect();if(r.height&&r.top<innerHeight*.35)t=Math.max(t,r.bottom+12)}root.style.scrollPaddingTop=Math.round(t)+'px'};
 const later=()=>{if(!q)q=requestAnimationFrame(pad)};pad();addEventListener('resize',later);
 if(pl)new MutationObserver(later).observe(pl,{attributes:true,attributeFilter:['style','hidden','class']})}
// ---- projects ring: real screenshots on a CSS 3D carousel, drag to spin, tap to open; paused offscreen
(()=>{const box=$('p3d'),ring=$('ring');const L=P.map((p,i)=>({p,i,m:p.media.find(m=>m.kind==='web'||m.kind==='design')||p.media.find(m=>m.kind==='mobile')})).filter(x=>x.m).slice(0,12);
 if(L.length<4){box.remove();return}const n=L.length,w=ring.offsetWidth||220,R=Math.round(w/2/Math.tan(Math.PI/n))+24;
 ring.innerHTML=L.map((x,k)=>`<div class="pc" data-i="${x.i}" style="transform:rotateY(${k*360/n}deg) translateZ(${R}px)"><img src="${x.m.src}" alt="" loading="lazy"><span>${esc(x.p.name)}</span></div>`).join('');
 let a=0,v=reduce?0:.12,drag=null,moved=0,vis=false,raf=0;
 const draw=()=>{ring.style.transform=`translateZ(${-R}px) rotateX(-8deg) rotateY(${a}deg)`};
 const loop=()=>{raf=0;if(!vis)return;if(!drag){a-=v;v+=((reduce?0:.12)-v)*.02}draw();raf=requestAnimationFrame(loop)};
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(box);
 box.addEventListener('pointerdown',e=>{drag={x:e.clientX,a};moved=0;v=0});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;moved=Math.max(moved,Math.abs(dx));const na=drag.a+dx*.35;v=(a-na)*.5;a=na},{passive:true});
 addEventListener('pointerup',e=>{if(!drag)return;drag=null;if(moved<6){const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pc');if(c)open_(+c.dataset.i)}});
 // a touch that turns into a page scroll ends in pointercancel, not pointerup: let go there too, or the ring stays held and stops turning (phones)
 addEventListener('pointercancel',()=>{drag=null});addEventListener('blur',()=>{drag=null});
 draw()})();// ---- CV envelope: scratch the wax seal (or tap "just open it"), the flap opens, the CV slides out, then read or download
(()=>{const btn=$('cvBtn'),box=$('cvx'),env=$('env'),cv=$('seal'),g=cv.getContext('2d');let opened=false,down=false,last=null,full=1;
 const paint=()=>{g.globalCompositeOperation='source-over';g.clearRect(0,0,140,140);const r=g.createRadialGradient(56,52,8,70,70,70);r.addColorStop(0,'#f2c66d');r.addColorStop(1,'#b7791f');g.fillStyle=r;g.beginPath();g.arc(70,70,66,0,7);g.fill();
  g.strokeStyle='rgba(120,70,10,.5)';g.lineWidth=3;g.beginPath();g.arc(70,70,50,0,7);g.stroke();g.fillStyle='#7a4a0e';g.font='700 34px "JetBrains Mono Variable",Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('SA',70,72)};
 const left=()=>{const d=g.getImageData(0,0,140,140).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>40)n++;return n/(d.length/16)};
 let run=0;const letter=$('letter'),clear=()=>{run++;box.classList.remove('read','unf');box.querySelectorAll('.cv-fold').forEach(e=>e.remove());letter.style.visibility=''};
 // unfold: take over from the letter once it is clear of the envelope, open the top third, then the bottom third, then settle onto the real page
 async function unfold(id){const img=box.querySelector('.cv-pages img'),pages=box.querySelector('.cv-pages');
  try{await img.decode()}catch{}
  if(id!==run)return;if(reduce||!img.offsetWidth||!letter.animate){box.classList.add('read');return}
  const B=box.getBoundingClientRect(),L=letter.getBoundingClientRect(),R=img.getBoundingClientRect(),P=pages.getBoundingClientRect();
  const f=document.createElement('div');f.className='cv-fold';f.style.cssText=`left:${R.left-B.left}px;top:${R.top-B.top}px;width:${R.width}px;height:${R.height}px`;
  // flat panels only: a fold is a panel scaled to nothing at its crease and back out on the other side (3D faces fail to paint on phones)
  const panel=(k,origin,sy,blank)=>{const e=document.createElement('i');e.style.cssText=`top:${k*33.3}%;transform-origin:${origin};transform:scaleY(${sy})`;if(blank)e.className='blank';else{e.style.backgroundImage=`url("${img.currentSrc||img.src}")`;e.style.backgroundPosition=`0 ${k*50}%`}f.appendChild(e);return e};
  panel(1,'50% 50%',1);
  const lo=panel(2,'50% 0',0),hi=panel(0,'50% 100%',0),cover=panel(1,'50% 0',1,true);
  const cx=R.left+R.width/2,cy=R.top+R.height/2,sm=Math.min(1,innerHeight*.84/R.height);
  const at=(x,y,k)=>`translate(${x-cx}px,${y-cy}px) scale(${k})`,from=at(L.left+L.width/2,L.top+L.height/2,L.width/R.width),mid=at(innerWidth/2,innerHeight/2,sm);
  f.style.transform=from;box.appendChild(f);letter.style.visibility='hidden';box.classList.add('unf');
  const go=(el,kf,d,e='cubic-bezier(.45,0,.2,1)')=>{const a=el.animate(kf,{duration:d,easing:e,fill:'forwards'});return a.finished.then(()=>{try{a.commitStyles()}catch{}a.cancel()},()=>{})};
  await go(f,[{transform:from},{transform:mid}],600);if(id!==run)return;
  const up=[{transform:'scaleY(0)',filter:'brightness(.78)'},{transform:'scaleY(1)',filter:'brightness(1)'}];
  await go(cover,[{transform:'scaleY(1)',filter:'brightness(1)'},{transform:'scaleY(0)',filter:'brightness(.78)'}],300,'cubic-bezier(.5,0,1,1)');if(id!==run)return;
  cover.remove();await go(hi,up,340,'cubic-bezier(0,0,.2,1)');if(id!==run)return;
  await go(lo,up,600);if(id!==run)return;
  const cut=Math.max(0,R.bottom-P.bottom);
  await go(f,[{transform:mid,clipPath:'inset(0 0 0px 0)'},{transform:'translate(0px,0px) scale(1)',clipPath:`inset(0 0 ${cut}px 0)`}],450);if(id!==run)return;
  box.classList.add('read');setTimeout(()=>f.remove(),600)}
 const open=()=>{if(opened)return;opened=true;env.classList.add('open');const id=++run;setTimeout(()=>{if(id===run)unfold(id)},reduce?0:1450)};
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*140/r.width,(e.clientY-r.top)*140/r.height]};
 const scratch=e=>{const[p,q]=xy(e);g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=34;g.beginPath();g.moveTo(...(last||[p,q]));g.lineTo(p,q);g.stroke();last=[p,q];if(left()<full*.6)open()};
 cv.addEventListener('pointerdown',e=>{down=true;last=null;cv.setPointerCapture(e.pointerId);scratch(e)});cv.addEventListener('pointermove',e=>{if(down)scratch(e)});
 cv.addEventListener('pointerup',()=>{down=false});cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open()});cv.tabIndex=0;
 const close=()=>{clear();box.hidden=true;document.body.style.overflow=''};
 // page 1 of the CV waits for this click (179 kB), and is there before the letter unfolds 1.5 s later
 btn.addEventListener('click',e=>{e.preventDefault();box.querySelector('.cv-pages img').loading='eager';opened=false;env.classList.remove('open');clear();paint();full=left();box.hidden=false;document.body.style.overflow='hidden';if(reduce)open();$('cvSkip').focus({preventScroll:true})});
 $('cvSkip').onclick=open;box.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()})})();// ---- contact: the form folds into a paper plane that flies off toward the inbox
function fly(fm){const r=fm.getBoundingClientRect(),x0=r.left+r.width/2-28,y0=r.top+r.height/2-28,p=document.createElement('div');p.className='plane';
 p.innerHTML='<svg viewBox="0 0 64 64"><path d="M4 30 60 6 44 56 30 38z" fill="#fff"/><path d="M30 38 60 6 22 34z" fill="#d7e3e0"/><path d="M30 38 26 52 22 34z" fill="#9fb3af"/><path d="M4 30 60 6 44 56 30 38z" fill="none" stroke="#0f766e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 p.style.left=x0+'px';p.style.top=y0+'px';document.body.appendChild(p);const dx=innerWidth-x0+80,dy=-y0-120;
 p.animate([{transform:'translate(0,0) rotate(-10deg) scale(.4)',opacity:0},{transform:'translate(0,0) rotate(-6deg) scale(1)',opacity:1,offset:.12},{transform:`translate(${dx*.25}px,${40}px) rotate(8deg) scale(1)`,offset:.4},{transform:`translate(${dx*.6}px,${dy*.35}px) rotate(-18deg) scale(.9)`,offset:.7},{transform:`translate(${dx}px,${dy}px) rotate(-28deg) scale(.6)`,opacity:.9}],{duration:1500,easing:'cubic-bezier(.45,0,.35,1)'}).onfinish=()=>p.remove()}
// ---- footer city: its code (a separate chunk) is fetched only when you get near the bottom (or open #evtest)
(()=>{const ft=document.querySelector('.ft');if(!ft)return;let go=false;const load=()=>{if(go)return;go=true;import('./city/index.js').then(m=>{m.default({$,reduce});return import('./city-game.js')}).then(g=>g.default({reduce})).catch(e=>{go=false;console.warn('city',e)})};
 if(location.hash==='#evtest')load();else new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();load()}},{rootMargin:'900px 0px'}).observe(ft)})();
const dlg=$('dlg');const KN={web:'Web',design:'Design',mobile:'Mobile',video:'Video',diagram:'Diagram',art:'Artwork',logo:'Brand'};
let cur=null,ci=0,kf='all';
function stageHTML(m){const v=m.kind==='video';const mob=m.kind==='mobile'||(v&&/mobile/i.test(m.cap));
 const el=v?`<video${m.poster?` poster="${m.poster}"`:''} autoplay muted loop playsinline controls preload="metadata">${m.mp4?`<source src="${m.mp4}" type="video/mp4">`:''}<source src="${m.src}" type="video/webm"></video>`:`<img src="${m.src}" alt="${esc(m.cap)}">`;
 if(mob)return `<div class="ph">${el}</div>`;
 if(m.kind==='web'||m.kind==='design'||v)return `<div class="bf"><div class="tb"><i></i><i></i><i></i></div>${el}</div>`;
 return v?el.replace('<video','<video class="free"'):`<img class="free${m.kind==='diagram'?' dg':''}" src="${m.src}" alt="${esc(m.cap)}">`}
function vis(){return cur.media.filter(m=>kf==='all'||m.kind===kf||(kf==='web'&&m.kind==='design'))}
function show(j){const L=vis();if(!L.length)return;ci=(j+L.length)%L.length;const m=L[ci];$('vs').innerHTML=stageHTML(m);$('vc').textContent=`${ci+1} / ${L.length} · ${m.cap} · ${KN[m.kind]||m.kind}`;
 $('vt').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',k===ci))}
function thumbs(){const L=vis();$('vt').innerHTML=L.map((m,k)=>`<button class="${m.kind==='video'?'vid':''}" aria-label="${esc(m.cap)}">${m.kind==='video'?(m.poster?`<img src="${m.poster}" alt="" loading="lazy">`:''):`<img src="${m.src}" alt="" loading="lazy">`}</button>`).join('');
 $('vt').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>show(k));show(0)}
$('vp').onclick=()=>show(ci-1);$('vn').onclick=()=>show(ci+1);
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(ci-1);if(e.key==='ArrowRight')show(ci+1)});
{let sx=null;$('vs').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')sx=[e.clientX,e.clientY]});$('vs').addEventListener('pointerup',e=>{if(!sx)return;const dx=e.clientX-sx[0],dy=e.clientY-sx[1];sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(ci+(dx<0?1:-1))});$('vs').addEventListener('pointercancel',()=>sx=null)}
function overview(p){return `${p.private&&p.facts?.length?`<div class="facts">${p.facts.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`:''}
 <p style="font-size:18px">${esc(p.desc)}</p>${p.fe||p.be?`<div class="dfb"><div><b>Frontend</b>${esc(p.fe||'—')}</div><div><b>Backend</b>${esc(p.be||'—')}</div></div>`:''}
 ${p.private?`<p style="color:var(--mu)">The code is private, so this page shows an overview and real screens only.</p>`:''}`}
// the READMEs live in their own file (most of the project data's weight); it loads the first time a dialog with one opens
let rmP=null;const readmes=()=>rmP||(rmP=new Promise(r=>{const t=document.createElement('script');t.src='assets/readmes.js?v='+(window.RMV||'');t.onload=t.onerror=()=>{if(!window.READMES)rmP=null;r()};document.head.appendChild(t)}));
function open_(i){const p=cur=P[i];kf='all';
 $('dk').textContent=p.private?'private repository · overview only':`github.com/Sadamdi/${p.repo}`;$('dt').textContent=p.name;window.__decode?.($('dt'));$('dd').textContent=p.role||p.desc;
 $('dl').innerHTML=(p.demo?`<a class="btn p s" href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>`:'')+(p.url?`<a class="btn s" href="${p.url}" target="_blank" rel="noopener">View repository ↗</a>`:'')+'<button type="button" class="btn s sh" id="dsh">Share link</button>';
 $('dsh').onclick=()=>share($('dsh'),{title:p.name+' · Sadamverse',text:p.desc,slug:pslug(p.name)});checkShare(pslug(p.name));
 dlg.classList.toggle('nomedia',!p.media.length);
 const kinds=[...new Set(p.media.map(m=>m.kind==='design'?'web':m.kind))];
 $('vk').innerHTML=kinds.length>1?['all',...kinds].map(k=>`<button class="chip" data-k="${k}" aria-pressed="${k==='all'}">${k==='all'?'All':KN[k]} ${k==='all'?p.media.length:p.media.filter(m=>(m.kind==='design'?'web':m.kind)===k).length}</button>`).join(''):'';
 $('vk').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{$('vk').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));kf=b.dataset.k;thumbs()});
 if(p.media.length)thumbs();
 const hasRm=!p.private&&p.readme;$('tRm').hidden=!hasRm;if(hasRm)readmes();
 const tab=w=>{$('tOv').setAttribute('aria-pressed',w==='ov');$('tRm').setAttribute('aria-pressed',w==='rm');
  if(w!=='rm'){$('dm').innerHTML=overview(p);return}
  const put=()=>{if(cur===p&&$('tRm').getAttribute('aria-pressed')==='true')$('dm').innerHTML=(window.READMES||{})[p.repo]||(typeof p.readme==='string'&&p.readme)||'<p style="color:var(--mu)">The README could not be loaded. <a href="'+p.url+'" target="_blank" rel="noopener">Read it on GitHub ↗</a></p>'};
  if(window.READMES||typeof p.readme==='string')put();else{$('dm').innerHTML='<p class="rm-wait">$ cat README.md…</p>';readmes().then(put)}};
 $('tOv').onclick=()=>tab('ov');$('tRm').onclick=()=>tab('rm');tab('ov');
 $('di').innerHTML=`<dl>${p.role?`<div><dt>Role</dt><dd>${esc(p.role)}</dd></div>`:''}
  <div><dt>Category</dt><dd>${esc(p.cat.split(' ').join(' · '))}</dd></div>
  ${p.fe?`<div><dt>Frontend</dt><dd>${esc(p.fe)}</dd></div>`:''}${p.be?`<div><dt>Backend</dt><dd>${esc(p.be)}</dd></div>`:''}
  <div><dt>Languages</dt><dd class="tags">${p.langs.map(l=>`<span>${esc(l)}</span>`).join('')}</dd></div>
  ${p.topics?.length?`<div><dt>Topics</dt><dd class="tags">${p.topics.map(l=>`<span>${esc(l)}</span>`).join('')}</dd></div>`:''}
  ${p.updated?`<div><dt>Last update</dt><dd>${p.updated}</dd></div>`:''}${p.media.length?`<div><dt>Media</dt><dd>${cnt_(p)||p.media.length+' items'}</dd></div>`:''}</dl>`;
 dlg.showModal();dlg.scrollTop=0;flipIn();if(!location.hash.startsWith('#p/'))backHash=location.hash;setHash('#p/'+pslug(p.name))}
grid.addEventListener('click',e=>{if(e.target.closest('a'))return;const c=e.target.closest('.card');if(c)open_(c.dataset.i)});
grid.addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest('.card');if(c)open_(c.dataset.i)}});
$('dx').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
window.__open=open_;
// ---- project details open out of what you picked (a card, the ring or the timeline): the panel turns over from that spot and grows, and folds back into it on close
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#grid .card,#ring .pc,#tl .tc');if(c){flipPend=c;flipAt=performance.now()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const c=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#grid .card,#tl .tc');if(c){flipPend=c;flipAt=performance.now()}}},true);
const flipRel=(a,b)=>`translate(${(a.left+a.width/2-b.left-b.width/2).toFixed(1)}px,${(a.top+a.height/2-b.top-b.height/2).toFixed(1)}px) scale(${Math.max(.08,a.width/b.width).toFixed(3)},${Math.max(.08,a.height/b.height).toFixed(3)})`;
const flipOk=el=>el&&el.isConnected&&el.getBoundingClientRect().width>0;
function flipIn(){if(flipAn){flipAn.onfinish=null;flipAn.cancel();flipAn=null}flipSrc=performance.now()-flipAt<1500?flipPend:null;flipPend=null;if(reduce||!flipOk(flipSrc))return;
 const a=flipSrc.getBoundingClientRect(),b=dlg.getBoundingClientRect();
 dlg.animate([{transform:`perspective(1800px) ${flipRel(a,b)} rotateY(-80deg)`,opacity:.25},{transform:'perspective(1800px) rotateY(8deg)',opacity:1,offset:.75},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.22,.8,.3,1)'});
 flipSrc.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(80deg)',opacity:0,offset:.5},{transform:'perspective(900px) rotateY(0)',opacity:0,offset:.99},{opacity:1}],{duration:700})}
{const close0=dlg.close.bind(dlg);
 dlg.close=function(v){if(reduce||!dlg.open||flipAn)return flipAn?undefined:close0(v);const to=flipOk(flipSrc)?flipSrc:null,b=dlg.getBoundingClientRect();
  flipAn=dlg.animate([{transform:'none',opacity:1},{transform:to?`perspective(1800px) ${flipRel(to.getBoundingClientRect(),b)} rotateY(80deg)`:'perspective(1800px) translateY(30px) rotateX(-24deg) scale(.94)',opacity:0}],{duration:to?440:260,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'});
  flipAn.onfinish=()=>{const an=flipAn;flipAn=null;close0(v);an.cancel()}};
 dlg.addEventListener('cancel',e=>{if(reduce)return;e.preventDefault();dlg.close()})}
// deep links: #p/<name> opens that project's details, so one project can be shared on its own
const pslug=n=>n.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');let backHash='';
const setHash=h=>history.replaceState(history.state,'',location.pathname+location.search+h);
dlg.addEventListener('close',()=>{if(location.hash.startsWith('#p/'))setHash(backHash)});
function openFromHash(){const m=location.hash.match(/^#p\/([\w-]+)$/);if(!m)return;const i=P.findIndex(p=>pslug(p.name)===m[1]);if(i>=0&&!dlg.open){backHash='#more';open_(i)}}
addEventListener('hashchange',openFromHash);openFromHash();
// share: the contact links and each project's details hand out the share page links (share.js says why)
$('shr').onclick=()=>share($('shr'),{title:'Sadamverse · Sulthan Adam Rahmadi',text:'Backend engineer portfolio: projects, resume and CV.'});
setTimeout(checkShare,2500);document.addEventListener('pointerover',e=>{if(e.target.closest&&e.target.closest('.sh,.card,#ring .pc'))checkShare()},{passive:true});
// contact: check each field when it is left and answer in the response panel, like an API would
{const st=$('rst'),code=$('code'),why={name:'name is empty',email:'email looks wrong',message:'message is empty'};
 $('f').querySelectorAll('input[required],textarea[required]').forEach(el=>{
  el.addEventListener('blur',()=>{if(!el.value&&el.name!=='email')return;const bad=!el.checkValidity();el.setAttribute('aria-invalid',bad);if(bad){code.textContent='422 Unprocessable';st.textContent=why[el.name];$('resp').classList.add('on')}});
  el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true'&&el.checkValidity()){el.setAttribute('aria-invalid','false');code.textContent='202 Accepted';st.textContent='waiting for your request'}})})}
$('f').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target),b=e.target.querySelector('button');
 b.textContent='Sending…';b.disabled=true;const fm=e.target;if(!reduce){fm.classList.add('fold');setTimeout(()=>fly(fm),420)};d.append('_subject','Portfolio: message from '+d.get('name'));
 const st=$('rst'),code=$('code');
 fetch('https://formspree.io/f/mdkkpqgy',{method:'POST',body:d,headers:{Accept:'application/json'}}).then(r=>r.json().then(j=>({ok:r.ok,j})))
  .then(({ok,j})=>{if(!ok)throw new Error(j.errors?.map(x=>x.message).join(', ')||'failed');code.textContent='201 Created';st.textContent='delivered, I will reply soon';e.target.reset()})
  .catch(err=>{code.textContent='502 Bad Gateway';st.textContent='not sent: '+err.message+', email me directly'})
  .finally(()=>{setTimeout(()=>e.target.classList.remove('fold'),reduce?0:1500);$('resp').classList.add('on');b.disabled=false;b.textContent='Send request →'})});
// ---- yearly themes (season.js): marks <html>, writes the season in the terminal and fetches a theme's pack only while it is on
import('./season.js').then(m=>m.default({reduce})).catch(()=>{});
// ---- stickers beside the titles and the cable in Selected work (scroll-scenes.js), once the visitor is near the first section
{const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();import('./scroll-scenes.js').then(m=>m.default({reduce})).catch(()=>{})},{rootMargin:'500px 0px'});['stats','skills','work','more','resume','contact'].forEach(i=>{const e=$(i);if(e)io.observe(e)})}
// section titles decode like terminal output, and the optional 8-bit click sounds
// scroll progress under the nav: CSS fills it where scroll timelines exist, this covers the rest
{const sb=document.querySelector('.sbar');if(sb&&(reduce||!CSS.supports('animation-timeline','scroll()'))){let q=0;const u=()=>{q=0;const h=document.documentElement.scrollHeight-innerHeight;sb.style.scale=(h>0?Math.min(1,Math.max(0,scrollY/h)):0)+' 1'};addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(u)},{passive:true});addEventListener('resize',u);u()}}
import('./decode.js').then(m=>m.default({reduce})).catch(()=>{});
import('./sfx.js').then(m=>m.default()).catch(()=>{});
// ---- the Skills diagram and the project card extras (sections-fx.js) load once the visitor gets near those sections
{let go=0;const io=new IntersectionObserver(es=>{if(go||!es.some(e=>e.isIntersecting))return;go=1;io.disconnect();import('./sections-fx.js').then(m=>{m.skillMap({SK,reduce});m.projectCards({reduce})}).catch(()=>{})},{rootMargin:'600px 0px'});['skills','work','more'].forEach(i=>{const e=document.getElementById(i);if(e)io.observe(e)})}
// ---- navbar marker, Resume rail line, stats odometer and chart, playground preview, spinning disc (page-fx.js, after first paint)
{const go=()=>import('./page-fx.js').then(m=>m.default({reduce})).catch(()=>{});'requestIdleCallback' in window?requestIdleCallback(go,{timeout:2500}):setTimeout(go,1200)}
