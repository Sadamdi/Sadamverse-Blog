// Share buttons hand out the share pages on sadamdi.github.io (built by share/build.mjs), not this site's own
// address: the host here turns away the bots that build link previews, the share pages carry the preview and send
// people on. A project whose own page isn't there yet gets the main share page with #p/<project>, which opens it too.
// If sadamdi.github.io doesn't answer at all, the site's own address is shared, so a link never leads to a 404.
const SHARE = 'https://sadamdi.github.io/';
const ok = {};
const head = (k, url) => { if (k in ok) return; ok[k] = false; fetch(url, { method: 'HEAD', cache: 'no-store' }).then(r => { ok[k] = r.ok }).catch(() => {}) };
// slug: check that project's page too (called when its details open, so the answer is ready by the tap)
export function checkShare(slug) { head('', SHARE); if (slug) head(slug, SHARE + 'p/' + slug + '/') }
// slug: a project's #p/<slug> name, or nothing for the whole site
export const shareLink = slug => !ok[''] ? location.origin + location.pathname + (slug ? '#p/' + slug : '')
  : !slug ? SHARE : ok[slug] ? SHARE + 'p/' + slug + '/' : SHARE + '#p/' + slug;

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
