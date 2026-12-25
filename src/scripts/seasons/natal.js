// Christmas. So far the coloured lights on the cable, the tree on the desk and the sticker, so 28 to 31 December shows
// both themes. The rest of it (the ornament hunt, the plaza tree, the gift train) comes with its own stage.
import { shape, sticker, hang, onDesk } from '../season-kit.js';

const RED = '#e11d48', GOLD = '#facc15', BLUE = '#38bdf8', PINK = '#f472b6';
const TREE = shape((add, box) => {
  box(0, 0, 0, 1, 2, 1, '#78350f');
  const g = ['#15803d', '#16a34a', '#166534'];
  // three skirts, each narrower than the one below
  [[2, 4], [3, 3], [4, 2], [5, 3], [6, 2], [7, 1], [8, 2], [9, 1], [10, 0]].forEach(([y, r]) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.abs(x) + Math.abs(z) <= r + (r > 2 ? 1 : 0)) add(x, y, z, g[(x * 3 + z * 5 + y + 99) % 3]) });
  [[3, 2, 1, RED], [1, 2, 3, GOLD], [-1, 2, 4, BLUE], [2, 5, 2, PINK], [0, 5, 3, RED], [3, 5, 0, GOLD], [1, 8, 1, BLUE], [2, 8, 0, RED], [0, 3, 3, PINK]].forEach(p => add(...p));
  box(0, 11, 0, 1, 2, 1, GOLD); add(1, 11, 0, GOLD); add(-1, 11, 0, GOLD); add(0, 11, 1, GOLD); add(0, 11, -1, GOLD);
});
const C = [RED, GOLD, '#22c55e', BLUE, PINK];
const bulb = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v7" stroke="#2a3734" stroke-width="3"/><rect x="10" y="6" width="8" height="6" fill="#3f4a48"/><path class="sx-b" d="M9 12h10l3 7-3 9-5 6-5-6-3-9z" fill="${C[i % 5]}"/><path d="M11 15h3v7h-3z" fill="#fff" opacity=".55"/></svg>`;

const CSS = `.sx .sx-b{animation:sxGlow 2.4s steps(3) infinite alternate;animation-delay:calc(var(--i)*-.55s)}@keyframes sxGlow{to{opacity:.45}}
.fx-low .sx-b{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.sx .sx-b{animation:none}}`;
if (!document.getElementById('sx-css')) { const s = document.createElement('style'); s.id = 'sx-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(bulb, 'sx'), stickers: sticker(TREE), desk: onDesk(TREE) } };
