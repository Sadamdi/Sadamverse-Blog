// ---- page transition to and from the playground: a curtain that grows from the click
(()=>{const pt=document.getElementById('pt'),red=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(pt.classList.contains('on'))requestAnimationFrame(()=>requestAnimationFrame(()=>{pt.classList.remove('now');pt.classList.remove('on')}));
 addEventListener('pageshow',e=>{if(e.persisted)pt.classList.remove('on')});
 let pf=0;const pre=()=>{if(pf++)return;const l=document.createElement('link');l.rel='prefetch';l.href='playground.html';document.head.appendChild(l)};
 const pg=document.getElementById('pgv');if(pg&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>{pg.classList.toggle('off',!e.isIntersecting);if(e.isIntersecting)pre()}).observe(pg);
 document.addEventListener('click',e=>{const a=e.target.closest('a[href="playground.html"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();
  if(red){location.href=a.href;return}dispatchEvent(new CustomEvent('sv-leave',{detail:{x:e.clientX,y:e.clientY}}));pt.classList.add('now');pt.style.setProperty('--x',e.clientX+'px');pt.style.setProperty('--y',e.clientY+'px');void pt.offsetWidth;pt.classList.remove('now');pt.classList.add('on');setTimeout(()=>location.href=a.href,650)})})();
