// natal+newyear, 28 to 31 December: the ornaments on the tree in Contact go up as fireworks, the gift train carries
// fireworks, and the big tree on the plaza is the stage of the countdown. natal.js draws the tree and the train, and
// newyear.js still counts down on the hero's monitor.
import { now, dayNo } from '../events/calendar.js';
import { say, sfx } from '../sfx.js';
import fireworks from '../fireworks.js';
import { still, sign } from '../season-kit.js';
import { keep, timers } from '../season-city.js';
import { PLAZA_X } from './natal.js';

const next = c => +c.season.date.slice(0, 4) + 1, left = c => Math.max(0, Math.ceil((dayNo(next(c) + '-01-01') * 864e5 - 7 * 36e5 - now()) / 1000)), two = n => String(n).padStart(2, '0');

// ---------- the page: every ornament that was found can go up. They are back on the tree a moment after the last one
function toyPage(c) {
  const box = document.querySelector('#contact .contact'), tree = box && box.querySelector('.sx-tree'); if (!tree) return;
  const F = fireworks(box, { reduce: c.reduce }), b = document.createElement('button'); b.type = 'button'; b.className = 'sy-b'; b.textContent = '🎆 launch an ornament'; tree.after(b); let t = 0;
  b.onclick = () => {
    const all = tree.querySelectorAll('.o.on'), o = tree.querySelector('.o.on:not(.up)'); if (!all.length) return sign(b, 'the tree is still empty · an ornament hides in every section'); if (!o) return;
    const a = box.getBoundingClientRect(), r = o.getBoundingClientRect(), x = r.left - a.left + r.width / 2; o.classList.add('up'); say(sfx.boom, .4); F.launch(Math.min(a.width - 60, Math.max(60, x + (Math.random() - .5) * 120)), 50 + Math.random() * a.height * .3, .55, r.top - a.top);
    const n = tree.querySelectorAll('.o.up').length; if (n < all.length) return; clearTimeout(t);
    if (n === 7) setTimeout(() => F.number(String(next(c)), a.width / 2, a.height * .3, Math.min(a.width * .6, 360)), F.still() ? 950 : 900);
    t = setTimeout(() => tree.querySelectorAll('.o.up').forEach(e => e.classList.remove('up')), 4200);
  };
  return () => { clearTimeout(t); b.remove(); F.remove() };
}

// ---------- the city: a stage with a clock under the big tree, and fireworks instead of gifts
function toyCity(c) {
  const K = c.city, T = timers(K), site = c.el.querySelector('.site'), F = fireworks(site, { reduce: c.reduce }); let own = null, told = 0, face = '';
  const show = () => { if (!own) return; const s = left(c), d = Math.floor(s / 86400), q = d ? `${d}d ${two(Math.floor(s / 3600) % 24)}h` : still(c) ? `${two(Math.floor(s / 3600))}h ${two(Math.floor(s / 60) % 60)}m` : `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; if (q !== face) own.querySelector('b').textContent = face = s ? q : String(next(c)) };
  const off = keep(() => { if (own && own.isConnected || K.life() < 3) return; face = ''; own = K.put('sy-cd', `<i>${next(c)}</i><b></b>`, PLAZA_X + 2, 30); show(); if (!told++) K.log(`🎄 the tree on the plaza counts down to ${next(c)}`) }, 1500); T.every(show, 1000);
  const drop = e => { e.preventDefault(); const r = site.getBoundingClientRect(), { x, y, hit } = e.detail; F.launch(x - r.left, Math.max(26, y - r.top - 60 - Math.random() * 40), hit ? .6 : .3, y - r.top); K.boom(); if (!hit) K.log('🎆 a firework from the gift train · light one above somebody who waves') };
  K.wd.addEventListener('sx-drop', drop); K.wd.classList.add('sy-on');
  return () => { T.stop(); off(); K.wd.removeEventListener('sx-drop', drop); K.wd.classList.remove('sy-on'); if (own) own.remove(); F.remove() };
}

const CSS = `.sy-b{position:relative;z-index:2;min-height:48px;padding:0 14px;border:1px solid #facc15;border-radius:10px;background:#0b0d0d;color:#fde68a;font:700 13px var(--mono);cursor:pointer;touch-action:manipulation}.sy-b:hover{background:#1c1a0c}.sx-y .szk-n{position:absolute;right:24px;bottom:100%;max-width:240px}
.sy-cd{position:absolute;width:100px;height:44px;z-index:4;display:grid;place-content:center;text-align:center;border:2px solid #facc15;border-bottom:8px solid #334155;border-radius:6px 6px 0 0;background:#0b0f14;font-family:var(--mono);line-height:1.15;pointer-events:none}.sy-cd i{font-style:normal;font-size:9px;font-weight:600;color:#e6edf3}.sy-cd b{font-size:16px;color:#facc15;white-space:nowrap}
.sy-on .sx-gt .g{display:none}.sy-on .sx-gt .r{display:inline}
@media (max-width:860px){.sx-y{flex-wrap:wrap;position:relative;margin-bottom:44px}.sy-b{order:-1;margin-right:40%}.sx-y .szk-n{right:0}}`;
if (!document.getElementById('sy-css')) { const s = document.createElement('style'); s.id = 'sy-css'; s.textContent = CSS; document.head.append(s) }

export default { 'natal+newyear': { slots: { toyPage, toyCity } } };
