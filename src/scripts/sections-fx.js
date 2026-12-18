// Section extras that load only when the visitor gets near them (main.js): the live system diagram in Skills,
// and the project cards as small windows (accent colour per project, screenshot drifts slowly while on screen).
const lowFx = () => document.documentElement.classList.contains('fx-low');
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// ---- Skills: the stack as the system it builds. Data moves from the client through the API to cache, queue and database.
// Tap a part to filter the logo carousel below to the skills used there.
const NODES = [
 { id: 'fe', k: 'fe', name: 'Client', sub: 'web · mobile' },
 { id: 'be', k: 'be', name: 'API', sub: 'REST · sockets' },
 { id: 'ai', k: 'ai', name: 'AI', sub: 'LLM · agents' },
 { id: 'cache', k: 'data', name: 'Cache', sub: 'Redis' },
 { id: 'db', k: 'data', name: 'Database', sub: 'SQL · NoSQL' },
 { id: 'ops', k: 'ops', name: 'Infra', sub: 'Docker · CI · cloud' },
 { id: 'lang', k: 'lang', name: 'Code', sub: 'languages' },
 { id: 'tools', k: 'tools', name: 'Tools', sub: 'editor · git' }];
const EDGES = [['fe', 'be'], ['be', 'ai'], ['be', 'cache'], ['cache', 'db'], ['be', 'db', 1], ['be', 'ops'], ['lang', 'fe'], ['tools', 'fe']];
const WIDE = { w: 960, h: 320, at: { lang: [100, 50], tools: [100, 270], fe: [150, 160], be: [400, 160], ai: [640, 50], cache: [640, 160], db: [860, 160], ops: [400, 270] } };
const TALL = { w: 400, h: 560, at: { lang: [100, 50], tools: [300, 50], fe: [200, 150], be: [200, 260], ai: [80, 370], cache: [320, 370], db: [320, 480], ops: [80, 480] } };

export function skillMap({ SK, reduce }) {
 const skf = document.getElementById('skf'), host = document.getElementById('skills');
 if (!skf || !host || host.querySelector('.smap')) return;
 const box = document.createElement('div'); box.className = 'smap'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Skills by part of the system');
 const out = document.createElement('p'); out.className = 'smap-out'; out.setAttribute('aria-live', 'polite');
 skf.before(box); skf.before(out);
 let pick = null, L = null, svg = null, vis = false;
 const names = k => SK.filter(s => s[2] === k).map(s => s[0]);
 const draw = () => {
  const lay = box.clientWidth < 600 ? TALL : WIDE; if (lay === L) return; L = lay;
  const P = id => lay.at[id], bw = lay === TALL ? 160 : 176, bh = 56;
  // the API to database line bends round the cache so it doesn't hide behind it
  const ed = EDGES.map(([a, b, bend], i) => { const [x1, y1] = P(a), [x2, y2] = P(b), d = bend ? `M${x1} ${y1}Q${(x1 + x2) / 2 + (lay === TALL ? -150 : 0)} ${(y1 + y2) / 2 + (lay === TALL ? 0 : 110)} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`; return `<path id="se${i}" class="se" d="${d}"/>` }).join('');
  const dots = reduce ? '' : EDGES.map((e, i) => [0, 1].map(j => `<circle class="sp" r="4"><animateMotion dur="${2.4 + i * .3}s" begin="${-(j * 1.2 + i * .4)}s" repeatCount="indefinite"${i % 2 ? ' keyPoints="1;0" keyTimes="0;1"' : ''}><mpath href="#se${i}"/></animateMotion></circle>`).join('')).join('');
  const nd = NODES.map(n => { const [x, y] = P(n.id), c = names(n.k).length;
   return `<g class="sn" data-n="${n.id}" data-k="${n.k}" tabindex="0" role="button" aria-pressed="false" aria-label="${n.name}: ${c} skills" transform="translate(${x - bw / 2} ${y - bh / 2})"><rect width="${bw}" height="${bh}" rx="12"/><text x="14" y="24" class="sn-t">${n.name}</text><text x="14" y="42" class="sn-s">${n.sub}</text><text x="${bw - 12}" y="24" class="sn-c" text-anchor="end">${c}</text></g>` }).join('');
  box.innerHTML = `<svg viewBox="0 0 ${lay.w} ${lay.h}" aria-hidden="false">${ed}<g class="sps">${dots}</g>${nd}</svg>`; svg = box.firstChild;
  if (pick) mark(pick); sync() };
 // packets run only while the diagram is on screen, on a mouse device, without power saver
 const sync = () => { if (!svg || !svg.pauseAnimations) return; const run = vis && fine && !lowFx() && !reduce; box.classList.toggle('live', run); run ? svg.unpauseAnimations() : svg.pauseAnimations() };
 const mark = id => { box.querySelectorAll('.sn').forEach(g => { const on = g.dataset.n === id; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on) }) };
 const choose = g => {
  const id = g.dataset.n, k = g.dataset.k, again = pick === id; pick = again ? null : id; mark(pick);
  const chip = skf.querySelector(`[data-k="${again ? 'all' : k}"]`); if (chip) chip.click();
  const n = NODES.find(x => x.id === id);
  out.textContent = again ? '' : `${n.name}: ${names(k).join(', ')}` };
 box.addEventListener('click', e => { const g = e.target.closest('.sn'); if (g) choose(g) });
 box.addEventListener('keydown', e => { const g = e.target.closest('.sn'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(g) } });
 // a chip pressed by hand clears the diagram's pick
 skf.addEventListener('click', e => { if (!e.isTrusted) return; const b = e.target.closest('.chip'); if (!b) return; pick = null; mark(null); out.textContent = '' });
 new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync() }).observe(box);
 new ResizeObserver(draw).observe(box);
 new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
 draw();
 return { box };
}

// ---- project cards: accent colour per project, and the screenshot drifts top to bottom while the card is on screen
export function projectCards({ reduce }) {
 const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return (h + 160) % 360 };
 const tag = c => { if (c.dataset.acc) return; const n = (c.querySelector('h3,h4') || {}).textContent || ''; if (!n) return; c.dataset.acc = 1; c.style.setProperty('--acc', `hsl(${hue(n)} 70% 52%)`) };
 const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('pan', e.isIntersecting && fine && !reduce && !lowFx())), { rootMargin: '40px' });
 const scan = () => document.querySelectorAll('#grid .card,#work .work').forEach(c => { tag(c); if (!c.dataset.io) { c.dataset.io = 1; io.observe(c) } });
 scan(); const grid = document.getElementById('grid'); if (grid) new MutationObserver(scan).observe(grid, { childList: true });
}
