// ---- music player: bundled songs (music/tracks.js) + songs a visitor drops in, kept in their own IndexedDB.
// Lyrics come from lrclib.net at play time; nothing the visitor adds ever leaves the device.
(()=>{const $=id=>document.getElementById(id),au0=$('mpAu'),mp=$('mp'),pill=$('mpPill'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const fmt=s=>!isFinite(s)?'0:00':Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 let lib=(window.TRACKS||[]).map(t=>({...t,id:'b:'+t.f})),order=[],pos=0,cur=null,shuffle=true,lrc=[],lyI=-1,urls=[];
 // IndexedDB: one store of {id,a,t,blob,cover}
 const db=new Promise(r=>{if(!window.indexedDB)return r(null);const q=indexedDB.open('sadamverse-music',1);q.onupgradeneeded=()=>q.result.createObjectStore('tracks',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});
 const tx=async(mode,fn)=>{const d=await db;if(!d)return null;return new Promise((res,rej)=>{const t=d.transaction('tracks',mode),s=t.objectStore('tracks'),q=fn(s);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
 const mine=t=>{if(!t.blob)return{...t};const u=URL.createObjectURL(t.blob);urls.push(u);const c=t.cover instanceof Blob?URL.createObjectURL(t.cover):t.cover||'';return{...t,f:u,c,local:true}};
 // tiny ID3v2 reader: title, artist, cover picture
 async function id3(file){const out={};try{const b=new Uint8Array(await file.slice(0,Math.min(file.size,1<<21)).arrayBuffer());
  if(b[0]!==73||b[1]!==68||b[2]!==51)return out;const v=b[3],sz=(b[6]<<21)|(b[7]<<14)|(b[8]<<7)|b[9];let p=10;
  const dec=(e,a)=>{try{return new TextDecoder(e===0?'latin1':e===3?'utf-8':e===2?'utf-16be':'utf-16').decode(a).replace(/\0+$/,'').replace(/^﻿/,'')}catch{return''}};
  while(p+10<Math.min(sz+10,b.length)){const id=String.fromCharCode(b[p],b[p+1],b[p+2],b[p+3]);if(!/^[A-Z0-9]{4}$/.test(id))break;
   const n=v===4?(b[p+4]<<21)|(b[p+5]<<14)|(b[p+6]<<7)|b[p+7]:(b[p+4]<<24)|(b[p+5]<<16)|(b[p+6]<<8)|b[p+7],d=b.subarray(p+10,p+10+n);p+=10+n;if(!n)break;
   if(id==='TIT2')out.t=dec(d[0],d.subarray(1));else if(id==='TPE1')out.a=dec(d[0],d.subarray(1));
   else if(id==='APIC'&&!out.cover){const e=d[0];let i=1;while(d[i])i++;const mime=dec(0,d.subarray(1,i))||'image/jpeg';i+=2;
    if(e===1||e===2){while(i<d.length-1&&(d[i]||d[i+1]))i+=2;i+=2}else{while(d[i])i++;i++}out.cover=new Blob([d.subarray(i)],{type:mime})}}}catch{}return out}
 // ---- covers. A download that breaks off halfway can still count as finished: the browser then shows half a picture and
 // keeps it for 30 days. So a bundled cover is read whole first (the last bytes tell), and fetched again past the cache if
 // it was cut. A song without a cover, or one that never arrives, gets one drawn from its title.
 const CV='?v=2',covers=new Map(),drawnBy=new Map();
 const whole=u=>{let n=u.length;if(n<64)return false;const s=(i,x)=>String.fromCharCode(...u.subarray(i,i+x.length))===x;
  if(u[0]===255&&u[1]===216){while(n>2&&!u[n-1])n--;return u[n-2]===255&&u[n-1]===217}
  if(s(1,'PNG'))return s(n-8,'IEND');if(s(0,'RIFF'))return(u[4]|u[5]<<8|u[6]<<16|u[7]<<24)+8<=n;return false};
 const drawn=t=>{const k=t.id;if(drawnBy.has(k))return drawnBy.get(k);const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d'),s=t.t+'|'+t.a;let h=0;for(const q of s)h=(h*31+q.codePointAt(0))>>>0;
  x.fillStyle=['#0f766e','#92400e','#1d4ed8','#9f1239','#3f6212','#334155'][h%6];x.fillRect(0,0,300,300);x.fillStyle='#ffffff2b';x.beginPath();x.arc(h%300,(h>>8)%300,130,0,7);x.fill();
  x.fillStyle='#fff';x.font='700 120px '+(getComputedStyle(document.documentElement).getPropertyValue('--sans')||'sans-serif');x.textAlign='center';x.textBaseline='middle';
  x.fillText((t.t.match(/[\p{L}\p{N}]+/gu)||['♪']).slice(0,2).map(w=>[...w][0].toUpperCase()).join(''),150,158);const u=c.toDataURL('image/png');drawnBy.set(k,u);return u};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const cover=t=>{if(covers.has(t.id))return covers.get(t.id);
  const p=(async()=>{if(!t.c)return'';if(t.local||t.src)return t.c;
   for(const[ms,cache]of[[0,'default'],[300,'reload'],[1200,'reload']])try{await wait(ms);const r=await fetch(t.c+CV,{cache});if(!r.ok)continue;const b=await r.blob();if(whole(new Uint8Array(await b.arrayBuffer())))return URL.createObjectURL(b)}catch{}
   covers.delete(t.id);return''})();covers.set(t.id,p);return p};
 // put a song's cover into some <img>s; the drawn one steps in while a slow one is on its way, or when it can't be shown
 async function art(imgs,t){const mine=()=>imgs.filter(i=>i._t===t.id);imgs.forEach(i=>{i._t=t.id;i.onerror=()=>{i.onerror=null;i.src=drawn(t)}});
  const late=setTimeout(()=>mine().forEach(i=>i.src=drawn(t)),350),u=await cover(t);clearTimeout(late);mine().forEach(i=>i.src=u||drawn(t));return u}
 // cover lookup for a dropped song without artwork: iTunes search (JSONP, no key)
 const itunes=q=>new Promise(r=>{const cb='mpIt'+Date.now(),s=document.createElement('script');const end=v=>{window[cb]=()=>{};s.remove();r(v)};
  window[cb]=d=>{const x=d&&d.results&&d.results[0];end(x?x.artworkUrl100.replace('100x100','300x300'):'')};s.onerror=()=>end('');setTimeout(()=>end(""),8000);
  s.src='https://itunes.apple.com/search?entity=song&limit=1&callback='+cb+'&term='+encodeURIComponent(q);document.head.appendChild(s)});
 async function add(files){let first=null;for(const f of files){if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|ogg|wav|flac|aac)$/i.test(f.name))continue;
  const tg=await id3(f),base=f.name.replace(/\.[^.]+$/,'').replace(/\s*[\(\[][^)\]]*(lyric|official|audio|video|visualizer)[^)\]]*[\)\]]/ig,'').trim(),m=base.split(/\s+-\s+/);
  const t={id:'l:'+Date.now()+':'+f.name,a:tg.a||(m.length>1?m[0]:'unknown artist'),t:tg.t||(m.length>1?m.slice(1).join(' - '):base),blob:f,cover:tg.cover||''};
  if(!t.cover)t.cover=await itunes(t.a+' '+t.t);try{await tx('readwrite',s=>s.put(t))}catch{}const x=mine(t);lib.push(x);order.splice(pos+1,0,lib.length-1);first=first||x}
  saveList();render();if(first){tab('ls');play(lib.indexOf(first))}}
 // lyrics: lrclib.net, synced if it has them
 const clean=s=>s.replace(/\s*\(.*?\)|\s*\[.*?\]/g,'').replace(/\s+(ft|feat)\.?\s.*$/i,'').split(/,| & | x /i)[0].trim();
 const lyCache={};
 const dur=t=>new Promise(r=>{if(isFinite(au.duration)&&cur===t&&au.duration)return r(au.duration);const x=new Audio();x.preload='metadata';x.onloadedmetadata=()=>r(x.duration);x.onerror=()=>r(0);x.src=t.f;setTimeout(()=>r(0),4000)});
 async function lyrics(t){const ly=$('mpLy');lrc=[];lyI=-1;const key=t.a+'|'+t.t;ly.classList.remove('sy','plain');ly.innerHTML='<p class="c">// fetching lyrics from lrclib.net…</p>';offShow();
  // bundled songs ship word-level timings made offline (tools/align_lyrics.py): every word lights up as it is sung
  if(t.ly&&!t.local&&t.f){try{const r=await fetch(t.f.replace(/^music\/(.*)\.mp3$/,'music/lyrics/$1.json')+'?v=1');if(r.ok){const j=await r.json();if(cur!==t)return;
    lrc=j.l;lrc.w=1;ly.classList.add('sy');ly.innerHTML=lrc.map((l,i)=>`<p class="wl" data-i="${i}">${l.w.map(w=>`<span>${esc(w[2])}</span>`).join(' ')}</p>`).join('')+'<p class="c">// lyrics: lrclib.net · word timing: forced alignment</p>';top();return}}catch{}}
  // lrclib keeps several versions of a song (album, radio edit, live…); take the synced one whose length is closest to this file
  try{let d=lyCache[key];if(!d){const len=t.d||await dur(t),A=clean(t.a),T=clean(t.t),pick=a=>{const s=a.filter(x=>x.syncedLyrics);return(len&&s.length?s.sort((x,y)=>Math.abs(x.duration-len)-Math.abs(y.duration-len))[0]:s[0])||a.find(x=>x.plainLyrics)||null};
    let r=await fetch(`https://lrclib.net/api/search?artist_name=${encodeURIComponent(A)}&track_name=${encodeURIComponent(T)}`);d=pick(r.ok?await r.json():[]);
    if(!d||(len&&Math.abs(d.duration-len)>4)){r=await fetch('https://lrclib.net/api/search?q='+encodeURIComponent(A+' '+T));const e=pick(r.ok?await r.json():[]);if(e&&(!d||!len||Math.abs(e.duration-len)<Math.abs(d.duration-len)))d=e}
    if(d&&d.syncedLyrics&&(t.src==='itunes'||(len&&Math.abs(d.duration-len)>6)))d={plainLyrics:d.plainLyrics||d.syncedLyrics.replace(/^\[[^\]]*\]\s*/gm,'')};
    lyCache[key]=d||{}}
   if(cur!==t)return;
   if(d&&d.syncedLyrics){lrc=d.syncedLyrics.split('\n').map(l=>{const m=l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);return m?{s:+m[1]*60+ +m[2],x:m[3]}:null}).filter(Boolean);
    ly.classList.add('sy');ly.innerHTML=lrc.map((l,i)=>`<p data-i="${i}">${esc(l.x)||'♪ ♪ ♪'}</p>`).join('')+'<p class="c">// lyrics: lrclib.net</p>';top();
    if(t.local&&!(key in offs)&&d.duration)autoOff(t,key,d.duration)}
   else if(d&&d.plainLyrics){ly.classList.add('plain');ly.innerHTML=d.plainLyrics.split('\n').map(l=>`<p class="past">${esc(l)||'&nbsp;'}</p>`).join('')+'<p class="c">// lyrics: lrclib.net (not synced)</p>';}
   else ly.innerHTML='<p class="c">// no lyrics found for this one. just vibe ♪</p>'}catch{if(cur===t)ly.innerHTML='<p class="c">// lyrics offline right now</p>'}}
 // lyrics follow the song like a streaming app: the active line fills left to right, the pane glides to keep it in view.
 // Scrolling by hand stops following (the highlight keeps going) until "back to the beat" or a tap on a line.
 let follow=true,lyRaf=0,glide=0,held=null;const lyBox=$('mpLy'),syncB=$('mpSync'),UP=.12; // the line being sung stands 12% down; the same share is the space above the first line (player.css)
 const top=()=>{follow=true;syncB.hidden=true;lyBox.scrollTop=0;lyI=-2;syncLy()};
 function center(i,inst){const H=lyBox.clientHeight,p=lyBox.children[i];if(!H||!lrc.length)return;const to=p?p.offsetTop-H*UP-p.offsetHeight*.2:0;cancelAnimationFrame(glide);
  if(inst||reduce){lyBox.scrollTop=to;return}const from=lyBox.scrollTop,t0=performance.now(),d=480;(function g(n){const q=Math.min(1,(n-t0)/d),e=1-Math.pow(1-q,3);lyBox.scrollTop=from+(to-from)*e;if(q<1)glide=requestAnimationFrame(g)})(t0)}
 // while the player changes size the line keeps its place: the sung one when following, else the one the visitor was reading
 lyBox.addEventListener('scroll',()=>{if(follow||!lyBox.clientHeight)return;const y=lyBox.scrollTop,p=[...lyBox.children].find(p=>p.offsetTop+p.offsetHeight>y);held=p&&[p,p.offsetTop-y]},{passive:true});
 new ResizeObserver(()=>{if(!lyBox.clientHeight||!lrc.length)return;if(follow)center(lyI,true);else if(held&&held[0].isConnected)lyBox.scrollTop=held[0].offsetTop-held[1]}).observe(lyBox);
 // timing shift for this song: the visitor's own (±0.1 s buttons, kept on their device) or the automatic one
 const offs=JSON.parse(localStorage.getItem('ly-off')||'{}'),autoO={},okey=()=>cur?cur.a+'|'+cur.t:'',off=()=>{const k=okey();return k in offs?offs[k]:autoO[k]||0};
 const offShow=()=>{$('mpOffV').textContent=(off()>0?'+':'')+off().toFixed(1)+'s'};
 const nudge=v=>{const k=okey();if(!k)return;offs[k]=Math.round((off()+v)*10)/10;if(!offs[k])delete offs[k];localStorage.setItem('ly-off',JSON.stringify(offs));offShow();lyI=-2;syncLy()};
 $('mpOffM').onclick=()=>nudge(-.1);$('mpOffP').onclick=()=>nudge(.1);
 // lrclib times a song from its official release. A ripped file often carries extra silence up front, so the
 // lyrics run early by exactly that much: measure the silence and shift by it when the lengths say so.
 async function autoOff(t,key,lrcLen){try{const C=window.AudioContext||window.webkitAudioContext,ac=new C(),buf=await ac.decodeAudioData(await (await fetch(t.f)).arrayBuffer());ac.close&&ac.close();
   const x=buf.getChannelData(0),r=buf.sampleRate,n=Math.floor(r*.05);let st=0;for(let i=0;i+n<x.length&&i<r*30;i+=n){let e=0;for(let k=i;k<i+n;k+=4)e+=x[k]*x[k];if(Math.sqrt(e/(n/4))>.01){st=i/r;break}}
   const extra=buf.duration-lrcLen;if(st>.3&&Math.abs(extra-st)<1.5){autoO[key]=-Math.round(st*10)/10;if(cur===t){offShow();lyI=-2;syncLy()}}}catch{}}
 function syncLy(){if(!lrc.length)return;const s=au.currentTime+off()+(lrc.w?.06:.15);let i=-1;for(let k=0;k<lrc.length&&lrc[k].s<=s;k++)i=k;
  const ps=lyBox.children;if(i>=0){const L=lrc[i],p=ps[i];
   if(L.w){const sp=p.children;let j=-1;for(let k=0;k<L.w.length&&L.w[k][0]<=s;k++)j=k;
    if(p._j!==j||i!==lyI){p._j=j;for(let k=0;k<sp.length;k++){sp[k].classList.toggle('d',k<j||(k===j&&s>=L.w[k][1]));sp[k].classList.toggle('n',k===j&&s<L.w[k][1])}}
    if(j>=0&&s<L.w[j][1])sp[j].style.setProperty('--k',Math.max(0,Math.min(1,(s-L.w[j][0])/Math.max(.08,L.w[j][1]-L.w[j][0]))).toFixed(3));else if(j>=0&&sp[j].classList.contains('n')){sp[j].classList.remove('n');sp[j].classList.add('d')}}
   else{const a=L.s,b=(lrc[i+1]||{s:a+4}).s;p.style.setProperty('--k',Math.max(0,Math.min(1,(s-a)/Math.max(.3,b-a))).toFixed(3))}}
  // before the first line, three dots count the last seconds down
  const wt=i<0?lrc[0].s-s:0,cd=wt>.3?'●'.repeat(Math.min(3,Math.ceil(wt))):'';if((ps[0].dataset.cd||'')!==cd){if(cd)ps[0].dataset.cd=cd;else delete ps[0].dataset.cd}
  if(i===lyI)return;lyI=i;for(let k=0;k<lrc.length;k++){ps[k].classList.toggle('on',k===i);ps[k].classList.toggle('past',k<i)}
  if(!mp.hidden&&follow&&!lyBox.hidden)center(i)}
 const lyLoop=()=>{lyRaf=0;if(au.paused||mp.hidden)return;syncLy();lyRaf=requestAnimationFrame(lyLoop)};const lyKick=()=>{if(!lyRaf)lyRaf=requestAnimationFrame(lyLoop)};
 const unfollow=()=>{if(!lrc.length||!follow)return;follow=false;cancelAnimationFrame(glide);syncB.hidden=false};
 ['wheel','touchmove'].forEach(ev=>lyBox.addEventListener(ev,unfollow,{passive:true}));lyBox.addEventListener('keydown',e=>{if(/Arrow|Page|Home|End/.test(e.key))unfollow()});
 lyBox.addEventListener('pointerdown',e=>{if(e.target===lyBox&&e.offsetX>=lyBox.clientWidth)unfollow()});
 syncB.onclick=()=>{follow=true;syncB.hidden=true;center(lyI)};
 lyBox.addEventListener('click',e=>{const p=e.target.closest('p[data-i]');if(!p||!lrc.length)return;au.currentTime=Math.max(0,lrc[+p.dataset.i].s-off());follow=true;syncB.hidden=true;lyI=-2;if(au.paused)play();syncLy()});
 // list
 const tagOf=t=>t.src==='yt'?'<span class="lc yt">youtube</span>':t.src==='audius'?'<span class="lc on">audius</span>':t.src==='itunes'?'<span class="lc prv">preview</span>':t.local?'<span class="lc">local</span>':'';
 // The rows are only built again when the songs change: play and pause just repaint them, so the list keeps its place
 let rows='';const seeCv=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;seeCv.unobserve(e.target);const t=lib[+e.target.closest('li').dataset.i];if(t)art([e.target],t)}),{root:$('mpLs'),rootMargin:'120px 0px'});
 function render(){const box=$('mpList'),k=lib.map(t=>t.id).join('\n');
  if(k!==rows){rows=k;seeCv.disconnect();box.innerHTML=lib.map((t,i)=>`<li data-i="${i}"><span class="n"></span><img class="cv" alt="" src="data:,"><span class="tt"><b>${esc(t.t)}</b> <span>· ${esc(t.a)}</span></span>${t.local||t.src?`<span>${tagOf(t)} <button class="rm" type="button" data-rm="${i}" aria-label="Remove">✕</button></span>`:'<span></span>'}<span class="hd" aria-label="Drag to reorder" title="drag to reorder">⋮⋮</span></li>`).join('');box.querySelectorAll('.cv').forEach(i=>seeCv.observe(i))}
  [...box.children].forEach(li=>{const t=lib[+li.dataset.i];li.classList.toggle('on',t===cur);li.firstChild.textContent=t===cur&&!au.paused?'▶':String(+li.dataset.i+1).padStart(2,'0')})}
 $('mpList').onclick=async e=>{const rm=e.target.closest('[data-rm]');if(rm){const t=lib[+rm.dataset.rm];try{await tx('readwrite',s=>s.delete(t.id))}catch{}
   if(t===cur){au.pause();cur=null}const objs=order.map(i=>lib[i]).filter(o=>o!==t);lib.splice(lib.indexOf(t),1);order=objs.map(o=>lib.indexOf(o));if(!order.length)reorder();saveList();render();return}
  if(e.target.closest('.hd'))return;const li=e.target.closest('li');if(li)play(+li.dataset.i)};
 const reorder=()=>{order=lib.map((_,i)=>i);if(shuffle)shuf(order);pos=0};
 function show(t){$('mpT').textContent=t.t;$('mpA').textContent=t.a;$('mpS').textContent=t.src==='yt'?'~/music/youtube · full track, official player':t.src==='audius'?'~/music/audius · full track, streamed':t.src==='itunes'?'~/music/itunes · 30 s preview':t.local?'~/music/local · on your device':'~/music · bundled';
  $('mpPt').innerHTML=`<b>♪</b> ${esc(t.t)} · ${esc(t.a)}`;
  const meta=src=>{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.t,artist:t.a,artwork:src?[{src,sizes:'300x300'}]:[]})};meta('');
  art([$('mpC'),$('mpPc')],t).then(u=>{if(cur===t)meta(u||drawn(t))})}
 function load(i){cur=lib[i];if(!cur)return;const p=order.indexOf(i);if(p>=0)pos=p;au.crossOrigin=cur.src&&cur.src!=='yt'?'anonymous':null;au.src=cur.src==='yt'?'yt:'+cur.vid:cur.src==='audius'?AU+'/v1/tracks/'+cur.aid+'/stream?app_name=sadamverse':cur.f;show(cur);render();lyFor=null;if(!mp.hidden||played)ensureLy()}
 let lyFor=null,played=false;const ensureLy=()=>{if(cur&&lyFor!==cur){lyFor=cur;lyrics(cur)}};
 function play(i){if(i!=null&&lib[i]!==cur)load(i);if(!cur)load(order[pos]);played=true;ensureLy();viz();if(ac&&ac.state!=='running')ac.resume().catch(()=>{});au.play().catch(()=>{})}
 const step=d=>{if(!lib.length)return;pos=(pos+d+order.length)%order.length;load(order[pos]);play()};
 // YouTube songs play in YouTube's official embedded player (shown above the tabs); `au` hides which engine is playing
 const yt={p:null,on:false,paused:true,ready:null,vid:'',armed:false},H={},Ls={};
 // The iframe is born muted (autoplay policy); unmute it inside the first real play gesture, then keep it unmuted.
 const ytArm=()=>{try{if(!yt.p||!yt.p.unMute)return;yt.p.unMute();yt.p.setVolume(Math.round((au0.volume||.8)*100));yt.armed=true}catch{}};
 // Dock onto the cover square when it is really on screen; otherwise park off-screen.
 // Measuring the element beats guessing from class names: mini and the small sheet keep the cover.
 const placeYt=()=>{const b=$('mpYtBox');if(!b||b.hidden)return;
  const c=$('mpC');if(!c)return;
  const r=c.getBoundingClientRect();
  const shown=!mp.hidden&&c.getClientRects().length>0&&r.width>8&&r.height>8&&
   r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight;
  if(!shown){b.classList.add('off');return}
  b.classList.remove('off');b.style.left=r.left+'px';b.style.top=r.top+'px';b.style.width=r.width+'px';b.style.height=r.height+'px'};
 addEventListener('resize',placeYt,{passive:true});
 window.placeYt=placeYt; // the drag/resize script below is a separate closure and calls it too
 // the snap glide animates left/top for ~0.5s: follow it frame by frame so the embed doesn't lag behind the card
 let ytRaf=0;mp.addEventListener('transitionrun',()=>{if(ytRaf)return;const t0=performance.now(),f=()=>{placeYt();ytRaf=performance.now()-t0<700?requestAnimationFrame(f):0};f()});
 // any layout class change (mini / w-s / h-s / h-c / wide) or the card opening has to re-place the player,
 // because several code paths set those classes and the iframe must never be left inside a display:none box.
 new MutationObserver(()=>placeYt()).observe(mp,{attributes:true,attributeFilter:['class','hidden','style']});
 new ResizeObserver(()=>placeYt()).observe($('mpC'));
 const ytLoad=()=>yt.ready||(yt.ready=new Promise(r=>{window.onYouTubeIframeAPIReady=()=>{yt.p=new YT.Player('mpYt',{host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',videoId:yt.vid,playerVars:{playsinline:1,rel:0,modestbranding:1},
   events:{onReady:()=>{yt.cued=yt.vid;r()},onError:()=>H.onerror&&H.onerror(),onStateChange:e=>{if(!yt.on)return;const S=e.data;
    if(S===1){yt.paused=false;H.onloadedmetadata&&H.onloadedmetadata();H.onplay&&H.onplay();(Ls.play||[]).forEach(f=>f())}else if(S===2){yt.paused=true;H.onpause&&H.onpause()}else if(S===0){yt.paused=true;H.onpause&&H.onpause();if(au.loop){yt.p.seekTo(0);yt.p.playVideo()}else H.onended&&H.onended()}}}})};
  const sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';sc.onerror=()=>H.onerror&&H.onerror();document.head.appendChild(sc)}));
 setInterval(()=>{if(yt.on&&!yt.paused&&H.ontimeupdate)H.ontimeupdate()},250);
 const au={get paused(){return yt.on?yt.paused:au0.paused},
  get currentTime(){return yt.on?(yt.p&&yt.p.getCurrentTime?yt.p.getCurrentTime():0):au0.currentTime},set currentTime(v){if(yt.on){yt.p&&yt.p.seekTo(v,true);H.ontimeupdate&&H.ontimeupdate()}else au0.currentTime=v},
  get duration(){return yt.on?(yt.p&&yt.p.getDuration?yt.p.getDuration()||NaN:NaN):au0.duration},
  play(){if(!yt.on)return au0.play();return ytLoad().then(()=>{if(!yt.armed)ytArm();yt.p.playVideo();placeYt()})},pause(){yt.on?yt.p&&yt.p.pauseVideo():au0.pause()},
  get loop(){return au0.loop},set loop(v){au0.loop=v},get volume(){return au0.volume},set volume(v){au0.volume=v;if(yt.p&&yt.p.setVolume)yt.p.setVolume(v*100)},
  set crossOrigin(v){au0.crossOrigin=v},
  set src(v){const box=$('mpYtBox');if(v.startsWith('yt:')){yt.on=true;yt.paused=true;au0.pause();au0.removeAttribute('src');box.classList.add('off');box.hidden=false;placeYt();document.querySelector('.mp-now')?.classList.add('hasy');yt.vid=v.slice(3);const fresh=!yt.p;ytLoad().then(()=>{if(!fresh&&yt.on&&yt.vid===v.slice(3)){yt.p.cueVideoById({videoId:yt.vid});placeYt()}})}
   else{if(yt.on&&yt.p&&yt.p.stopVideo)yt.p.stopVideo();yt.on=false;box.hidden=true;document.querySelector('.mp-now')?.classList.remove('hasy');au0.src=v}},
  addEventListener(k,f){(Ls[k]=Ls[k]||[]).push(f);au0.addEventListener(k,f)}};
 ['ontimeupdate','onplay','onpause','onloadedmetadata','onerror','onended'].forEach(k=>Object.defineProperty(au,k,{set(f){H[k]=f;au0[k]=f},get(){return H[k]}}));
 // visualizer: log-spaced bands (like a 1/3-octave analyser) in dB, fast attack, slow release, peak caps.
 // Audio files are read through WebAudio. A YouTube embed can't be read by the page, so on a computer you can click
 // the bars to share this tab's audio; otherwise they only breathe while it plays.
 let ac=null,an=null,an2=null,cap=null,raf=0,fd=null,lv=[],pk=[],ph=[];const cv=$('mpV'),g=cv.getContext('2d');
 const mkAn=()=>{const a=ac.createAnalyser();a.fftSize=4096;a.smoothingTimeConstant=.55;a.minDecibels=-90;a.maxDecibels=-12;return a};
 function viz(){if(reduce||ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();an=mkAn();ac.createMediaElementSource(au0).connect(an);an.connect(ac.destination)}catch{ac=null}}
 const canCap=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)&&!matchMedia('(pointer:coarse)').matches;
 cv.addEventListener('click',async()=>{if(!yt.on||cap||!canCap())return;try{viz();const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,preferCurrentTab:true,selfBrowserSurface:'include'});
  st.getVideoTracks().forEach(t=>t.stop());if(!st.getAudioTracks().length){$('mpS').textContent='// no audio shared: tick "share tab audio" next time';return}
  cap=st;an2=mkAn();ac.createMediaStreamSource(st).connect(an2);ac.resume();st.getAudioTracks()[0].onended=()=>{cap=null;an2=null};kick()}catch{}});
 function draw(){raf=0;if(au.paused||mp.hidden||document.hidden)return;const dpr=Math.min(2,devicePixelRatio||1),W0=Math.round(cv.clientWidth*dpr),H0=Math.round(cv.clientHeight*dpr);if(!W0||!H0)return;if(cv.width!==W0)cv.width=W0;if(cv.height!==H0)cv.height=H0;const w=W0,h=H0;
  const src=yt.on?an2:an,n=Math.max(24,Math.min(72,Math.round(cv.clientWidth/7))),now=performance.now();
  if(lv.length!==n){lv=Array(n).fill(0);pk=Array(n).fill(0);ph=Array(n).fill(0)}
  let tgt;
  if(src){if(!fd||fd.length!==src.frequencyBinCount)fd=new Float32Array(src.frequencyBinCount);src.getFloatFrequencyData(fd);const ny=ac.sampleRate/2,lo=32,hi=Math.min(16000,ny),bin=f=>Math.min(fd.length-1,Math.max(1,Math.round(f/ny*fd.length)));
   tgt=lv.map((_,i)=>{const a=bin(lo*Math.pow(hi/lo,i/n)),b=Math.max(a,bin(lo*Math.pow(hi/lo,(i+1)/n))-1);let m=-200;for(let k=a;k<=b;k++)if(fd[k]>m)m=fd[k];
    const tilt=i/n*7;return Math.max(0,Math.min(1,(m+tilt-src.minDecibels)/(src.maxDecibels-src.minDecibels)))})}
  else{const t=now/1000;tgt=lv.map((_,i)=>.12+.1*Math.sin(t*2.1+i*.45)*Math.sin(t*.7+i*.13)+.05*Math.sin(t*5+i))}
  g.clearRect(0,0,w,h);const bw=w/n,gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'#0f766e');gr.addColorStop(.6,'#2dd4bf');gr.addColorStop(1,'#99f6e4');
  for(let i=0;i<n;i++){const v=tgt[i];lv[i]=v>lv[i]?lv[i]+(v-lv[i])*.6:lv[i]*.9+v*.1;
   if(lv[i]>=pk[i]){pk[i]=lv[i];ph[i]=now}else if(now-ph[i]>350)pk[i]=Math.max(lv[i],pk[i]-.012);
   const bh=Math.max(2*dpr,lv[i]*h*.92);g.globalAlpha=.55+lv[i]*.45;g.fillStyle=gr;g.fillRect(i*bw+dpr,h-bh,bw-2*dpr,bh);
   if(src){g.globalAlpha=.9;g.fillStyle='#f0fdfa';g.fillRect(i*bw+dpr,h-pk[i]*h*.92-2*dpr,bw-2*dpr,1.5*dpr)}}
  g.globalAlpha=1;const tt=yt.on&&!an2?(canCap()?'click to read this tab’s audio (Chrome asks which tab)':'YouTube audio can’t be read here, the bars only breathe'):'';if(cv.title!==tt){cv.title=tt;cv.style.cursor=yt.on&&!an2&&canCap()?'pointer':''}
  raf=requestAnimationFrame(draw)}
 const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 new ResizeObserver(()=>{if(cv.clientHeight)kick()}).observe(cv); // draw() stops when the bars have no room; this starts it again
 // controls
 const ui=()=>{const on=!au.paused;dispatchEvent(new CustomEvent('sv-music',{detail:on}));$('mpPP').textContent=on?'❚❚ pause':'▶ play';$('mpPP').setAttribute('aria-label',on?'Pause':'Play');pill.classList.toggle('on',on);render();if(on)kick()};
 $('mpPP').onclick=()=>{if(ac&&ac.state==='suspended')ac.resume();au.paused?play():au.pause()};$('mpNx').onclick=()=>step(1);$('mpPr').onclick=()=>au.currentTime>4?au.currentTime=0:step(-1);
 $('mpSh').onclick=e=>{shuffle=!shuffle;e.currentTarget.setAttribute('aria-pressed',shuffle);const c=lib.indexOf(cur);reorder();if(c>=0){order.splice(order.indexOf(c),1);order.unshift(c)}};
 $('mpLp').onclick=e=>{au.loop=!au.loop;e.currentTarget.setAttribute('aria-pressed',au.loop)};
 const vol=$('mpVol'),seek=$('mpSeek');vol.oninput=()=>{au.volume=vol.value/100;vol.style.setProperty('--p',vol.value+'%')};vol.oninput();
 seek.oninput=()=>{if(au.duration)au.currentTime=seek.value/1000*au.duration};
 au.ontimeupdate=()=>{const p=au.duration?au.currentTime/au.duration*1000:0;seek.value=p;seek.style.setProperty('--p',p/10+'%');$('mpCur').textContent=fmt(au.currentTime);syncLy()};
 au.addEventListener('play',lyKick);au.onloadedmetadata=()=>$('mpDur').textContent=fmt(au.duration);au.onplay=au.onpause=ui;au.onended=()=>step(1);
 au.onerror=()=>{if(cur){$('mpS').textContent='// could not load this file, skipping';setTimeout(()=>step(1),1200)}};
 if('mediaSession' in navigator){const ms=navigator.mediaSession;ms.setActionHandler('play',()=>play());ms.setActionHandler('pause',()=>au.pause());ms.setActionHandler('nexttrack',()=>step(1));ms.setActionHandler('previoustrack',()=>step(-1))}
 // open / close
 const open=o=>{mp.hidden=!o;setTimeout(placeYt,0);pill.style.opacity=o?0:1;pill.classList.toggle('m3-off',o);pill.style.pointerEvents=o?'none':'';if(o){ensureLy();kick();lyKick();lyI=-2;follow=true;syncB.hidden=true;syncLy()}};
 pill.onclick=()=>open(true);$('mpX').onclick=()=>{open(false);if(mp.contains(document.activeElement))pill.focus({preventScroll:true})};addEventListener('keydown',e=>{if(e.key==='Escape'&&!mp.hidden)open(false)});
 const panes={ly:lyBox,ls:$('mpLs'),sr:$('mpSr')},at={};let tabN='ly';
 const tab=k=>{at[tabN]=panes[tabN].scrollTop;tabN=k;document.querySelectorAll('.mp-tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===k));for(const n in panes)panes[n].hidden=n!==k;$('mpFt').hidden=k!=='ly';
  if(k==='sr'&&!matchMedia('(pointer:coarse)').matches)$('mpQi').focus();syncB.hidden=true;if(k==='ly'){follow=true;center(lyI,true)}else panes[k].scrollTop=at[k]||0};
 document.querySelector('.mp-tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)tab(b.dataset.t)};
 // search: full tracks from Audius (open API, no key) and 30 s previews from iTunes, side by side
 const AU='https://api.audius.co';let found=[],qn=0;
 const itq=q=>new Promise(r=>{const cb='mpIq'+Date.now(),s=document.createElement('script');const end=v=>{window[cb]=()=>{};s.remove();r(v)};
  window[cb]=d=>end((d&&d.results||[]).filter(x=>x.previewUrl).map(x=>({id:'it:'+x.trackId,src:'itunes',a:x.artistName,t:x.trackName,f:x.previewUrl,c:(x.artworkUrl100||'').replace('100x100','300x300'),d:(x.trackTimeMillis||0)/1000})));
  s.onerror=()=>end([]);setTimeout(()=>end([]),10000);s.src='https://itunes.apple.com/search?entity=song&limit=8&callback='+cb+'&term='+encodeURIComponent(q);document.head.appendChild(s)});
 const auq=q=>fetch(AU+'/v1/tracks/search?app_name=sadamverse&query='+encodeURIComponent(q)).then(r=>r.json()).then(j=>(j.data||[]).filter(x=>x.is_streamable!==false&&(!x.access||x.access.stream)).slice(0,8).map(x=>({id:'au:'+x.id,aid:x.id,src:'audius',a:x.user&&x.user.name||'unknown',t:x.title,c:x.artwork&&(x.artwork['480x480']||x.artwork['150x150'])||'',d:x.duration}))).catch(()=>[]);
 const PIPED=['https://api.piped.private.coffee','https://pipedapi.kavin.rocks','https://pipedapi.adminforge.de','https://api.piped.yt'];
 // public Piped hosts come and go: ask them all at once, take the first useful answer, and skip a host that failed in the last 30 min
 const PD='mp-piped-dead',dead=()=>{try{const o=JSON.parse(localStorage.getItem(PD)||'{}'),t=Date.now();for(const k in o)if(t-o[k]>18e5)delete o[k];return o}catch{return{}}},
  bury=h=>{try{const o=dead();o[h]=Date.now();localStorage.setItem(PD,JSON.stringify(o))}catch{}};
 const ytOne=async(h,q,sig)=>{const r=await fetch(h+'/search?filter=music_songs&q='+encodeURIComponent(q),{signal:sig});if(!r.ok)throw 0;const j=await r.json();
   const v=(j.items||[]).filter(x=>x.type==='stream'&&typeof x.url==='string').slice(0,8).map(x=>{const id=(x.url.match(/v=([\w-]{11})/)||[])[1];return id&&{id:'yt:'+id,vid:id,src:'yt',a:String(x.uploaderName||'').replace(/ - Topic$/,''),t:String(x.title||''),c:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,d:+x.duration||0}}).filter(Boolean);
   if(!v.length)throw 0;return v};
 const ytq=async q=>{const d=dead();let hs=PIPED.filter(h=>!d[h]);if(!hs.length)hs=PIPED;const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),7000);
   try{return await Promise.any(hs.map(h=>ytOne(h,q,ac.signal).catch(e=>{if(!ac.signal.aborted)bury(h);throw e})))}catch{return[]}finally{clearTimeout(tm);ac.abort()}};
 const inLib=id=>lib.find(t=>t.id===id);
 function shR(){$('mpRes').innerHTML=found.length?found.map((t,i)=>`<li data-r="${i}"><img src="${esc(t.c)||'data:,'}" alt="" loading="lazy"><span class="tt"><b>${esc(t.t)}</b> <span>· ${esc(t.a)}</span><br><span class="tg ${t.src==='itunes'?'prv':'full'}">${t.src==='yt'?'full · youtube':t.src==='audius'?'full · audius':'30s preview · itunes'}</span> <span>${fmt(t.d)}</span></span><button type="button" class="ad${inLib(t.id)?' ok':''}" data-ad="${i}" aria-label="Add to playlist">${inLib(t.id)?'✓':'+'}</button></li>`).join(''):'<li class="c">// nothing found. try another spelling</li>';$('mpRes').querySelectorAll('img').forEach((im,i)=>{const no=()=>{im.onerror=null;im.src=drawn(found[i])};im.onerror=no;if(im.complete&&!im.naturalWidth)no()})}
 $('mpQ').onsubmit=async e=>{e.preventDefault();const q=$('mpQi').value.trim();if(!q)return;const n=++qn;$('mpRes').innerHTML='<li class="c">// searching…</li>';
  const [y,a,b]=await Promise.all([ytq(q),auq(q),itq(q)]);if(n!==qn)return;found=[...y.slice(0,6)];for(let i=0;i<8;i++){if(a[i])found.push(a[i]);if(b[i]&&!y.length)found.push(b[i])}if(y.length)found.push(...b.slice(0,3));shR()};
 // + saves the song (link and info only) to this device's playlist; a tap on the row plays it now
 async function keep(t){let x=inLib(t.id);if(x)return x;x={...t};if(!x.c)x.c=await itunes(x.a+' '+x.t);try{await tx('readwrite',s=>s.put(x))}catch{}lib.push(x);order.splice(pos+1,0,lib.length-1);saveList();render();return x}
 $('mpRes').onclick=async e=>{const ad=e.target.closest('[data-ad]'),li=e.target.closest('[data-r]');if(!li)return;const t=found[+li.dataset.r];const x=await keep(t);shR();if(!ad)play(lib.indexOf(x))};
 const saveList=()=>localStorage.setItem('mp-list',JSON.stringify(lib.map(t=>t.id)));
 // drag the ⋮⋮ handle to reorder (mouse and touch); with shuffle off the player follows this order
 (()=>{const L=$('mpList');let drag=null;
  L.addEventListener('pointerdown',e=>{const h=e.target.closest('.hd');if(!h)return;e.preventDefault();const li=h.closest('li');drag={li,y:e.clientY,from:+li.dataset.i};li.classList.add('drag');h.setPointerCapture(e.pointerId)});
  L.addEventListener('pointermove',e=>{if(!drag)return;const li=drag.li;li.style.transform=`translateY(${e.clientY-drag.y}px)`;
   const box=L.parentElement,r=box.getBoundingClientRect();if(e.clientY<r.top+30)box.scrollTop-=8;else if(e.clientY>r.bottom-30)box.scrollTop+=8;
   const sib=[...L.children].filter(x=>x!==li);for(const o of sib){const q=o.getBoundingClientRect();if(e.clientY<q.top+q.height/2){if(o.previousElementSibling!==li){const y0=li.getBoundingClientRect().top;L.insertBefore(li,o);drag.y+=li.getBoundingClientRect().top-y0}return}}
   if(L.lastElementChild!==li){const y0=li.getBoundingClientRect().top;L.appendChild(li);drag.y+=li.getBoundingClientRect().top-y0}});
  const end=()=>{if(!drag)return;const ids=[...L.children].map(x=>lib[+x.dataset.i]),objs=order.map(i=>lib[i]);drag=null;
   lib=ids;order=shuffle?objs.map(o=>lib.indexOf(o)):lib.map((_,i)=>i);if(cur)pos=Math.max(0,order.indexOf(lib.indexOf(cur)));saveList();rows='';render()};
  L.addEventListener('pointerup',end);L.addEventListener('pointercancel',end)})();
 // adding songs: picker, drop on the panel, or drop anywhere on the page
 const fi=$('mpFile'),dz=$('mpDz');$('mpDrop').onclick=()=>fi.click();$('mpDrop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fi.click()}};fi.onchange=()=>{add([...fi.files]);fi.value=''};
 let dn=0;const isF=e=>[...(e.dataTransfer?.types||[])].includes('Files');
 addEventListener('dragenter',e=>{if(!isF(e))return;dn++;dz.classList.add('on')});addEventListener('dragleave',()=>{if(--dn<=0){dn=0;dz.classList.remove('on')}});
 addEventListener('dragover',e=>{if(isF(e))e.preventDefault()});addEventListener('drop',e=>{if(!isF(e))return;e.preventDefault();dn=0;dz.classList.remove('on');const f=[...e.dataTransfer.files].filter(f=>/^audio\/|\.(mp3|m4a|ogg|wav|flac|aac)$/i.test(f.type||f.name));if(f.length){open(true);add(f)}});
 // carry the song across pages (home <-> playground): which one, where it was, and whether it was playing.
 // A fresh page may not start sound by itself, so if the browser says no, the first tap or key anywhere picks it up.
 const NOW='mp-now';
 addEventListener('pagehide',()=>{try{if(cur)sessionStorage.setItem(NOW,JSON.stringify({id:cur.id,t:au.currentTime||0,on:!au.paused,v:au0.volume,at:Date.now()}))}catch{}});
 function resume(){let s=null;try{s=JSON.parse(sessionStorage.getItem(NOW)||'null')}catch{}
  const i=s&&Date.now()-s.at<36e5?lib.findIndex(t=>t.id===s.id):-1;
  if(i<0){if(lib.length)load(order[0]);return}
  const k=order.indexOf(i);if(k>0){order.splice(k,1);order.unshift(i)}pos=0;load(i);
  if(s.v>=0&&s.v<=1){vol.value=Math.round(s.v*100);vol.oninput()}
  let sought=0;const seekTo=()=>{if(sought++||!(s.t>1))return;try{au.currentTime=s.t}catch{}};
  if(yt.on)au.addEventListener('play',seekTo);else{au0.addEventListener('loadedmetadata',seekTo,{once:true});if(au0.readyState>0)seekTo()}
  if(!s.on)return;
  const gest=['pointerdown','keydown'],off=()=>gest.forEach(g=>removeEventListener(g,tap,true));
  // the visualizer needs a sound context, and that only starts inside a tap; until then the song plays without it
  function tap(e){if(e.key==='Escape')return;off();if(au.paused){play();$('mpPt').innerHTML=`<b>♪</b> ${esc(cur.t)} · ${esc(cur.a)}`}else{viz();if(ac&&ac.state==='suspended')ac.resume()}}
  gest.forEach(g=>addEventListener(g,tap,true));
  const blocked=()=>{$('mpPt').innerHTML='<b>▶ tap</b> to resume · '+esc(cur.t)};
  let hush='';try{hush=sessionStorage.getItem('sv-quiet')}catch{} // Nyepi (season.js): music waits for a tap
  if(yt.on||hush==='full'){blocked();return}
  played=true;ensureLy();au0.play().catch(blocked)}
 // start: bundled + saved songs, shuffled fresh on every visit, nothing plays until asked
 tx('readonly',s=>s.getAll()).then(a=>{(a||[]).forEach(t=>lib.push(mine(t)))}).catch(()=>{}).finally(()=>{const sv=JSON.parse(localStorage.getItem('mp-list')||'[]');if(sv.length)lib.sort((x,y)=>{const a=sv.indexOf(x.id),b=sv.indexOf(y.id);return(a<0?1e4:a)-(b<0?1e4:b)});reorder();resume()});
 addEventListener('pagehide',()=>urls.forEach(u=>URL.revokeObjectURL(u)))})();
