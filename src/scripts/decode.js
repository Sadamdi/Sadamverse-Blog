// Titles "decode" like terminal output the first time they scroll into view: every letter cycles through
// random glyphs, then locks, left to right. Long enough to see the effect, short enough not to wait for it
// (about 0.75 to 1.5 s), with the glyphs changing about 18 times a second rather than every frame.
// Covers section titles and their GET /… kickers, the Selected work titles, the project cards, the resume
// timeline and the project dialog title (window.__decode). Only text nodes change, so a badge such as
// AWARD stays as it is. Proportional fonts get look-alike letters (wide for wide, narrow for narrow) and a
// fixed height while they run, so nothing below them moves. Skipped for reduced motion; screen readers get
// the real title through aria-label while it runs.
const SYM = '01<>/#$%*_=+[]{}';
const UP = 'ABCDEFGHKNOPRSUVXYZ', LO = 'abcdeghknopqsuvxyz', DG = '0123456789';
const pick = s => s[(Math.random() * s.length) | 0];
const glyph = (c, mono) => {
 if (c === ' ' || c === '\u00a0') return c;
 if (mono) return pick(SYM);
 if (c >= 'A' && c <= 'Z') return pick(UP);
 if (c >= 'a' && c <= 'z') return pick(LO);
 if (c >= '0' && c <= '9') return pick(DG);
 return c;
};
export default function decode({ reduce }) {
 if (reduce) { window.__decode = () => {}; return; }
 const run = (el, opt = {}) => {
  if (el._dec && !opt.force) return;
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.aw,.kn,svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; for (let n; (n = tw.nextNode());) if (n.data.trim()) nodes.push(n);
  if (!nodes.length) return;
  const txts = nodes.map(n => n.data), N = txts.join('').length;
  if (N < 2) return;
  const mono = /mono/i.test(getComputedStyle(el).fontFamily);
  const dur = opt.dur || Math.min(1500, Math.max(750, 450 + N * 28)), hold = opt.hold ?? 120, step = 55;
  const tok = el._dec = {}; el.setAttribute('aria-label', el.textContent.trim()); el.classList.add('dec');
  if (el._h0 == null) el._h0 = el.style.height; el.style.height = el._h0; if (!mono && el.offsetHeight) el.style.height = el.offsetHeight + 'px';
  let start = 0, last = 0;
  const done = () => { nodes.forEach((n, k) => n.data = txts[k]); if (el._dec !== tok) return; el.removeAttribute('aria-label'); el.classList.remove('dec'); el.style.height = el._h0; el._h0 = null; el._dec = null; };
  const tick = now => {
   if (!start) start = now;
   if (el._dec !== tok || !nodes[0].isConnected) return done();
   const t = Math.max(0, (now - start - hold) / dur);
   if (t >= 1) return done();
   if (now - last >= step) {
    last = now; let i = 0;
    nodes.forEach((n, k) => {
     const s = txts[k]; let out = '';
     for (let j = 0; j < s.length; j++, i++) out += (i + 1) / N <= t * 1.08 ? s[j] : glyph(s[j], mono);
     n.data = out;
    });
   }
   requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 };
 window.__decode = el => el && run(el, { dur: 800, hold: 80, force: true });
 if (!('IntersectionObserver' in window)) return;
 const titles = [...document.querySelectorAll('main h2, section h2, .kicker, .work h3, #grid .card h4, .tc h4')].filter(h => !h.closest('dialog,.md'));
 const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; io.unobserve(el);
  // cards in one row start a little apart so the row doesn't decode in lockstep
  const d = el.matches('.card h4') ? (+el.closest('.card').dataset.i % 3) * 110 : el.matches('.kicker') ? 0 : 90;
  setTimeout(() => run(el), d);
 }), { threshold: .6 });
 titles.forEach(h => io.observe(h));
}
