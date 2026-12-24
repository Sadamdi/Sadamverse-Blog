// Phone layout helpers (max-width 860px): what steps aside while you read down, and the two long lists that start folded.
// Everything stays in the page; the classes set here only do something inside the phone media query in site.css and player.css.
export const PHONE = matchMedia('(max-width:860px)');

// html.scr-dn while the visitor scrolls down: the music pill shrinks to its cover and the ☰ button slips to the edge.
// Scrolling up a little, or being at the top of the page, brings both back.
export function readingDown() {
  const c = document.documentElement.classList; let ly = scrollY, run = 0;
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), d = y - ly; ly = y; if (!d) return;
    run = d > 0 === run > 0 ? run + d : d; // distance travelled in one direction, so a trembling finger changes nothing
    if (y < 80) c.remove('scr-dn'); else if (run > 24) c.add('scr-dn'); else if (run < -12) c.remove('scr-dn');
  }, { passive: true });
}

// a button that opens and closes the rest of a list; set(open) lets other code open it
export function foldButton(cls, controls, more, less, on) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn s fold-b ' + cls;
  if (controls) b.setAttribute('aria-controls', controls);
  const set = open => { b.setAttribute('aria-expanded', open); b.textContent = open ? less : more; on(open) };
  b.onclick = () => {
    set(b.getAttribute('aria-expanded') !== 'true');
    // closing a long list pulls the page up from under the button: bring it back into view
    const r = b.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) b.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  set(false);
  return { el: b, set };
}

// Resume: the Experience group shows its three newest entries (they are on top) and a button for the earlier ones. The
// button lives inside the third entry, so layTL() on wide screens never sees an extra child in the timeline.
export function foldExperience(tl, keep = 3) {
  const g = [...tl.querySelectorAll('.tl-g')].find(e => /experience/i.test(e.textContent)); if (!g) return;
  const it = []; for (let e = g.nextElementSibling; e && !e.classList.contains('tl-g'); e = e.nextElementSibling) if (e.classList.contains('ti')) it.push(e);
  const old = it.slice(keep); if (!old.length) return;
  old.forEach(e => e.classList.add('fold-i'));
  it[keep - 1].appendChild(foldButton('tl-more', 'tl', `show ${old.length} earlier`, `hide ${old.length} earlier`, open => old.forEach(e => e.classList.toggle('open', open))).el);
}
