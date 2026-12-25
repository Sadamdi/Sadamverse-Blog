// Hero desk scene, split out of main.js so three.js loads as a separate chunk after the page script runs.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { pacer } from './gl-pace.js';
import { lite as savePower, on as onLevel } from './events/perf.js';
export default function heroScene({$,reduce}){
// ---- three.js: a dev desk that assembles on scroll; the monitor shows the backend architecture coming up stage by stage, then live traffic
const canvas=$('scene');
const lite=matchMedia('(pointer:coarse)').matches||innerWidth<860,touch=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas,antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
const fullPR=Math.min(devicePixelRatio,touch?1.25:lite?1.5:2);renderer.setPixelRatio(savePower()?1:fullPR);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
renderer.shadowMap.enabled=!lite;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;let shA=-1;
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(9,6.2,13);
const rig=new THREE.Group();scene.add(rig);
const key=new THREE.DirectionalLight(0xffffff,1.7);key.position.set(4,9,7);key.castShadow=!lite&&!savePower();key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;
key.shadow.camera.left=key.shadow.camera.bottom=-6;key.shadow.camera.right=key.shadow.camera.top=6;scene.add(key);
const rim=new THREE.DirectionalLight(0x8b5cf6,1.4);rim.position.set(-6,4,-6);scene.add(rim);
const rim2=new THREE.DirectionalLight(0x2dd4bf,.9);rim2.position.set(6,2,-5);scene.add(rim2);
// the desk is lit like the city in the footer: day, dusk, night, rain. Before the city runs it follows the visitor's own clock.
const SKY={day:[0xffffff,1.7,1.4,1],dawn:[0xffd6b0,1.25,1.5,1.1],dusk:[0xffb27a,1.2,1.8,1.25],night:[0xa9bcff,.5,2.2,1.5]},skyOf=h=>h<5||h>=20?'night':h<7?'dawn':h>=17.5?'dusk':'day';
const hero=canvas.closest('.hero'),kt=new THREE.Color();let skyK='day',skyW=0,lampX=1,skyL=[12,0];
let held=null;function setSky(h,w){if(held){skyL=[h,w];h=held==='night'?22:12;w=0}else skyL=[h,w];const k=skyOf(((h%24)+24)%24);skyK=k;skyW=w?1:0;const v=k+(w?' rain':'');if(hero)hero.dataset.sky=v;document.documentElement.dataset.sky=v;lastIn=performance.now();kick()}
const HOOK={screen:null,lamp:1};
const GY=-.6,TEAL=0x2dd4bf,ADD=THREE.AdditiveBlending;
const mat=(col,o={})=>new THREE.MeshStandardMaterial({color:col,roughness:.45,metalness:.2,...o});
const glow=(col,op=1)=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:ADD,depthWrite:false,toneMapped:false});
const RB=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,3,r);
const M=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);return o};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(18,12),new THREE.ShadowMaterial({opacity:.18}));ground.rotation.x=-Math.PI/2;ground.position.y=GY-2.3;ground.receiveShadow=true;rig.add(ground);
const STAGES=[['Foundation','VPS · Docker · Nginx · CI'],['Database','PostgreSQL · PostGIS · MongoDB'],['Cache & storage','Redis · MinIO'],['Services','Go · Node.js · TypeScript'],['Auth','JWT · RBAC · ownership checks'],['HTTP API','REST · OpenAPI · Socket.IO']];
const nodes=[];const ghostM=new THREE.LineBasicMaterial({color:TEAL,transparent:true,opacity:.14});
function node(g,stage,x,z,j=0,fromBelow=false,ry=0){g.position.set(x,GY,z);g.rotation.y=ry;rig.add(g);
 g.traverse(o=>{if(o.isMesh&&o.material.blending!==ADD)o.castShadow=o.receiveShadow=true});
 const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3());
 const gh=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz.x,sz.y,sz.z)),ghostM.clone());gh.position.copy(ct);rig.add(gh);
 const n={g,gh,stage,j,home:g.position.clone(),ph:stage*1.3+j*.7,side:j%2?1:-1,fromBelow,ry};nodes.push(n);return n}
// 0 the desk: walnut top, black steel legs
const desk=new THREE.Group();const wood=mat('#5a3d28',{roughness:.55,metalness:0});
desk.add(M(RB(7.6,.16,3.3,.05),wood,0,-.08,0));
const legM=mat('#151515',{metalness:.7,roughness:.35});[[-3.5,-1.4],[3.5,-1.4],[-3.5,1.4],[3.5,1.4]].forEach(([x,z])=>desk.add(M(new THREE.BoxGeometry(.12,2.2,.12),legM,x,-1.26,z)));
const deskEdge=M(RB(7.64,.02,3.34,.01),glow(0x8b5cf6,.0),0,-.17,0);desk.add(deskEdge);
node(desk,0,0,0,0,true);
// monitor with a live screen (canvas texture)
const SW=1024,SH=576,scrC=document.createElement('canvas');scrC.width=SW;scrC.height=SH;const sx=scrC.getContext('2d');
const scrT=new THREE.CanvasTexture(scrC);scrT.colorSpace=THREE.SRGBColorSpace;scrT.anisotropy=4;
const mon=new THREE.Group();const blk=mat('#101010',{metalness:.6,roughness:.3});
mon.add(M(RB(1.1,.05,.7,.02),blk,0,.025,-.2));mon.add(M(new THREE.BoxGeometry(.14,1.05,.08),blk,0,.55,-.35));
mon.add(M(RB(3.3,1.95,.09,.04),blk,0,1.55,-.28));
const scr=M(new THREE.PlaneGeometry(3.16,1.78),new THREE.MeshBasicMaterial({map:scrT,toneMapped:false}),0,1.56,-.23);mon.add(scr);
// a soft light behind the monitor: a blurred texture, so no edge of the plane shows
const haloT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=192;const g=c.getContext('2d');g.scale(1,.75);const r=g.createRadialGradient(128,128,20,128,128,128);[[0,1],[.35,.72],[.6,.32],[.8,.09],[1,0]].forEach(([p,a])=>r.addColorStop(p,`rgba(255,255,255,${a})`));g.fillStyle=r;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
const halo=M(new THREE.PlaneGeometry(6.2,4.3),glow(TEAL,.0),0,1.55,-.36);halo.material.map=haloT;mon.add(halo);
node(mon,0,-.55,-.55,1);
// 1 the PC tower: dark case, tempered-glass side, RGB fans
const pc=new THREE.Group();const caseM=mat('#0c0c0d',{metalness:.5,roughness:.35});
pc.add(M(RB(1.15,2.15,2.1,.05),caseM,0,1.075,0));
const glass=M(new THREE.PlaneGeometry(1.95,1.95),new THREE.MeshStandardMaterial({color:0x223,transparent:true,opacity:.18,roughness:.05,metalness:.9,depthWrite:false}),.665,1.08,0);glass.rotation.y=Math.PI/2;pc.add(glass);
const fans=[];const bladeG=new THREE.BoxGeometry(.04,.3,.012);
[[.55,-.5],[1.42,-.5],[1.0,.5]].forEach(([y,z],k)=>{const f=new THREE.Group();f.position.set(.62,y,z);f.rotation.y=Math.PI/2;
 const ring=M(new THREE.TorusGeometry(.3,.03,8,40),glow(0xa855f7,0));f.add(ring);const hub=new THREE.Group();
 for(let b=0;b<7;b++){const bl=M(bladeG,mat('#1b1b1f',{metalness:.3}),0,.16,0);const p=new THREE.Group();p.rotation.z=b*Math.PI*2/7;bl.rotation.y=.5;p.add(bl);hub.add(p)}
 f.add(hub);f.add(M(new THREE.CircleGeometry(.07,20),glow(0xffffff,0)));pc.add(f);fans.push({f,ring,hub,k})});
const strip=M(new THREE.BoxGeometry(.02,.03,1.9),glow(0xa855f7,0),.6,2.02,0);pc.add(strip);
const pcLight=new THREE.PointLight(0xa855f7,0,4,2);pcLight.position.set(.3,1.1,0);
node(pc,1,2.95,-.35,0,false,-Math.PI/2);
// 2 speakers with RGB rings
const spk=[-2.75,1.75].map((x,j)=>{const g=new THREE.Group();g.add(M(RB(.42,.78,.5,.04),mat('#121212'),0,.39,0));
 const r=M(new THREE.TorusGeometry(.13,.02,8,32),glow(TEAL,0),0,.5,.255);g.add(r);g.add(M(new THREE.CircleGeometry(.11,24),mat('#2a2a2a',{roughness:.9}),0,.5,.252));
 g.add(M(new THREE.CircleGeometry(.05,20),mat('#2a2a2a',{roughness:.9}),0,.2,.252));node(g,2,x,-.45,j);return r});
// 3 keyboard with per-key RGB and underglow
const kb=new THREE.Group();kb.add(M(RB(2.5,.08,.85,.03),mat('#141416',{metalness:.4}),0,.04,0));
const keyG=RB(.135,.06,.135,.015),KC=15,KR=5,keys=new THREE.InstancedMesh(keyG,mat('#ffffff',{roughness:.5}),KC*KR);const dk=new THREE.Object3D();
for(let r=0;r<KR;r++)for(let c=0;c<KC;c++){dk.position.set(-1.12+c*.16,.11,-.32+r*.16);dk.scale.set(r===4&&c>3&&c<11?(c===7?7:0):1,1,1);dk.updateMatrix();keys.setMatrixAt(r*KC+c,dk.matrix)}kb.add(keys);
const keyBase=new THREE.Color('#1d1d21'),keyHot=new THREE.Color('#5eead4'),keyC=new THREE.Color(),flash=new Float32Array(KC*KR);for(let i=0;i<KC*KR;i++)keys.setColorAt(i,keyBase);
addEventListener('herotype',()=>{flash[Math.random()*KC*4|0]=1;if(Math.random()<.25)flash[4*KC+7]=.7});
const ugC=document.createElement('canvas');ugC.width=256;ugC.height=8;{const g=ugC.getContext('2d'),gr=g.createLinearGradient(0,0,256,0);['#22d3ee','#a855f7','#f43f5e','#f59e0b','#22c55e','#22d3ee'].forEach((c,i)=>gr.addColorStop(i/5,c));g.fillStyle=gr;g.fillRect(0,0,256,8)}
const ugT=new THREE.CanvasTexture(ugC);ugT.wrapS=THREE.RepeatWrapping;ugT.colorSpace=THREE.SRGBColorSpace;
const ug=M(new THREE.PlaneGeometry(2.7,1.05),new THREE.MeshBasicMaterial({map:ugT,transparent:true,opacity:0,blending:ADD,depthWrite:false,toneMapped:false}),0,.005,0);ug.rotation.x=-Math.PI/2;kb.add(ug);
const keyGlow=M(new THREE.PlaneGeometry(2.4,.8),new THREE.MeshBasicMaterial({map:ugT,transparent:true,opacity:0,blending:ADD,depthWrite:false,toneMapped:false}),0,.145,0);keyGlow.rotation.x=-Math.PI/2;kb.add(keyGlow);
node(kb,3,-.6,.85,0);
// 4 mouse on an RGB pad
const ms=new THREE.Group();ms.add(M(RB(1.5,.02,1.1,.02),mat('#18161c',{roughness:.9}),0,.01,0));
const padEdge=M(RB(1.53,.012,1.13,.02),new THREE.MeshBasicMaterial({map:ugT,transparent:true,opacity:0,blending:ADD,depthWrite:false,toneMapped:false}),0,.005,0);ms.add(padEdge);
const mouse=M(new THREE.SphereGeometry(.16,24,16),mat('#111',{metalness:.5,roughness:.3}),.1,.07,0);mouse.scale.set(.75,.45,1.15);ms.add(mouse);
const mLed=M(new THREE.BoxGeometry(.02,.01,.1),glow(0xf43f5e,0),.1,.14,-.05);ms.add(mLed);
node(ms,4,1.45,.85,1);
// 5 mug + desk lamp, the finishing touches
const mug=new THREE.Group();mug.add(M(new THREE.CylinderGeometry(.17,.15,.36,28),mat('#e8e4da',{roughness:.6}),0,.18,0));
mug.add(M(new THREE.TorusGeometry(.09,.025,8,20,Math.PI),mat('#e8e4da'),.17,.2,0));mug.children[1].rotation.z=-Math.PI/2;
mug.add(M(new THREE.CircleGeometry(.15,24),mat('#2a1a10',{roughness:.2}),0,.34,0));mug.children[2].rotation.x=-Math.PI/2;node(mug,5,-3.05,.75,0);
const steamTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const steam=[...Array(6)].map((_,i)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex,color:0xb9c4c2,transparent:true,opacity:0,depthWrite:false}));sp.userData.o=i/6;mug.add(sp);return sp});let puff=0,hop=0;
const lamp=new THREE.Group();const poolTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.45,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();const pool=M(new THREE.CircleGeometry(1.3,40),new THREE.MeshBasicMaterial({map:poolTex,color:0xffd58a,transparent:true,opacity:0,blending:ADD,depthWrite:false,toneMapped:false}),1.15,.005,.45);pool.rotation.x=-Math.PI/2;lamp.add(M(new THREE.CylinderGeometry(.22,.25,.05,28),blk,0,.025,0));lamp.add(pool);
const arm=M(new THREE.CylinderGeometry(.025,.025,1.5,10),blk,.18,.73,0);arm.rotation.z=-.25;lamp.add(arm);
const head=M(new THREE.ConeGeometry(.2,.3,24,1,true),mat('#101010',{side:THREE.DoubleSide,metalness:.6}),.42,1.47,0);head.rotation.z=.75;lamp.add(head);
const bulb=M(new THREE.SphereGeometry(.07,12,10),glow(0xfff1c1,0),.5,1.38,0);lamp.add(bulb);
const lampL=new THREE.SpotLight(0xffe3a3,0,7,.7,.6,1.5);lampL.position.set(.5,1.38,0);lampL.target.position.set(1.3,0,.45);lamp.add(lampL,lampL.target);
node(lamp,5,-3.3,-.95,1);
// the screen: architecture diagram (left) + deploy log (right)
const SN=[['client',70,288,5],['nginx',190,288,5],['auth',310,288,4],['users',450,168,3],['orders',450,288,3],['payments',450,408,3],['redis',610,128,2],['postgres',610,248,1],['mongo',610,348,1],['minio',610,448,2]];
const NI=Object.fromEntries(SN.map((n,i)=>[n[0],i]));
const SE=[['client','nginx'],['nginx','auth'],['auth','users'],['auth','orders'],['auth','payments'],['users','redis'],['users','postgres'],['orders','postgres'],['orders','redis'],['payments','minio'],['payments','mongo']];
const LOG=[[0,'$ ssh vps && docker compose up -d'],[0,'✓ network backend  created'],[1,'✓ postgres  :5432  healthy'],[1,'✓ mongo     :27017 healthy'],[2,'✓ redis     :6379  ready'],[2,'✓ minio     :9000  ready'],[3,'✓ users · orders · payments  up'],[4,'✓ auth  JWT · RBAC  armed'],[5,'✓ nginx :443  → 200 OK']];
const REQ=['GET  /api/orders      200  12ms','POST /api/auth/login  200  48ms','GET  /api/users/me    200   9ms','POST /api/payments    201  63ms','GET  /api/orders/42   200  11ms','WS   /realtime        101   2ms'];
const bgC=document.createElement('canvas');bgC.width=SW;bgC.height=SH;{const g=bgC.getContext('2d');g.fillStyle='#0b0f14';g.fillRect(0,0,SW,SH);
 g.fillStyle='#151b23';g.fillRect(0,0,SW,34);['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(20+i*20,17,6,0,7);g.fill()});
 g.fillStyle='#8b949e';g.font='15px "JetBrains Mono Variable",Consolas,monospace';g.fillText('sadamverse — architecture.live',90,22);
 g.strokeStyle='rgba(45,212,191,.06)';g.lineWidth=1;for(let x=0;x<700;x+=28){g.beginPath();g.moveTo(x,34);g.lineTo(x,SH);g.stroke()}for(let y=34;y<SH;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(700,y);g.stroke()}}
function drawScreen(a,t){const g=sx,st=k=>cl((a*K-k)*1.25);g.drawImage(bgC,0,0);
 const live=cl((a-.93)/.07);
 SE.forEach(([u,v],i)=>{const A=SN[NI[u]],B=SN[NI[v]],p=st(Math.max(A[3],B[3])+.3);if(p<=0)return;const ax=A[1]+40,ay=A[2],bx=B[1]-40,by=B[2],mx=(ax+bx)/2;
  g.strokeStyle=`rgba(45,212,191,${.25+.35*p})`;g.lineWidth=2;g.setLineDash([]);g.beginPath();g.moveTo(ax,ay);g.bezierCurveTo(mx,ay,mx,by,ax+(bx-ax)*p,ay+(by-ay)*p);g.stroke();
  if(live>0){for(let k=0;k<2;k++){const v2=((t*.45+i*.17+k*.5)%1),back=k===1,q=back?1-v2:v2,x=(1-q)**3*ax+3*(1-q)**2*q*mx+3*(1-q)*q*q*mx+q**3*bx,y=(1-q)**3*ay+3*(1-q)**2*q*ay+3*(1-q)*q*q*by+q**3*by;
   g.fillStyle=back?'#fbbf24':'#5eead4';g.globalAlpha=live;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.globalAlpha=1}}});
 SN.forEach(([n,x,y,s])=>{const p=st(s);if(p<=0){g.strokeStyle='rgba(139,148,158,.18)';g.setLineDash([5,5]);g.strokeRect(x-40,y-21,80,42);g.setLineDash([]);return}
  const e=ease(p),w=80*e,h=42*e;g.fillStyle=s>=3?'#0f2e2b':'#1a1f2b';g.strokeStyle=s===4?'#a855f7':s<=2?'#fbbf24':'#2dd4bf';g.lineWidth=2;
  g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);g.fill();g.stroke();if(p>.6){g.fillStyle='#e6edf3';g.font='600 15px "JetBrains Mono Variable",Consolas,monospace';g.textAlign='center';g.fillText(n,x,y+5);g.textAlign='left'}});
 g.fillStyle='#0d1117';g.fillRect(704,34,320,SH);g.fillStyle='#30363d';g.fillRect(703,34,1,SH);
 g.font='14px "JetBrains Mono Variable",Consolas,monospace';let y=64;LOG.forEach(([s,l])=>{const p=st(s);if(p<=.05)return;g.fillStyle=l[0]==='$'?'#8b949e':'#3fb950';g.globalAlpha=Math.min(1,p*2);g.fillText(l.slice(0,Math.ceil(l.length*Math.min(1,p*1.6))),716,y);g.globalAlpha=1;y+=24});
 if(live>0){g.fillStyle='#6e7681';g.fillText('— live traffic —',716,y+6);const off=Math.floor(t*1.6);for(let k=0;k<6;k++){const r=REQ[(off+k)%REQ.length];g.fillStyle=r.includes(' 201')||r.includes(' 101')?'#d2a8ff':'#58a6ff';g.globalAlpha=live*(1-k*.13);g.fillText(r,716,y+32+k*22)}g.globalAlpha=1}
 if(live>0){const n=id=>(+($(id)?.dataset.n||0)).toLocaleString('en');g.globalAlpha=live;g.fillStyle='#6e7681';g.font='13px "JetBrains Mono Variable",Consolas,monospace';g.fillText(`github  commits ${n('stC')}  ·  repos ${n('stR')}  ·  views ${n('stV')}`,16,SH-14);g.globalAlpha=1}
 else if(Math.floor(t*2)%2){g.fillStyle='#2dd4bf';g.fillRect(716,y-12,9,16)}
 if(HOOK.screen)HOOK.screen(g,SW,SH,t);
 scrT.needsUpdate=true}
const CAM0=cam.position.clone(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
// a gentle camera move along a curve instead of a straight zoom; ends where the old one ended
const camPath=new THREE.CatmullRomCurve3([CAM0.clone().multiplyScalar(1.12).add(V(-2.4,1.8,-.8)),CAM0.clone().multiplyScalar(1.07).add(V(-.9,.9,.3)),CAM0.clone().multiplyScalar(1.01).add(V(.5,.3,.3)),CAM0.clone().multiplyScalar(.96)],false,'centripetal');
const HOT=[{g:mon,stage:0,tip:'open the 3D room →',act:'room'},{g:pc,stage:1,tip:'all projects ↓',act:'pc'},{g:mug,stage:5,tip:'coffee break ☕',act:'mug'}];
const tipEl=document.createElement('div');tipEl.className='htip';tipEl.setAttribute('aria-hidden','true');document.body.appendChild(tipEl);
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(9,9);let hot=null,hotG=null,hotK=0,dive=null,pdx=0,pdy=0,pcx=0,pcy=0;
addEventListener('pageshow',e=>{if(e.persisted){dive=null;kick()}});
// interaction
let mx=0,my=0,drag=false,lx=0,yaw=0,tyaw=0;
addEventListener('pointermove',e=>{if(touch)return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;pcx=e.clientX;pcy=e.clientY;if(e.target===canvas){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)}else ndc.set(9,9);if(drag){tyaw+=(e.clientX-lx)*.006;lx=e.clientX}},{passive:true});
if(!touch){canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;pdx=e.clientX;pdy=e.clientY});canvas.addEventListener('pointerup',e=>{if(Math.abs(e.clientX-pdx)+Math.abs(e.clientY-pdy)<6&&hot)act(hot)});canvas.addEventListener('pointerleave',()=>ndc.set(9,9));addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);canvas.style.pointerEvents='auto'}else{canvas.style.pointerEvents='none';mx=my=0}
function size(){const w=canvas.clientWidth,hh=canvas.clientHeight;renderer.setSize(w,hh,false);cam.aspect=w/hh;
 rig.position.set(w>860?4.4:0,w>860?.75:.1,0);rig.scale.setScalar(w>860?.72:.9);rig.userData.lx=w>860?2.6:0;
 // the desk is sized by the height, so a window that is narrow for its height steps the camera back: the PC stays on screen and the desk stays off the text
 cam.zoom=w>860?Math.min(1,cam.aspect/1.475):1;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const N=STAGES.length,K=N+.9;
const stepsEl=$('steps');STAGES.forEach(([n],k)=>{const d=document.createElement('div');d.innerHTML=`<span><b>0${k+1}</b> ${n}</span><span class="st">waiting</span>`;stepsEl.appendChild(d)});
let lastS=-1;function updSteps(a){$('prog').style.width=(a*100).toFixed(1)+'%';const n=Math.min(N,Math.floor(a*K+.02));if(n===lastS)return;lastS=n;
 [...stepsEl.children].forEach((d,k)=>{d.classList.toggle('on',k<n);d.querySelector('.st').textContent=k<n?'built ✓':'waiting'});
 $('stepTxt').textContent=n>=N?'all services up · requests flowing':n?`building ${STAGES[Math.min(n,N-1)][0].toLowerCase()}…`:'scroll to lay the foundation'}
function act(h){if(h.act==='pc'){document.getElementById('more')?.scrollIntoView({behavior:reduce?'auto':'smooth'});return}
 if(h.act==='mug'){puff=1;hop=1;kick();return}
 // the monitor: fly into the screen, then hand over to the same curtain the nav link uses
 const c=new THREE.Vector3(),n=new THREE.Vector3();scr.getWorldPosition(c);scr.getWorldDirection(n);const go=()=>{const v=c.clone().project(cam),r=canvas.getBoundingClientRect();const a=document.createElement('a');a.href='playground.html';a.hidden=true;document.body.appendChild(a);
  a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:r.left+(v.x+1)/2*r.width,clientY:r.top+(1-v.y)/2*r.height}));a.remove()};
 if(reduce){go();return}dive={t0:clock.getElapsedTime(),from:cam.position.clone(),to:c.clone().addScaledVector(n,1.1),look:c,fired:false,go};tipEl.classList.remove('on');kick()}
const clock=new THREE.Clock();const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;const cl=v=>Math.min(1,Math.max(0,v));
const pin=document.querySelector('.pin');const hsl=new THREE.Color();
let sceneVis=true,running=false,fc=0,lastT=0,sa=-1,lastA0=-1,lastIn=0;const pace=pacer(renderer,{idleFps:touch?24:30});
// anything the visitor does counts as activity; after 2.5 s of none the desk only idles (fans, steam) at a lower rate
['scroll','pointermove','pointerdown','wheel','resize'].forEach(ev=>addEventListener(ev,()=>{lastIn=performance.now()},{passive:true}));
const idle=()=>performance.now()-lastIn>2500&&!dive&&!hot&&!drag&&hotK<.001&&hop<=0&&puff<=0&&Math.abs(sa-lastA0)<1e-4;
const lk0=new THREE.Vector3();const kick=()=>{if(!running&&!reduce){running=true;requestAnimationFrame(frame)}};
new IntersectionObserver(([e])=>{sceneVis=e.isIntersecting;if(sceneVis)kick()}).observe(canvas);
function frame(){running=false;if(!reduce&&sceneVis&&!document.hidden&&!pace.draw(performance.now(),idle())){running=true;requestAnimationFrame(frame);return}
 const t=clock.getElapsedTime(),dt=Math.min(.05,t-lastT);lastT=t;fc++;
 const pr=cl((scrollY-pin.offsetTop)/(pin.offsetHeight-innerHeight)),a0=window.__A??(reduce?1:pr);lastA0=a0;
 sa=(sa<0||window.__A!=null||reduce)?a0:sa+(a0-sa)*(1-Math.exp(-dt*7));const a=Math.abs(sa-a0)<1e-4?a0:sa;const st=k=>cl((a*K-k)*1.25);
 nodes.forEach(n=>{const lk=cl((a*K-n.stage)*1.25-n.j*.1),e=ease(lk),f=1-e,g=n.g;
  g.visible=lk>0||(a>.01&&a*K>n.stage-.35);
  if(n.fromBelow)g.position.set(n.home.x,n.home.y-2.2*f,n.home.z);
  else{g.position.set(n.home.x+n.side*.6*f,n.home.y+(2.6+n.stage*.25)*f+(reduce?0:Math.sin(t*.9+n.ph)*.08*f),n.home.z);g.rotation.set(.25*f*n.side,n.ry+.6*f*n.side,0)}
  g.scale.setScalar(.75+.25*e);n.gh.material.opacity=(1-e)*(.1+(reduce?0:.08*Math.sin(t*2.2-n.stage*.7)))});
 updSteps(a);const live=cl((a-.93)/.07);
 if(!touch&&!dive){let h=null;if(ndc.x<5&&!drag){ray.setFromCamera(ndc,cam);for(const o of HOT)if(st(o.stage+1)>=1&&ray.intersectObject(o.g,true).length){h=o;break}}
  if(h!==hot){hot=h;if(h)hotG=h.g;canvas.style.cursor=h?'pointer':'';tipEl.textContent=h?h.tip:'';tipEl.classList.toggle('on',!!h)}
  if(hot)tipEl.style.transform=`translate(${pcx+14}px,${pcy+16}px)`}
 hotK+=((hot?1:0)-hotK)*Math.min(1,dt*10);if(hotG&&!reduce&&hotK>.001)hotG.position.y+=.08*hotK;
 hop=Math.max(0,hop-dt*1.6);if(hop>0)mug.position.y+=Math.sin(hop*Math.PI)*.35;puff=Math.max(0,puff-dt*.5);
 const mugOn=st(6);steam.forEach((sp,i)=>{const q=((reduce?.5:t*.35)+sp.userData.o)%1,big=1+puff*1.6;sp.position.set(Math.sin(q*6+i)*.06*big,.4+q*(.9+puff*.8),Math.cos(q*5+i)*.04);sp.scale.setScalar((.12+q*.28)*big);sp.material.opacity=mugOn*Math.sin(q*Math.PI)*(.32+puff*.45)});
 if(st(4)>0){let dirty=false;for(let i=0;i<flash.length;i++)if(flash[i]>0){flash[i]=Math.max(0,flash[i]-dt*3.2);keyC.copy(keyBase).lerp(keyHot,flash[i]);keys.setColorAt(i,keyC);dirty=true}if(dirty)keys.instanceColor.needsUpdate=true}
 if(fc%(touch?6:lite?3:2)===0)drawScreen(a,t);
 halo.material.opacity=.16*st(0);deskEdge.material.opacity=.25*live;
 const pw=st(1),rgb=st(2)*HOOK.lamp;fans.forEach(({ring,hub,k})=>{hub.rotation.z-=dt*(2+pw*14);hsl.setHSL(((t*.08+k*.12)%1),.9,.6);ring.material.color.copy(hsl);ring.material.opacity=rgb;ring.parent.children[2].material.opacity=rgb*.6});
 hsl.setHSL((t*.08+.3)%1,.9,.55);strip.material.color.copy(hsl);strip.material.opacity=rgb;pcLight.intensity=rgb*6;pcLight.color.copy(hsl);
 spk.forEach((r,j)=>{hsl.setHSL((t*.08+j*.5)%1,.85,.6);r.material.color.copy(hsl);r.material.opacity=rgb*(.6+.4*Math.sin(t*3+j))});
 ugT.offset.x=(ugT.offset.x+dt*.08)%1;const kbOn=st(3);ug.material.opacity=.55*kbOn;keyGlow.material.opacity=.35*kbOn;padEdge.material.opacity=.8*st(4);mLed.material.opacity=st(4);
 const sk=SKY[skyK],sr=Math.min(1,dt*2.5);kt.setHex(sk[0]);key.color.lerp(kt,sr);key.intensity+=(sk[1]*(skyW?.7:1)-key.intensity)*sr;rim.intensity+=(sk[2]-rim.intensity)*sr;lampX+=(sk[3]-lampX)*sr;
 const lampOn=st(5);bulb.material.opacity=lampOn;pool.material.opacity=lampOn*.09*lampX;lampL.intensity=lampOn*(lite?14:18)*lampX;
 cam.position.copy(camPath.getPoint(ease(a)));
 yaw+=(tyaw-yaw)*.08;rig.rotation.y=-.42+yaw+(reduce?0:mx*.3+Math.sin(t*.22)*.12);rig.rotation.x=reduce?0:my*.08;
 lk0.set(rig.position.x-(rig.userData.lx??2.6),rig.position.y+.1,0);
 if(dive){const k=ease(cl((t-dive.t0)/.75));cam.position.lerpVectors(cam.position,dive.to,k);lk0.lerp(dive.look,k);if(k>.55&&!dive.fired){dive.fired=true;dive.go()}}
 cam.lookAt(lk0);const rk=a.toFixed(3)+rig.rotation.y.toFixed(2);if(rk!==shA){shA=rk;renderer.shadowMap.needsUpdate=true}renderer.render(scene,cam);
 if(!reduce&&sceneVis&&!document.hidden){running=true;requestAnimationFrame(frame)}}
addEventListener('scroll',()=>{if(reduce)frame()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sceneVis)kick()});
{const d=new Date();setSky(window.__svSky?window.__svSky.h:d.getHours()+d.getMinutes()/60,window.__svSky&&window.__svSky.wx);document.addEventListener('svsky',e=>setSky(e.detail.h,e.detail.wx))}
// light added to a transparent canvas turns white on a light page, so the halo and the desk edge are for the dark theme only
const rt=document.documentElement,theme=()=>{halo.visible=deskEdge.visible=rt.dataset.theme==='dark'};theme();
new MutationObserver(()=>{theme();if(reduce)frame();else{lastIn=performance.now();kick()}}).observe(rt,{attributes:true,attributeFilter:['data-theme']});
// weak device or graphics level 1: one pixel per pixel, 30 frames a second at most, no shadows. Follows the level while the page is open
const power=()=>{const s=savePower();pace.cap(s?30:0);pace.setRatio(s?1:fullPR);key.castShadow=!lite&&!s;shA=-1;size()};power();onLevel(()=>{power();if(reduce)frame();else kick()});
// what a yearly theme may do here (season-kit.js): put a voxel object on the desk, draw over the monitor (HOOK.screen), dim the PC's lights (HOOK.lamp),
// ask for a fresh picture under reduced motion, and know whether the mouse is over something that already does its own thing
HOOK.add=(pts,{x,z,size,ry=.5})=>{const g=new THREE.Group(),n=pts.length,m=new THREE.InstancedMesh(new THREE.BoxGeometry(.96,.96,.96),mat('#ffffff',{roughness:.7,metalness:0}),n),o=new THREE.Object3D(),c=new THREE.Color(),ax=k=>pts.map(p=>p[k]),lo=[0,1,2].map(k=>Math.min(...ax(k))),hi=[0,1,2].map(k=>Math.max(...ax(k))),u=size/(hi[1]-lo[1]+1);
 pts.forEach((p,i)=>{o.position.set(p[0]-(lo[0]+hi[0])/2,p[1]-lo[1]+.5,p[2]-(lo[2]+hi[2])/2);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(p[3]))});m.scale.setScalar(u);g.add(m);
 const nd=node(g,5,x,z,1,false,ry);shA=-1;HOOK.draw();return()=>{rig.remove(nd.g,nd.gh);nodes.splice(nodes.indexOf(nd),1);m.geometry.dispose();m.material.dispose();shA=-1;HOOK.draw()}};
// a theme may hold the sky (Ramadan keeps it night); null gives it back to the clock
HOOK.sky=k=>{const [h,w]=skyL;held=k;setSky(h,w);if(reduce)frame()};
HOOK.draw=()=>{if(reduce){fc=-1;frame()}else kick()};HOOK.busy=()=>!!hot||!!dive;
frame();window.__ready=true;canvas._hero=HOOK;document.dispatchEvent(new Event('hero-ready'));
}
