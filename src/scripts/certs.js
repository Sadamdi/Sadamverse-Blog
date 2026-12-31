// The certificates in the Resume section (src/components/Certs.astro): the fold button, and the large view with arrows, keys and swipe.
import { foldButton } from './phone.js';

const $ = id => document.getElementById(id), box = $('certs'), d = $('cfD');
if (box && d) {
  const all = [...box.querySelectorAll('button[data-id]')]; let at = 0;
  // eight stay in view, six on phones (site.css hides the rest until .open)
  const more = foldButton('cfb', 'cfG', `show all ${all.length} certificates`, 'show fewer', open => box.classList.toggle('open', open)).el;
  box.append(more);
  // closing takes several rows away, which would leave the page below, where the next section already covers this one. A listener
  // runs after the button's own onclick, which may scroll too
  more.addEventListener('click', () => { if (!box.classList.contains('open')) box.scrollIntoView({ block: 'start', behavior: 'instant' }) });

  const show = k => {
    at = (k + all.length) % all.length; const b = all[at], s = b.querySelector('img'), t = b.querySelector('b').textContent, m = [...b.querySelectorAll('.cfr,.cfm')].map(e => e.textContent);
    const i = new Image(s.width, s.height); i.width = s.getAttribute('width'); i.height = s.getAttribute('height'); i.src = s.getAttribute('src'); i.alt = `Certificate: ${t}, ${m[0]}, ${m[1]}, ${m[2]}`;
    $('cfS').replaceChildren(i); $('cfT').textContent = t; $('cfI').textContent = m.join(' · '); $('cfC').textContent = `${at + 1} / ${all.length}`;
  };
  const open = k => { show(k); d.showModal(); d.scrollTop = 0 };
  all.forEach((b, k) => { b.onclick = () => open(k) });
  document.querySelectorAll('#tl [data-cert]').forEach(b => { const k = all.findIndex(x => x.dataset.id === b.dataset.cert); if (k < 0) b.remove(); else b.onclick = () => open(k) });

  $('cfP').onclick = () => show(at - 1); $('cfN').onclick = () => show(at + 1); $('cfX').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close() });
  d.addEventListener('close', () => $('cfS').replaceChildren());
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1) });
  let from = null; const s = $('cfS');
  s.addEventListener('pointerdown', e => { from = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY] });
  s.addEventListener('pointercancel', () => { from = null });
  s.addEventListener('pointerup', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; from = null; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) show(at + (x < 0 ? 1 : -1)) });
}
