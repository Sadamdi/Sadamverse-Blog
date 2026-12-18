// Share buttons hand out the share pages on GitHub Pages (share/, .github/workflows/pages.yml), not this site's own
// address: the host here turns away the bots that build link previews, the share pages carry the preview and send
// people on. Until those pages answer, the site's own address is shared instead, so a link never leads to a 404.
const SHARE = 'https://sadamdi.github.io/Sadamverse-Blog/';
let up = null;
export function checkShare() {
  if (up !== null) return; up = false;
  fetch(SHARE, { method: 'HEAD', cache: 'no-store' }).then(r => { up = r.ok }).catch(() => {});
}
// slug: a project's #p/<slug> name, or nothing for the whole site
export const shareLink = slug => up ? SHARE + (slug ? 'p/' + slug + '/' : '') : location.origin + location.pathname + (slug ? '#p/' + slug : '');

let live;
const say = t => { if (!live) { live = document.createElement('div'); live.className = 'vh'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live) } live.textContent = ''; setTimeout(() => live.textContent = t, 30) };
function flash(btn, t) {
  if (!btn) return say(t);
  clearTimeout(btn._sh); if (btn._lb == null) btn._lb = btn.innerHTML;
  btn.textContent = t; btn.classList.add('shared'); say(t);
  btn._sh = setTimeout(() => { btn.innerHTML = btn._lb; btn._lb = null; btn.classList.remove('shared') }, 1800);
}
function copy(text) {
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise((ok, no) => {
    const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(t); t.select(); let r = false; try { r = document.execCommand('copy') } catch (e) {} t.remove(); r ? ok() : no();
  });
}
// phones and tablets open the system share sheet; elsewhere the link is copied
export function share(btn, { title, text, slug } = {}) {
  const url = shareLink(slug);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    navigator.share({ title, text, url }).catch(e => { if (e && e.name !== 'AbortError') copy(url).then(() => flash(btn, 'Link copied ✓'), () => {}) });
    return;
  }
  copy(url).then(() => flash(btn, 'Link copied ✓'), () => { flash(btn, 'Copy failed'); prompt('Copy this link', url) });
}
