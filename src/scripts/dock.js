(()=>{const d=document.getElementById('dock');if(!d)return;const as=[...d.querySelectorAll('.dk-p a')],items=[...d.querySelectorAll('.dk-p>*')];items.forEach((a,k)=>a.style.setProperty('--k',k));d.style.setProperty('--c',(items.length-1)/2);
let t=0;const open=()=>{d.classList.remove('c');clearTimeout(t);t=setTimeout(()=>d.classList.add('c'),2600)};
// from the Contact section down the dock stays folded while scrolling; the button and the links still open it
const ct=document.getElementById('contact'),low=()=>!!ct&&ct.getBoundingClientRect().top<innerHeight*.55,auto=()=>{if(!low())open()};
document.getElementById('dkB').onclick=open;addEventListener('scroll',auto,{passive:true});items.forEach(a=>a.addEventListener('click',open));auto();
const secs=as.map(a=>document.getElementById(a.dataset.s)).filter(Boolean);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)as.forEach(a=>a.classList.toggle('on',a.dataset.s===e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>io.observe(s))})();
