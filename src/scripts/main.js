// Main page module: hero desk scene, skills, projects, stats, contact and the footer city loader.
// Moved out of index.html as is; three.js now comes from npm instead of unpkg.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
// ---- request line + typing role, same rhythm as the old site
const path='/engineers/sadamdi',pe=$('path');let i=0;
(function ty(){pe.textContent=path.slice(0,++i);if(i<path.length)setTimeout(ty,reduce?0:45);else $('ok').style.opacity=1})();
const roles=['Backend Engineer','System Architect','AI Agent Builder','Technology Explorer','Anime Enthusiast'];
(function(){const el=$('typed');if(reduce){el.textContent=roles[0];return}let r=0,c=0,del=false;
 (function tick(){const w=roles[r];el.textContent=w.slice(0,c);
  if(!del&&c<w.length){c++;return setTimeout(tick,95)}
  if(!del){del=true;return setTimeout(tick,1800)}
  if(c>0){c--;return setTimeout(tick,45)}
  del=false;r=(r+1)%roles.length;setTimeout(tick,300)})()})();

// ---- three.js: a dev desk that assembles on scroll; the monitor shows the backend architecture coming up stage by stage, then live traffic
const canvas=$('scene');
const lite=matchMedia('(pointer:coarse)').matches||innerWidth<860,touch=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas,antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.25:lite?1.5:2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
renderer.shadowMap.enabled=!lite;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;let shA=-1;
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(9,6.2,13);
const rig=new THREE.Group();scene.add(rig);
const key=new THREE.DirectionalLight(0xffffff,1.7);key.position.set(4,9,7);key.castShadow=!lite;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;
key.shadow.camera.left=key.shadow.camera.bottom=-6;key.shadow.camera.right=key.shadow.camera.top=6;scene.add(key);
const rim=new THREE.DirectionalLight(0x8b5cf6,1.4);rim.position.set(-6,4,-6);scene.add(rim);
const rim2=new THREE.DirectionalLight(0x2dd4bf,.9);rim2.position.set(6,2,-5);scene.add(rim2);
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
const halo=M(new THREE.PlaneGeometry(3.6,2.2),glow(TEAL,.0),0,1.55,-.36);mon.add(halo);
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
const keyG=RB(.135,.06,.135,.015),KC=15,KR=5,keys=new THREE.InstancedMesh(keyG,mat('#1d1d21',{roughness:.5}),KC*KR);const dk=new THREE.Object3D();
for(let r=0;r<KR;r++)for(let c=0;c<KC;c++){dk.position.set(-1.12+c*.16,.11,-.32+r*.16);dk.scale.set(r===4&&c>3&&c<11?(c===7?7:0):1,1,1);dk.updateMatrix();keys.setMatrixAt(r*KC+c,dk.matrix)}kb.add(keys);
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
 g.fillStyle='#8b949e';g.font='15px Consolas,monospace';g.fillText('sadamverse — architecture.live',90,22);
 g.strokeStyle='rgba(45,212,191,.06)';g.lineWidth=1;for(let x=0;x<700;x+=28){g.beginPath();g.moveTo(x,34);g.lineTo(x,SH);g.stroke()}for(let y=34;y<SH;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(700,y);g.stroke()}}
function drawScreen(a,t){const g=sx,st=k=>cl((a*K-k)*1.25);g.drawImage(bgC,0,0);
 const live=cl((a-.93)/.07);
 SE.forEach(([u,v],i)=>{const A=SN[NI[u]],B=SN[NI[v]],p=st(Math.max(A[3],B[3])+.3);if(p<=0)return;const ax=A[1]+40,ay=A[2],bx=B[1]-40,by=B[2],mx=(ax+bx)/2;
  g.strokeStyle=`rgba(45,212,191,${.25+.35*p})`;g.lineWidth=2;g.setLineDash([]);g.beginPath();g.moveTo(ax,ay);g.bezierCurveTo(mx,ay,mx,by,ax+(bx-ax)*p,ay+(by-ay)*p);g.stroke();
  if(live>0){for(let k=0;k<2;k++){const v2=((t*.45+i*.17+k*.5)%1),back=k===1,q=back?1-v2:v2,x=(1-q)**3*ax+3*(1-q)**2*q*mx+3*(1-q)*q*q*mx+q**3*bx,y=(1-q)**3*ay+3*(1-q)**2*q*ay+3*(1-q)*q*q*by+q**3*by;
   g.fillStyle=back?'#fbbf24':'#5eead4';g.globalAlpha=live;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.globalAlpha=1}}});
 SN.forEach(([n,x,y,s])=>{const p=st(s);if(p<=0){g.strokeStyle='rgba(139,148,158,.18)';g.setLineDash([5,5]);g.strokeRect(x-40,y-21,80,42);g.setLineDash([]);return}
  const e=ease(p),w=80*e,h=42*e;g.fillStyle=s>=3?'#0f2e2b':'#1a1f2b';g.strokeStyle=s===4?'#a855f7':s<=2?'#fbbf24':'#2dd4bf';g.lineWidth=2;
  g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);g.fill();g.stroke();if(p>.6){g.fillStyle='#e6edf3';g.font='600 15px Consolas,monospace';g.textAlign='center';g.fillText(n,x,y+5);g.textAlign='left'}});
 g.fillStyle='#0d1117';g.fillRect(704,34,320,SH);g.fillStyle='#30363d';g.fillRect(703,34,1,SH);
 g.font='14px Consolas,monospace';let y=64;LOG.forEach(([s,l])=>{const p=st(s);if(p<=.05)return;g.fillStyle=l[0]==='$'?'#8b949e':'#3fb950';g.globalAlpha=Math.min(1,p*2);g.fillText(l.slice(0,Math.ceil(l.length*Math.min(1,p*1.6))),716,y);g.globalAlpha=1;y+=24});
 if(live>0){g.fillStyle='#6e7681';g.fillText('— live traffic —',716,y+6);const off=Math.floor(t*1.6);for(let k=0;k<6;k++){const r=REQ[(off+k)%REQ.length];g.fillStyle=r.includes(' 201')||r.includes(' 101')?'#d2a8ff':'#58a6ff';g.globalAlpha=live*(1-k*.13);g.fillText(r,716,y+32+k*22)}g.globalAlpha=1}
 else if(Math.floor(t*2)%2){g.fillStyle='#2dd4bf';g.fillRect(716,y-12,9,16)}
 scrT.needsUpdate=true}
const CAM0=cam.position.clone();
// interaction
let mx=0,my=0,drag=false,lx=0,yaw=0,tyaw=0;
addEventListener('pointermove',e=>{if(touch)return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(drag){tyaw+=(e.clientX-lx)*.006;lx=e.clientX}},{passive:true});
if(!touch){canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX});addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);canvas.style.pointerEvents='auto'}else{canvas.style.pointerEvents='none';mx=my=0}
function size(){const w=canvas.clientWidth,hh=canvas.clientHeight;renderer.setSize(w,hh,false);cam.aspect=w/hh;
 rig.position.set(w>860?4.4:0,w>860?.75:.1,0);rig.scale.setScalar(w>860?.72:.9);rig.userData.lx=w>860?2.6:0;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const N=STAGES.length,K=N+.9;
const stepsEl=$('steps');STAGES.forEach(([n],k)=>{const d=document.createElement('div');d.innerHTML=`<span><b>0${k+1}</b> ${n}</span><span class="st">waiting</span>`;stepsEl.appendChild(d)});
let lastS=-1;function updSteps(a){$('prog').style.width=(a*100).toFixed(1)+'%';const n=Math.min(N,Math.floor(a*K+.02));if(n===lastS)return;lastS=n;
 [...stepsEl.children].forEach((d,k)=>{d.classList.toggle('on',k<n);d.querySelector('.st').textContent=k<n?'built ✓':'waiting'});
 $('stepTxt').textContent=n>=N?'all services up · requests flowing':n?`building ${STAGES[Math.min(n,N-1)][0].toLowerCase()}…`:'scroll to lay the foundation'}
const clock=new THREE.Clock();const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;const cl=v=>Math.min(1,Math.max(0,v));
const pin=document.querySelector('.pin');const hsl=new THREE.Color();
let sceneVis=true,running=false,fc=0,lastT=0;const kick=()=>{if(!running&&!reduce){running=true;requestAnimationFrame(frame)}};
new IntersectionObserver(([e])=>{sceneVis=e.isIntersecting;if(sceneVis)kick()}).observe(canvas);
function frame(){running=false;const t=clock.getElapsedTime(),dt=Math.min(.05,t-lastT);lastT=t;fc++;
 const pr=cl((scrollY-pin.offsetTop)/(pin.offsetHeight-innerHeight));const a=window.__A??(reduce?1:pr);const st=k=>cl((a*K-k)*1.25);
 nodes.forEach(n=>{const lk=cl((a*K-n.stage)*1.25-n.j*.1),e=ease(lk),f=1-e,g=n.g;
  g.visible=lk>0||(a>.01&&a*K>n.stage-.35);
  if(n.fromBelow)g.position.set(n.home.x,n.home.y-2.2*f,n.home.z);
  else{g.position.set(n.home.x+n.side*.6*f,n.home.y+(2.6+n.stage*.25)*f+(reduce?0:Math.sin(t*.9+n.ph)*.08*f),n.home.z);g.rotation.set(.25*f*n.side,n.ry+.6*f*n.side,0)}
  g.scale.setScalar(.75+.25*e);n.gh.material.opacity=(1-e)*(.1+(reduce?0:.08*Math.sin(t*2.2-n.stage*.7)))});
 updSteps(a);const live=cl((a-.93)/.07);
 if(fc%(touch?6:lite?3:2)===0)drawScreen(a,t);
 halo.material.opacity=.035*st(0);deskEdge.material.opacity=.25*live;
 const pw=st(1),rgb=st(2);fans.forEach(({ring,hub,k})=>{hub.rotation.z-=dt*(2+pw*14);hsl.setHSL(((t*.08+k*.12)%1),.9,.6);ring.material.color.copy(hsl);ring.material.opacity=rgb;ring.parent.children[2].material.opacity=rgb*.6});
 hsl.setHSL((t*.08+.3)%1,.9,.55);strip.material.color.copy(hsl);strip.material.opacity=rgb;pcLight.intensity=rgb*6;pcLight.color.copy(hsl);
 spk.forEach((r,j)=>{hsl.setHSL((t*.08+j*.5)%1,.85,.6);r.material.color.copy(hsl);r.material.opacity=rgb*(.6+.4*Math.sin(t*3+j))});
 ugT.offset.x=(ugT.offset.x+dt*.08)%1;const kbOn=st(3);ug.material.opacity=.55*kbOn;keyGlow.material.opacity=.35*kbOn;padEdge.material.opacity=.8*st(4);mLed.material.opacity=st(4);
 const lampOn=st(5);bulb.material.opacity=lampOn;pool.material.opacity=lampOn*.09;lampL.intensity=lampOn*(lite?14:18);
 cam.position.copy(CAM0).multiplyScalar(1.12-.16*ease(a));
 yaw+=(tyaw-yaw)*.08;rig.rotation.y=-.42+yaw+(reduce?0:mx*.3+Math.sin(t*.22)*.12);rig.rotation.x=reduce?0:my*.08;
 cam.lookAt(rig.position.x-(rig.userData.lx??2.6),rig.position.y+.1,0);const rk=a.toFixed(3)+rig.rotation.y.toFixed(2);if(rk!==shA){shA=rk;renderer.shadowMap.needsUpdate=true}renderer.render(scene,cam);
 if(!reduce&&sceneVis&&!document.hidden){running=true;requestAnimationFrame(frame)}}
addEventListener('scroll',()=>{if(reduce)frame()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sceneVis)kick()});
frame();window.__ready=true;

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
if(location.protocol.startsWith('http')&&!/localhost|127\.0/.test(location.hostname)){const live=(q,n)=>fetch('stats.php'+q,{cache:'no-store'}).then(r=>r.json()).then(d=>{put('stC',d.commits);put('stR',d.repos);put('stV',d.total_views||d.views)}).catch(()=>{if(n)setTimeout(()=>live('',n-1),1500)});live('?hit=1',2)}}

// ---- skills: grayscale logos drifting left, hover eases to a stop and shows colour + name (old site behaviour)
const D='https://cdn.jsdelivr.net/gh/devicons/devicon/icons/',SI='https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/',S2='https://cdn.simpleicons.org/';
const SK=[
 ['Go',D+'go/go-original-wordmark.svg','lang'],['TypeScript',D+'typescript/typescript-original.svg','lang'],['JavaScript',D+'javascript/javascript-original.svg','lang'],
 ['Python',D+'python/python-original.svg','lang'],['Dart',D+'dart/dart-original.svg','lang'],['Java',D+'java/java-original.svg','lang'],['PHP',D+'php/php-original.svg','lang'],
 ['C#',D+'csharp/csharp-original.svg','lang'],['C++',D+'cplusplus/cplusplus-original.svg','lang'],['HTML',D+'html5/html5-original.svg','lang'],['CSS',D+'css3/css3-original.svg','lang'],
 ['Node.js',D+'nodejs/nodejs-original.svg','be'],['Express',D+'express/express-original.svg','be'],['Fiber',D+'fiber/fiber-original.svg','be'],['NestJS',D+'nestjs/nestjs-original.svg','be'],
 ['FastAPI',D+'fastapi/fastapi-original.svg','be'],['Prisma',D+'prisma/prisma-original.svg','be'],['Socket.IO',D+'socketio/socketio-original.svg','be'],['Swagger / OpenAPI',D+'swagger/swagger-original.svg','be'],
 ['JWT',S2+'jsonwebtokens','be'],['Zod',S2+'zod','be'],['Vitest',D+'vitest/vitest-original.svg','be'],['Jest',D+'jest/jest-plain.svg','be'],
 ['PostgreSQL',D+'postgresql/postgresql-original.svg','data'],['PostGIS',null,'data'],['MongoDB',D+'mongodb/mongodb-original.svg','data'],['Redis',D+'redis/redis-original.svg','data'],
 ['MySQL',D+'mysql/mysql-original.svg','data'],['SQLite',D+'sqlite/sqlite-original.svg','data'],['MinIO',S2+'minio','data'],['Firebase',D+'firebase/firebase-original.svg','data'],
 ['React',D+'react/react-original.svg','fe'],['Vite',D+'vitejs/vitejs-original.svg','fe'],['Tailwind CSS',D+'tailwindcss/tailwindcss-original.svg','fe'],['three.js',D+'threejs/threejs-original.svg','fe'],['Flutter',D+'flutter/flutter-original.svg','fe'],
 ['Gemini',S2+'googlegemini','ai'],['OpenAI',SI+'openai.svg','ai'],['MCP',S2+'modelcontextprotocol','ai'],['PyTorch',D+'pytorch/pytorch-original.svg','ai'],
 ['Docker',D+'docker/docker-original.svg','ops'],['Nginx',D+'nginx/nginx-original.svg','ops'],['Linux',D+'linux/linux-original.svg','ops'],['GitHub Actions',D+'githubactions/githubactions-original.svg','ops'],
 ['Cloudflare',D+'cloudflare/cloudflare-original.svg','ops'],['Vercel',D+'vercel/vercel-original.svg','ops'],
 ['Git',D+'git/git-original.svg','tools'],['GitHub',D+'github/github-original.svg','tools'],['VS Code',D+'vscode/vscode-original.svg','tools'],['Cursor',S2+'cursor','tools'],['Claude Code',S2+'claude','tools'],
 ['Android Studio',D+'androidstudio/androidstudio-original.svg','tools'],['Postman',D+'postman/postman-original.svg','tools'],['Figma',D+'figma/figma-original.svg','tools'],['pnpm',D+'pnpm/pnpm-original.svg','tools'],
 ['Project IDX','https://avatars.githubusercontent.com/u/139895814?s=200&v=4','tools'],['NetBeans',D+'netbeans/netbeans-original.svg','tools'],['Replit',D+'replit/replit-original.svg','tools'],
 ['Termux','https://raw.githubusercontent.com/termux/termux-app/master/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png','tools'],['Flowgorithm',null,'tools']];
const SKC=[['all','All'],['lang','Languages'],['be','Backend & APIs'],['data','Databases & storage'],['fe','Frontend & mobile'],['ai','AI'],['ops','DevOps & cloud'],['tools','Tools']];
const skb=$('skb'),skf=$('skf');let skEls=[],skW=0,spd=1,tsp=1,sf='all',hover=false;const GAP=104;
skf.innerHTML=SKC.map(([k,n])=>`<button class="chip" data-k="${k}" aria-pressed="${k==='all'}">${n}</button>`).join('');
$('skl').innerHTML=SKC.slice(1).map(([k,n])=>`<span><b>${SK.filter(s=>s[2]===k).length}</b> ${n.toLowerCase()}</span>`).join('');
const ini=n=>n.replace(/[^A-Za-z0-9 ]/g,'').split(' ').map(w=>w[0]).join('').slice(0,3).toUpperCase();
// a stream, not a rebuild: tiles spawn at the right edge, drift left and are dropped once off the left edge.
// switching category only swaps the queue, so the old tiles finish their trip (a bit faster) while the new ones follow in.
const skList=()=>sf==='all'?SK:SK.filter(s=>s[2]===sf);let skQ=skList(),skI=0,skBoost=0;
const skImg={};SK.forEach(([n,src])=>{if(src){const i=new Image();i.src=src;skImg[n]=i}});
function skMake(x){const [n,src]=skQ[skI++%skQ.length];const d=document.createElement('div');d.className='sk';
 d.innerHTML=`<div class="tile">${src?`<img src="${src}" alt="">`:`<b class="ini">${ini(n)}</b>`}</div><span>${n}</span>`;
 const im=d.querySelector('img');if(im)im.onerror=()=>{im.replaceWith(Object.assign(document.createElement('b'),{className:'ini',textContent:ini(n)}))};
 d.title=n;d._x=x;d.style.left='0';d.style.opacity='0';d.style.transform=`translate3d(${x}px,0,0)`;d.style.willChange='transform,opacity';skb.appendChild(d);skEls.push(d);return d}
function skFill(){const W=skb.clientWidth;let r=skEls.length?skEls[skEls.length-1]._x:-GAP+24;while(r<W+GAP){r+=GAP;skMake(r)}}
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
// thumbnails + links into the project viewer for entries that have a project
setTimeout(()=>{const TLP={'Kelilink':'Kelilink','Soko':'Soko','HIMATIF Encoder website':'HIMATIF Encoder platform','SekitarKampus':'SekitarKampus','TalentHub':'TalentHub','Tastify':'Tastify','Gemini · OpenAI':'HIMATIF Encoder platform'};
tl.querySelectorAll('.tc').forEach(c=>{const at=c.querySelector('.at').textContent;const key=Object.keys(TLP).find(k=>at.includes(k));if(!key)return;
 const i=P.findIndex(p=>p.name===TLP[key]);if(i<0)return;const p=P[i];const m=p.media.find(x=>x.kind!=='video'&&x.kind!=='diagram')||(p.img?{src:p.img}:null);
 if(m)c.insertAdjacentHTML('afterbegin',`<div class="tth"><img src="${m.src}" alt="" loading="lazy"></div>`);
 c.insertAdjacentHTML('beforeend',`<button class="tmore" type="button">${esc(p.name)} details →</button>`);c.querySelector('.tmore').onclick=()=>open_(i)});layTL()});
// any card tilts toward the pointer in 3D with a soft glare (mouse/pen only; touch keeps the scroll-in animations), one rAF per frame
if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){const SEL='.card,.work,.tc,.stat,.tth';let cur=null,ev=null,raf=0;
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
function browser(el,items){if(!el||!items.length)return;el.innerHTML=`<div class="bfc"><div class="bf"><div class="tb"><i></i><i></i><i></i></div><div class="sc">${items.map((m,j)=>`<img src="${m.src}" alt="${esc(m.cap)}" class="${j?'':'on'}">`).join('')}</div><span class="cap">${esc(items[0].cap)}</span></div></div>`;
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
if(!reduce){const cio=window.__cio||(window.__cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const c=e.target;window.__cio.unobserve(c);c.classList.add('pop');requestAnimationFrame(()=>c.classList.remove('pre'));setTimeout(()=>c.classList.remove('pop'),1600)}),{threshold:.12}));grid.querySelectorAll('.card').forEach((c,i)=>{c.classList.add('pre');c.style.setProperty('--d',(i%3)*90+'ms');c.style.setProperty('--ry',(i%3-1)*-18+'deg');cio.observe(c)})}
let f='all',q='';const cnt=$('count');
function apply(){let n=0;grid.querySelectorAll('.card').forEach(c=>{const p=P[c.dataset.i];const hay=(p.name+' '+p.desc+' '+p.langs.join(' ')+' '+(p.fe||'')+' '+(p.be||'')+' '+(p.topics||[]).join(' ')).toLowerCase();
 const ok=(f==='all'||p.cat.split(' ').includes(f))&&(!q||hay.includes(q));c.classList.toggle('hide',!ok);n+=ok});cnt.textContent=`${n} of ${P.length} projects`}
document.querySelectorAll('#more .chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('#more .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));f=b.dataset.f;apply()});
$('q').oninput=e=>{q=e.target.value.trim().toLowerCase();apply()};apply();

// ---- terminal stats: type the command, then print the rows
(()=>{const tm=document.querySelector('.term'),ty=tm.querySelector('.typ'),s=ty.dataset.t;
 const go=()=>{if(reduce){ty.textContent=s;tm.classList.add('on');return}let k=0;const t=setInterval(()=>{ty.textContent=s.slice(0,++k);if(k>=s.length){clearInterval(t);tm.classList.add('on');tm.querySelectorAll('.tr').forEach((r,j)=>r.style.transitionDelay=j*120+'ms')}},38)};
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();go()}},{threshold:.4}).observe(tm)})();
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
 draw()})();// ---- CV envelope: scratch the wax seal (or tap "just open it"), the flap opens, the CV slides out, then read or download
(()=>{const btn=$('cvBtn'),box=$('cvx'),env=$('env'),cv=$('seal'),g=cv.getContext('2d');let opened=false,down=false,last=null,full=1;
 const paint=()=>{g.globalCompositeOperation='source-over';g.clearRect(0,0,140,140);const r=g.createRadialGradient(56,52,8,70,70,70);r.addColorStop(0,'#f2c66d');r.addColorStop(1,'#b7791f');g.fillStyle=r;g.beginPath();g.arc(70,70,66,0,7);g.fill();
  g.strokeStyle='rgba(120,70,10,.5)';g.lineWidth=3;g.beginPath();g.arc(70,70,50,0,7);g.stroke();g.fillStyle='#7a4a0e';g.font='700 34px ui-monospace,Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('SA',70,72)};
 const left=()=>{const d=g.getImageData(0,0,140,140).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>40)n++;return n/(d.length/16)};
 const open=()=>{if(opened)return;opened=true;env.classList.add('open');setTimeout(()=>box.classList.add('read'),reduce?0:1500)};
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*140/r.width,(e.clientY-r.top)*140/r.height]};
 const scratch=e=>{const[p,q]=xy(e);g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=34;g.beginPath();g.moveTo(...(last||[p,q]));g.lineTo(p,q);g.stroke();last=[p,q];if(left()<full*.6)open()};
 cv.addEventListener('pointerdown',e=>{down=true;last=null;cv.setPointerCapture(e.pointerId);scratch(e)});cv.addEventListener('pointermove',e=>{if(down)scratch(e)});
 cv.addEventListener('pointerup',()=>{down=false});cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open()});cv.tabIndex=0;
 const close=()=>{box.hidden=true;document.body.style.overflow=''};
 btn.addEventListener('click',e=>{e.preventDefault();opened=false;env.classList.remove('open');box.classList.remove('read');paint();full=left();box.hidden=false;document.body.style.overflow='hidden';if(reduce)open();$('cvSkip').focus({preventScroll:true})});
 $('cvSkip').onclick=open;box.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()})})();// ---- contact: the form folds into a paper plane that flies off toward the inbox
function fly(fm){const r=fm.getBoundingClientRect(),x0=r.left+r.width/2-28,y0=r.top+r.height/2-28,p=document.createElement('div');p.className='plane';
 p.innerHTML='<svg viewBox="0 0 64 64"><path d="M4 30 60 6 44 56 30 38z" fill="#fff"/><path d="M30 38 60 6 22 34z" fill="#d7e3e0"/><path d="M30 38 26 52 22 34z" fill="#9fb3af"/><path d="M4 30 60 6 44 56 30 38z" fill="none" stroke="#0f766e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 p.style.left=x0+'px';p.style.top=y0+'px';document.body.appendChild(p);const dx=innerWidth-x0+80,dy=-y0-120;
 p.animate([{transform:'translate(0,0) rotate(-10deg) scale(.4)',opacity:0},{transform:'translate(0,0) rotate(-6deg) scale(1)',opacity:1,offset:.12},{transform:`translate(${dx*.25}px,${40}px) rotate(8deg) scale(1)`,offset:.4},{transform:`translate(${dx*.6}px,${dy*.35}px) rotate(-18deg) scale(.9)`,offset:.7},{transform:`translate(${dx}px,${dy}px) rotate(-28deg) scale(.6)`,opacity:.9}],{duration:1500,easing:'cubic-bezier(.45,0,.35,1)'}).onfinish=()=>p.remove()}
// ---- footer city: its code is fetched only when you get near the bottom (or open #evtest)
(()=>{const ft=document.querySelector('.ft');if(!ft)return;let go=false;const load=()=>{if(go)return;go=true;import(/* @vite-ignore */ new URL('assets/city.js?v=18',document.baseURI).href).then(m=>m.default({$,reduce})).catch(e=>{go=false;console.warn('city',e)})};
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
function overview(p){return `${p.private&&p.facts?.length?`<div class="facts">${p.facts.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`:''}
 <p style="font-size:18px">${esc(p.desc)}</p>${p.fe||p.be?`<div class="dfb"><div><b>Frontend</b>${esc(p.fe||'—')}</div><div><b>Backend</b>${esc(p.be||'—')}</div></div>`:''}
 ${p.private?`<p style="color:var(--mu)">The code is private, so this page shows an overview and real screens only.</p>`:''}`}
function open_(i){const p=cur=P[i];kf='all';
 $('dk').textContent=p.private?'private repository · overview only':`github.com/Sadamdi/${p.repo}`;$('dt').textContent=p.name;$('dd').textContent=p.role||p.desc;
 $('dl').innerHTML=(p.demo?`<a class="btn p s" href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>`:'')+(p.url?`<a class="btn s" href="${p.url}" target="_blank" rel="noopener">View repository ↗</a>`:'');
 dlg.classList.toggle('nomedia',!p.media.length);
 const kinds=[...new Set(p.media.map(m=>m.kind==='design'?'web':m.kind))];
 $('vk').innerHTML=kinds.length>1?['all',...kinds].map(k=>`<button class="chip" data-k="${k}" aria-pressed="${k==='all'}">${k==='all'?'All':KN[k]} ${k==='all'?p.media.length:p.media.filter(m=>(m.kind==='design'?'web':m.kind)===k).length}</button>`).join(''):'';
 $('vk').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{$('vk').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));kf=b.dataset.k;thumbs()});
 if(p.media.length)thumbs();
 const hasRm=!p.private&&p.readme;$('tRm').hidden=!hasRm;
 const tab=w=>{$('tOv').setAttribute('aria-pressed',w==='ov');$('tRm').setAttribute('aria-pressed',w==='rm');$('dm').innerHTML=w==='rm'?p.readme:overview(p)};
 $('tOv').onclick=()=>tab('ov');$('tRm').onclick=()=>tab('rm');tab('ov');
 $('di').innerHTML=`<dl>${p.role?`<div><dt>Role</dt><dd>${esc(p.role)}</dd></div>`:''}
  <div><dt>Category</dt><dd>${esc(p.cat.split(' ').join(' · '))}</dd></div>
  ${p.fe?`<div><dt>Frontend</dt><dd>${esc(p.fe)}</dd></div>`:''}${p.be?`<div><dt>Backend</dt><dd>${esc(p.be)}</dd></div>`:''}
  <div><dt>Languages</dt><dd class="tags">${p.langs.map(l=>`<span>${esc(l)}</span>`).join('')}</dd></div>
  ${p.topics?.length?`<div><dt>Topics</dt><dd class="tags">${p.topics.map(l=>`<span>${esc(l)}</span>`).join('')}</dd></div>`:''}
  ${p.updated?`<div><dt>Last update</dt><dd>${p.updated}</dd></div>`:''}${p.media.length?`<div><dt>Media</dt><dd>${cnt_(p)||p.media.length+' items'}</dd></div>`:''}</dl>`;
 dlg.showModal();dlg.scrollTop=0}
grid.addEventListener('click',e=>{if(e.target.closest('a'))return;const c=e.target.closest('.card');if(c)open_(c.dataset.i)});
grid.addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest('.card');if(c)open_(c.dataset.i)}});
$('dx').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
window.__open=open_;
$('f').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target),b=e.target.querySelector('button');
 b.textContent='Sending…';b.disabled=true;const fm=e.target;if(!reduce){fm.classList.add('fold');setTimeout(()=>fly(fm),420)};d.append('_subject','Portfolio: message from '+d.get('name'));
 const st=$('rst'),code=$('code');
 fetch('https://formspree.io/f/mdkkpqgy',{method:'POST',body:d,headers:{Accept:'application/json'}}).then(r=>r.json().then(j=>({ok:r.ok,j})))
  .then(({ok,j})=>{if(!ok)throw new Error(j.errors?.map(x=>x.message).join(', ')||'failed');code.textContent='201 Created';st.textContent='delivered, I will reply soon';e.target.reset()})
  .catch(err=>{code.textContent='502 Bad Gateway';st.textContent='not sent: '+err.message+', email me directly'})
  .finally(()=>{setTimeout(()=>e.target.classList.remove('fold'),reduce?0:1500);$('resp').classList.add('on');b.disabled=false;b.textContent='Send request →'})});
