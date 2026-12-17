// Section titles "decode" like terminal output the first time they scroll into view: each letter cycles
// through a few glyphs, then locks, left to right. The font is monospace, so the width never changes.
// Text only (no child elements), once per title, skipped for reduced motion. Screen readers get the real
// title through aria-label while it runs.
const GLYPHS = '01<>/#$%*_=+[]{}';
export default function decode({ reduce }) {
 if (reduce || !('IntersectionObserver' in window)) return;
 const hs = [...document.querySelectorAll('main h2, section h2')].filter(h => !h.children.length && h.textContent.trim().length > 2 && !h.closest('dialog,.md'));
 if (!hs.length) return;
 const run = h => {
  const txt = h.textContent, n = txt.length, start = performance.now(), dur = Math.min(900, 260 + n * 22);
  h.setAttribute('aria-label', txt); h.classList.add('dec');
  const tick = now => {
   const t = Math.min(1, (now - start) / dur); let out = '';
   for (let i = 0; i < n; i++) {
    const c = txt[i], lock = (i + 1) / n <= t * 1.15;
    out += lock || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
   }
   h.textContent = out;
   if (t < 1) requestAnimationFrame(tick); else { h.textContent = txt; h.removeAttribute('aria-label'); h.classList.remove('dec') }
  };
  requestAnimationFrame(tick);
 };
 const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target) } }), { threshold: .6 });
 hs.forEach(h => io.observe(h));
}
