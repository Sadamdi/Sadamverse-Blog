// Page extras loaded after the first paint (main.js, on idle): the navbar's sliding marker, the Resume line as an MRT line
// with a small train, odometer numbers and a voxel chart in the stats terminal, the playground preview that only runs on
// screen, and a spinning disc on the music player. Styles ride along here so the first page load stays the same size.
const lowFx = () => document.documentElement.classList.contains('fx-low');
const CSS = `
nav ul.has-ind{position:relative}
nav ul .nv-ind{position:absolute;left:0;bottom:-8px;height:2px;width:0;border-radius:2px;background:var(--ac);opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.3,1.35,.5,1),width .45s cubic-bezier(.3,1.35,.5,1),opacity .2s}
nav ul.has-ind a[aria-current]{text-decoration:none}
.dk-p a:hover svg,.dk-p a.on svg{animation:pfPop .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes pfPop{40%{transform:translateY(-3px) scale(1.12)}}
.tl.mrt .tl-line{width:8px;transform:translateX(-4px);background:linear-gradient(90deg,var(--line) 0 2px,transparent 2px 6px,var(--line) 6px) ,repeating-linear-gradient(transparent 0 7px,color-mix(in srgb,var(--line) 70%,transparent) 7px 9px)}
.tl.mrt .tl-line>i{width:2px;margin:0 auto;background:var(--ac)}
.tl.mrt .tl-cube{transform:none!important;width:18px;height:46px;margin-left:-9px;bottom:-34px;z-index:2}
.tl.mrt .tl-cube b{display:none}
.mrt-tr{position:absolute;inset:0;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))}.mrt-tr svg{display:block;width:100%;height:100%}
.mrt-tr .hl{animation:pfHl 1.4s ease-in-out infinite alternate}@keyframes pfHl{to{opacity:.35}}
.tl.mrt .ti:before{border-width:3px}.tl.mrt .ti.in:before{background:var(--bg);border-width:4px}
.tl.mrt .st{display:inline-block;margin-right:8px;padding:0 6px;border-radius:5px;background:var(--ac);color:#fff;font:700 10.5px/18px var(--mono);letter-spacing:.04em;vertical-align:1px}
.tl.mrt .tl-g span:before{content:"";display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 25%,transparent)}
.fx-low .mrt-tr,.tl.mrt.still .mrt-tr{display:none}
.term .tr{position:relative}.term .num.odo-src{color:transparent}
.term .odo{position:absolute;grid-column:2;grid-row:1;left:0;top:0;display:flex;color:#fbbf24;font-weight:700;pointer-events:none}
.term .odo>span{display:block;font-style:normal;color:#fbbf24}.term .odo .od{height:1.7em;overflow:hidden}.term .odo .od>span{display:block;line-height:1.7em;transition:transform .55s cubic-bezier(.2,.8,.2,1)}
.term .odo .od>span>span{display:block}
.tvx{margin:6px 0 4px;padding:10px 0 0 14px;border-left:2px solid #26302e}.tvx svg{display:block;width:100%;max-width:560px;height:auto}
.tvx .t{fill:#5eead4}.tvx .l{fill:#0f766e}.tvx .r{fill:#115e59}.tvx text{fill:#7d8b88;font:10px var(--mono)}.tvx .v{fill:#fbbf24;font-weight:700}
.tvx .cb{opacity:0;transform:translateY(-16px);transition:opacity .3s,transform .45s cubic-bezier(.3,1.5,.5,1);transition-delay:var(--d)}
.term.on .tvx .cb{opacity:1;transform:none}
.pgv:before{content:"";position:absolute;top:12px;left:14px;width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #ef444433;animation:pfLive 1.2s steps(2) infinite}
.pgv:after{content:"live preview";position:absolute;top:7px;left:28px;font:700 11px var(--mono);color:var(--mu)}
.pgv.off:before{animation:none;background:var(--mu);box-shadow:none}@keyframes pfLive{50%{opacity:.25}}
.pgv.walk .room .me{animation:pfWalk 9s ease-in-out infinite}
@keyframes pfWalk{0%,100%{translate:0 0 0}20%{translate:-26px -6px -58px}30%{translate:-26px 0 -60px}55%{translate:50px -6px -90px}65%{translate:52px 0 -92px}85%{translate:10px -6px 10px}}
.pgv.walk .room .mon{animation:pfMon 3s steps(1) infinite}@keyframes pfMon{50%{box-shadow:0 0 26px #2dd4bfcc}}
.mp-pill.on #mpPc{animation:pfSpin 3.2s linear infinite}
.mp-pill.on~.mp .mp-now img{border-radius:50%;animation:pfSpin 7s linear infinite;box-shadow:0 0 0 3px #0b0d0d,0 0 0 4px #2a3331;-webkit-mask:radial-gradient(circle,transparent 0 4px,#000 4.5px);mask:radial-gradient(circle,transparent 0 4px,#000 4.5px)}
@keyframes pfSpin{to{transform:rotate(1turn)}}
.fx-low .mp-pill.on #mpPc,.fx-low .mp-pill.on~.mp .mp-now img,.fx-low .pgv .room,.fx-low .pgv .room *{animation:none}
@media (prefers-reduced-motion:reduce){.mp-pill.on #mpPc,.mp-pill.on~.mp .mp-now img,.pgv:before,.pgv.walk .room .me,.pgv.walk .room .mon,.dk-p a svg{animation:none!important}.term .odo .od>span,.tvx .cb,nav ul .nv-ind{transition:none}.mrt-tr{display:none}}
`;

// ---- navbar: one marker slides to the section on screen instead of an underline jumping between links
function navMarker() {
 const ul = document.querySelector('nav ul'); if (!ul || ul.querySelector('.nv-ind')) return;
 const ind = document.createElement('li'); ind.className = 'nv-ind'; ind.setAttribute('aria-hidden', 'true'); ul.appendChild(ind); ul.classList.add('has-ind');
 let q = 0;
 const place = () => { q = 0; const a = ul.querySelector('a[aria-current]'); if (!a || !a.offsetWidth) { ind.style.opacity = 0; return }
  const ur = ul.getBoundingClientRect(), r = a.getBoundingClientRect(); ind.style.width = r.width + 'px'; ind.style.transform = `translateX(${r.left - ur.left}px)`; ind.style.opacity = 1 };
 const later = () => { if (!q) q = requestAnimationFrame(place) };
 new MutationObserver(later).observe(ul, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
 addEventListener('resize', later); document.fonts?.ready.then(later); place();
}

// ---- Resume: the timeline becomes a rail line. Each entry is a station with a code, and a small train rides the scroll.
const TRAIN = `<svg viewBox="0 0 18 46" aria-hidden="true"><rect x="1" y="1" width="16" height="40" rx="5" fill="#f8fafc" stroke="#94a3b8" stroke-width=".8"/><rect x="1" y="14" width="16" height="3" fill="#0f766e"/><rect x="1" y="30" width="16" height="3" fill="#0f766e"/><rect x="4" y="5" width="10" height="6" rx="1.5" fill="#334155"/><rect x="4" y="20" width="10" height="7" rx="1.5" fill="#334155"/><path d="M1 36q0 7 8 9 8-2 8-9z" fill="#e2e8f0" stroke="#94a3b8" stroke-width=".8"/><path d="M4 37h10l-1.5 4.5h-7z" fill="#7dd3fc"/><circle class="hl" cx="5" cy="43" r="1.3" fill="#fde047"/><circle class="hl" cx="13" cy="43" r="1.3" fill="#fde047"/><rect x="8" y="1" width="2" height="40" fill="#cbd5e1" opacity=".5"/></svg>`;
function mrtLine({ reduce }) {
 const tl = document.getElementById('tl'), cube = document.getElementById('tlCube'); if (!tl || !cube || tl.classList.contains('mrt')) return;
 tl.classList.add('mrt'); if (reduce) tl.classList.add('still');
 const tr = document.createElement('span'); tr.className = 'mrt-tr'; tr.innerHTML = TRAIN; cube.appendChild(tr);
 let code = 'ST', n = 0;
 [...tl.children].forEach(el => {
  if (el.classList.contains('tl-g')) { const t = el.textContent.trim(); code = t.slice(0, 2).toUpperCase(); n = 0; return }
  const yr = el.classList.contains('ti') && el.querySelector('.yr'); if (!yr || yr.querySelector('.st')) return;
  const b = document.createElement('b'); b.className = 'st'; b.textContent = code + (++n); b.title = 'Station ' + code + n; yr.prepend(b);
 });
}

// ---- stats terminal: numbers roll on digit wheels, and a small voxel chart rises under the rows (log scale, live values)
function odometer(el) {
 const w = document.createElement('span'); w.className = 'odo'; w.setAttribute('aria-hidden', 'true'); el.after(w); el.classList.add('odo-src');
 let cols = [];
 const wheel = '<span class="od"><span>' + [...'0123456789'].map(d => `<span>${d}</span>`).join('') + '</span></span>';
 const sync = () => {
  const tgt = (+el.dataset.n || 0).toLocaleString('en');
  if (w.dataset.f !== tgt) { w.dataset.f = tgt; w.innerHTML = [...tgt].map(c => /\d/.test(c) ? wheel : `<span class="sep">${c}</span>`).join(''); cols = [...w.querySelectorAll('.od>span')] }
  const want = tgt.replace(/\D/g, '').length, cur = el.textContent.replace(/\D/g, '').padStart(want, '0').slice(-want);
  cols.forEach((b, k) => { b.style.transform = `translateY(${-(+cur[k] || 0) * 1.7}em)` });
 };
 new MutationObserver(sync).observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['data-n'] });
 sync();
}
function statsFx() {
 const tm = document.querySelector('.term'); if (!tm || tm.querySelector('.tvx')) return;
 const rows = [...tm.querySelectorAll('.tr')].filter(r => r.querySelector('.num[data-n]'));
 rows.forEach(r => odometer(r.querySelector('.num[data-n]')));
 const box = document.createElement('div'); box.className = 'tvx'; box.setAttribute('role', 'img');
 const out = tm.querySelector('.tout'); if (!out) return; out.after(box);
 const cube = (x, y) => `<path class="t" d="M${x} ${y}l10 -5 10 5 -10 5z"/><path class="l" d="M${x} ${y}l10 5v10l-10 -5z"/><path class="r" d="M${x + 20} ${y}l-10 5v10l10 -5z"/>`;
 let last = '';
 const draw = () => {
  const d = rows.map(r => ({ k: r.querySelector('.k').textContent.replace(/"/g, '').split('_')[0], v: +r.querySelector('.num').dataset.n || 0 }));
  const sig = d.map(x => x.v).join(','); if (sig === last) return; last = sig;
  const top = Math.max(...d.map(x => Math.log10(x.v + 1))) || 1, H = 150, W = 40 + d.length * 92;
  let g = '';
  d.forEach((x, i) => {
   const n = Math.max(1, Math.round(Math.log10(x.v + 1) / top * 8)), cx = 30 + i * 92, base = H - 30;
   for (let j = 0; j < n; j++) g += `<g class="cb" style="--d:${i * 90 + j * 55}ms">${cube(cx, base - j * 10)}</g>`;
   g += `<text class="v" x="${cx + 10}" y="${base - n * 10 - 8}" text-anchor="middle">${x.v.toLocaleString('en')}</text><text x="${cx + 10}" y="${H - 4}" text-anchor="middle">${x.k}</text>`;
  });
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>`;
  box.setAttribute('aria-label', 'Chart of the numbers above: ' + d.map(x => x.k + ' ' + x.v).join(', '));
 };
 rows.forEach(r => new MutationObserver(draw).observe(r.querySelector('.num'), { attributes: true, attributeFilter: ['data-n'] }));
 draw();
}

// ---- playground teaser: the little room only moves while it is on screen; I walk between the desk, the shelf and the rack
function playgroundPreview({ reduce }) {
 const v = document.getElementById('pgv'); if (!v) return;
 if (!reduce) v.classList.add('walk');
 const io = new IntersectionObserver(([e]) => v.classList.toggle('off', !e.isIntersecting || lowFx()), { rootMargin: '80px' }); io.observe(v);
}

export default function pageFx({ reduce }) {
 if (!document.getElementById('pf-css')) { const s = document.createElement('style'); s.id = 'pf-css'; s.textContent = CSS; document.head.appendChild(s) }
 navMarker(); mrtLine({ reduce }); statsFx(); playgroundPreview({ reduce });
}
