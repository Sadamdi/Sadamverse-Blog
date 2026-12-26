(()=>{const d=document.getElementById('dock');if(!d)return;const as=[...d.querySelectorAll('.dk-p a')],items=[...d.querySelectorAll('.dk-p>*')];items.forEach((a,k)=>a.style.setProperty('--k',k));d.style.setProperty('--c',(items.length-1)/2);
let t=0;const fold=()=>{clearTimeout(t);d.classList.add('c')},open=(ms=1800)=>{d._o=Date.now();d.classList.remove('c');clearTimeout(t);t=setTimeout(fold,ms)};
// the open dock covers the right edge of the page, so it folds as soon as you tap or drag something else (the ring, the search box) or start typing; a swipe that scrolls ends in pointercancel and leaves it be
document.addEventListener('pointerup',e=>{if(!d.classList.contains('c')&&!d.contains(e.target))fold()},true);document.addEventListener('focusin',e=>{if(!d.contains(e.target))fold()});
// from the Contact section down the dock stays folded while scrolling; the button and the links still open it
const ct=document.getElementById('contact'),low=()=>!!ct&&ct.getBoundingClientRect().top<innerHeight*.55,auto=()=>{if(!low())open()};
// after a section link the smooth scroll would keep it open; it folds a moment after it lands instead
let jump=0,jt=0;const quiet=ms=>{clearTimeout(jt);jt=setTimeout(()=>{jump=0},ms)};
document.getElementById('dkB').onclick=()=>open(2600);// on a phone the open dock sits over the text, so reading down keeps it folded and scrolling back up brings it out
let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY,up=y<ly-2,dn=y>ly+2;if(up||dn)ly=y;if(jump){quiet(200);return}if(innerWidth>860||up)auto();else if(dn&&!d.classList.contains('c')&&Date.now()-(d._o||0)>700)fold()},{passive:true});
items.forEach(a=>a.addEventListener('click',()=>{if(!a.matches('a')){open(2600);return}jump=1;quiet(1000);open(1200)}));
// while the arrival animation plays the dock stays folded; on a phone it stays so afterwards, because it would open over the name that just landed
if(document.getElementById('m3i')){fold();addEventListener('m3-intro',()=>{if(innerWidth>860)auto()},{once:true})}else auto();
const secs=as.map(a=>document.getElementById(a.dataset.s)).filter(Boolean);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)as.forEach(a=>a.classList.toggle('on',a.dataset.s===e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>io.observe(s))})();
