// The pairs of August and October that have something of their own. The symbols stand side by side, never one inside the other.
//   merdeka+perseid  the meteors of these three nights leave a red and white tail; one wish for each
//   hantu+diwali     Diwali has its own part: Contact and one block of the city stay bright, and the ghosts keep out of both
//                    (hantu.js looks for .sw-lit in the city, and leaves Contact out of the dark)
import { still, coins } from '../season-kit.js';
import { keep, timers, hudBtn, onTap, roofs } from '../season-city.js';

const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); return e };

// ---------- merdeka + perseid. A bright one stays long enough to tap it, or the button
const WISH = ['no bug on a friday', 'a build that passes on the first try', 'rain for the rice fields', 'more shade at the bus stop', 'a safe trip for the crew'];
function meteors(c) {
  const K = c.city, T = timers(K), NEED = 5, all = new Set(); let n = 0, told = 0;
  const sky = el('div', 'sw-sky'); K.wd.append(sky);
  const fly = () => {
    if (K.paused() || all.size > 2) return; const e = el('i', 'sw-m szc-t'), W = K.wd.clientWidth, x = (.15 + Math.random() * .6) * W; e.style.left = x + 'px'; e.style.bottom = 210 + Math.random() * 120 + 'px'; sky.append(e); all.add(e); if (!told++) K.log('🌠 perseid night · every meteor has a red and white tail, tap one and make a wish');
    const end = () => { all.delete(e); e.remove() }; if (still(c)) return T.later(end, 9000);
    e.animate([{ transform: 'translate(0,0) rotate(24deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: 'translate(210px,94px) rotate(24deg)', opacity: 0 }], { duration: 2600, easing: 'linear' }).onfinish = end;
  };
  function wish(t) {
    t = t && t.nodeType ? t : [...all].find(e => !e._w); if (!t || t._w) return K.log('🌠 nothing in the sky this second · keep looking up'); t._w = 1; t.classList.add('ok'); K.snd('chime'); const w = WISH[n++ % NEED];
    if (n % NEED) return K.log(`🌠 a wish: ${w} · ${n % NEED} of ${NEED}`); coins(10, c); K.snd('cheer'); K.log(`🌠 a wish: ${w} · that makes five${c.preview ? '' : ', and 10 coins fall out of the sky'}`, '#facc15');
  }
  const b = hudBtn(c, 'sw-wb', '🌠', 'Make a wish on a meteor', () => wish()), tap = onTap(c, '.sw-m', wish); T.later(fly, 1200); T.every(fly, still(c) ? 6000 : 3400);
  return () => { T.stop(); tap(); b.remove(); sky.remove() };
}

// ---------- hantu + diwali
const contact = c => { const s = document.getElementById('contact'); if (!s) return; s.classList.add('sw-c'); return () => s.classList.remove('sw-c') };
// the first three houses of the street keep their lights, whatever the ghosts do further on
function block(c) {
  const K = c.city, FL = el('b', 'sw-row', '<i></i><i></i><i></i><i></i>'); let lit = [], told = 0;
  const off = keep(() => {
    const l = roofs(K).slice(0, 3); if (!l.length) return; if (!told++) K.log('🪔 one block keeps its lamps lit tonight · the ghosts stay on their side of the street', '#fbbf24');
    lit.filter(b => !l.includes(b)).forEach(b => { b.classList.remove('sw-lit'); b.querySelectorAll('.sw-row').forEach(e => e.remove()) }); lit = l; l.forEach(b => { b.classList.add('sw-lit'); if (!b.querySelector('.sw-row')) b.append(FL.cloneNode(true)) });
    const a = K.X(l[0]._x), z = K.X(l[l.length - 1]._x) + l[l.length - 1]._w; K.wd._lit = z + 16; K.wd.classList.add('sw-on'); K.wd.style.setProperty('--sl', a - 6 + 'px'); K.wd.style.setProperty('--sr', z + 6 + 'px');
  }, 1200);
  return () => { off(); K.wd._lit = 0; K.wd.classList.remove('sw-on'); lit.forEach(b => { b.classList.remove('sw-lit'); b.querySelectorAll('.sw-row').forEach(e => e.remove()) }) };
}

const CSS = `.sw-sky{position:absolute;inset:0;z-index:4;overflow:hidden;pointer-events:none}.sw-m{position:absolute;width:74px;height:5px;border-radius:3px;background:linear-gradient(90deg,#0000,#dc2626 22% 50%,#f8fafc 50% 88%,#fef9c3 88%);filter:drop-shadow(0 0 5px #fef9c3);transform:rotate(24deg)}.sw-m::before{inset:-22px -16px!important}.sw-m.ok{filter:drop-shadow(0 0 12px #facc15) brightness(1.4)}
.contact.sw-c,#contact.sw-c{background-image:radial-gradient(ellipse 80% 60% at 50% 100%,#f59e0b2e,#0000)}
.sw-row{position:absolute;left:4px;right:4px;bottom:0;height:12px;display:flex;justify-content:space-between;z-index:5;pointer-events:none}.sw-row i{position:relative;width:12px;height:5px;margin-top:7px;border-radius:0 0 6px 6px;background:#b45309}.sw-row i::before{content:"";position:absolute;left:4px;top:-7px;width:4px;height:7px;border-radius:50% 50% 40% 40%;background:#fde047;box-shadow:0 0 8px 2px #f59e0b}
.sw-lit .sg-g,.sw-lit .sg-po{display:none}.wd.sw-on .sg-fog{-webkit-mask-image:linear-gradient(90deg,#000 calc(var(--sl) - 24px),#0000 var(--sl) var(--sr),#000 calc(var(--sr) + 24px));mask-image:linear-gradient(90deg,#000 calc(var(--sl) - 24px),#0000 var(--sl) var(--sr),#000 calc(var(--sr) + 24px))}`;
if (!document.getElementById('sw-css')) { const s = document.createElement('style'); s.id = 'sw-css'; s.textContent = CSS; document.head.append(s) }

export default {
  'merdeka+perseid': { slots: { toyCity: meteors } },
  'hantu+diwali': { slots: { toyPage: contact, toyCity: block } },
};
