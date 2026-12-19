// Section extras that load only when the visitor gets near them (main.js): the stack listing in Skills,
// and the project cards as small windows (accent colour per project, screenshot drifts slowly while on screen).
const lowFx = () => document.documentElement.classList.contains('fx-low');
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// ---- Skills: the stack as `tree` prints it. Each folder is a part of the system, laid out the way data flows:
// code and tools feed the client, the client calls the API, the API reaches AI, infra and the cache in front of the
// database. Each row is a button: pick a folder to filter the logo list below (the chips do the same).
const ROWS = [
 // id, filter key, folder, what it holds, tree prefix, prefix under it (phones put the note on a second line)
 ['lang', 'lang', 'code', 'languages', '├── ', '│   '],
 ['tools', 'tools', 'tools', 'editor · git', '├── ', '│   '],
 ['fe', 'fe', 'client', 'web · mobile', '└── ', '    │   '],
 ['be', 'be', 'api', 'REST · sockets', '    └── ', '        │   '],
 ['ai', 'ai', 'ai', 'LLM · agents', '        ├── ', '        │   '],
 ['ops', 'ops', 'infra', 'Docker · CI · cloud', '        ├── ', '        │   '],
 ['cache', 'data', 'cache', 'Redis', '        └── ', '            │   '],
 ['db', 'data', 'database', 'SQL · NoSQL', '            └── ', '                ']];
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function skillMap({ SK, reduce }) {
 const skf = document.getElementById('skf'), host = document.getElementById('skills');
 if (!skf || !host || host.querySelector('.smap')) return;
 const n = k => SK.filter(s => s[2] === k).length;
 const box = document.createElement('div'); box.className = 'smap'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Skills by part of the system');
 box.innerHTML = `<p class="smt-cmd"><b aria-hidden="true">$</b> tree ~/stack</p><p class="smt-root" aria-hidden="true">~/stack</p><div class="smt-rows">${ROWS.map(([id, k, dir, sub, pre, cont], i) => { const c = n(k);
  return `<button type="button" class="sn" data-n="${id}" data-k="${k}" aria-pressed="false" aria-label="${dir}: ${c} skills, ${esc(sub)}" style="--i:${i}"><span class="smt-p" aria-hidden="true"><i>${pre}</i><b>${dir}/</b></span><span class="smt-c" aria-hidden="true">${c}</span><span class="smt-b" aria-hidden="true" style="--n:${c}"></span><span class="smt-s" aria-hidden="true"><i>${cont}</i>${esc(sub)}</span></button>` }).join('')}</div><p class="smt-out" aria-live="polite"></p>`;
 skf.before(box);
 const out = box.querySelector('.smt-out'), all = SK.length;
 let pick = null;
 const say = id => { const r = ROWS.find(x => x[0] === id); out.innerHTML = r ? `<b aria-hidden="true">$</b> ls ~/stack/${r[2]} <span>${n(r[1])} skills, listed below</span>` : `<span>${ROWS.length} folders, ${all} skills. Pick a folder to filter the list below.</span>` };
 const mark = (id, k) => box.querySelectorAll('.sn').forEach(g => { const on = g.dataset.n === id; g.classList.toggle('on', on); g.classList.toggle('hl', !id && !!k && g.dataset.k === k); g.setAttribute('aria-pressed', on) });
 const choose = g => {
  const id = g.dataset.n, again = pick === id; pick = again ? null : id; mark(pick); say(pick);
  const chip = skf.querySelector(`[data-k="${again ? 'all' : g.dataset.k}"]`); if (chip) chip.click() };
 box.addEventListener('click', e => { const g = e.target.closest('.sn'); if (g) choose(g) });
 // a chip pressed by hand clears the pick and lights the folders it covers
 skf.addEventListener('click', e => { if (!e.isTrusted) return; const b = e.target.closest('.chip'); if (!b) return; pick = null; const k = b.dataset.k === 'all' ? null : b.dataset.k; mark(null, k); say(null) });
 say(null);
 // the rows print once, the first time the listing comes into view (straight away with reduced motion or power saver)
 if (reduce || lowFx()) box.classList.add('on');
 else { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); box.classList.add('on') }, { threshold: .25 }); io.observe(box) }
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
