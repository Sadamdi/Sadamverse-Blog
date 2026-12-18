// Drawings for the Moon and Mars worlds, as inline SVG strings (no image files). Sizes are in world units:
// a world is 380 units tall, like the city street, and the ground's top edge sits at y = GY from the bottom.
export const GY = 70;

// the astronaut: legs and arms are their own groups so CSS can swing them while walking
export const ASTRO = `<svg viewBox="0 0 18 30" width="18" height="30" aria-hidden="true">
<rect x="2" y="9" width="5" height="10" rx="1.5" fill="#cbd5e1" stroke="#64748b" stroke-width=".6"/>
<g class="wl-lg1"><rect x="6" y="19" width="3.2" height="9" rx="1.2" fill="#f8fafc" stroke="#94a3b8" stroke-width=".5"/><rect x="5.6" y="27" width="4" height="2.4" rx="1" fill="#475569"/></g>
<g class="wl-lg2"><rect x="9.6" y="19" width="3.2" height="9" rx="1.2" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".5"/><rect x="9.4" y="27" width="4" height="2.4" rx="1" fill="#475569"/></g>
<rect x="5.5" y="9" width="8" height="11.5" rx="2.4" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/>
<rect x="7.4" y="12" width="4.2" height="2.6" rx=".6" fill="#2dd4bf"/><circle cx="8.3" cy="17" r=".7" fill="#ef4444"/><circle cx="10.6" cy="17" r=".7" fill="#38bdf8"/>
<g class="wl-arm"><rect x="12.4" y="10" width="2.8" height="8" rx="1.3" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".5"/></g>
<circle cx="10" cy="5.6" r="5" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/>
<path d="M6.6 5.2a3.6 3.2 0 0 1 7 0v1.2a3.6 2.6 0 0 1-7 0z" fill="url(#wlVis)"/>
<defs><linearGradient id="wlVis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#d97706"/><stop offset="1" stop-color="#78350f"/></linearGradient></defs>
</svg>`;

// a two-stage lander: gold foil descent stage on four legs, white ascent stage with a window and a dish
export const LANDER = (dust = '#9ca3af') => `<svg viewBox="0 0 60 64" width="60" height="64" aria-hidden="true">
<path d="M10 40 2 62M50 40l8 22M20 42l-4 20M40 42l4 20" stroke="#94a3b8" stroke-width="1.6"/>
<rect x="0" y="61" width="7" height="2.4" rx="1" fill="${dust}"/><rect x="53" y="61" width="7" height="2.4" rx="1" fill="${dust}"/>
<path d="M12 30h36l4 6v8l-4 4H12l-4-4v-8z" fill="#d4a017" stroke="#92400e" stroke-width=".8"/>
<path d="M12 36h36M14 42h32" stroke="#fbbf24" stroke-width=".7" opacity=".8"/>
<rect x="26" y="48" width="8" height="5" fill="#334155"/>
<path d="M17 30V18l6-6h14l6 6v12z" fill="#e5e7eb" stroke="#64748b" stroke-width=".8"/>
<path d="M24 16h12v7H24z" fill="#0f172a"/><path d="M25 17h4v3h-4z" fill="#38bdf8" opacity=".6"/>
<path d="M41 12l8-6" stroke="#94a3b8" stroke-width="1"/><ellipse cx="50" cy="5" rx="4" ry="2.2" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".6" transform="rotate(-30 50 5)"/>
<circle cx="20" cy="22" r="1" fill="#ef4444" class="wl-led"/></svg>`;

// the habitat dome of luna-1, ribbed, with a door and a green light
export const DOME = `<svg viewBox="0 0 90 48" width="90" height="48" aria-hidden="true">
<path d="M4 46a41 40 0 0 1 82 0z" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
<path d="M45 6v40M24 12q-8 16-6 34M66 12q8 16 6 34M8 34h74M14 22h62" stroke="#94a3b8" stroke-width=".8" fill="none"/>
<path d="M38 46V33a7 7 0 0 1 14 0v13z" fill="#334155" stroke="#64748b"/><circle cx="45" cy="28" r="1.4" fill="#22c55e" class="wl-led"/>
<rect x="0" y="44" width="90" height="4" rx="1" fill="#6b7280"/></svg>`;

// a solar panel on a post, tilted toward the sun
export const PANEL = `<svg viewBox="0 0 34 40" width="34" height="40" aria-hidden="true">
<path d="M17 18v22" stroke="#94a3b8" stroke-width="2"/><rect x="10" y="37" width="14" height="3" fill="#6b7280"/>
<g transform="rotate(-14 17 10)"><rect x="1" y="4" width="32" height="14" fill="#1e3a8a" stroke="#93c5fd" stroke-width=".8"/>
<path d="M9 4v14M17 4v14M25 4v14M1 11h32" stroke="#60a5fa" stroke-width=".5"/></g></svg>`;

export const FLAG = `<svg viewBox="0 0 22 40" width="22" height="40" aria-hidden="true">
<path d="M2 2v38" stroke="#cbd5e1" stroke-width="1.4"/><path d="M2 3h18v11H2z" fill="#0f766e"/><path d="M13.5 5.6h-3.6a1.6 1.6 0 0 0 0 3.2h2.2a1.6 1.6 0 0 1 0 3.2H8.4" stroke="#ccfbf1" stroke-width="1.3" fill="none"/></svg>`;

// mars-1: a white cylinder habitat with a rust stripe, and a dish antenna
export const HAB = `<svg viewBox="0 0 96 46" width="96" height="46" aria-hidden="true">
<rect x="6" y="10" width="84" height="32" rx="16" fill="#f1f5f9" stroke="#78716c"/>
<path d="M6 30h84" stroke="#c2410c" stroke-width="3"/><circle cx="30" cy="22" r="4" fill="#0f172a" stroke="#94a3b8"/><circle cx="66" cy="22" r="4" fill="#0f172a" stroke="#94a3b8"/>
<rect x="44" y="20" width="9" height="22" rx="2" fill="#334155"/><circle cx="48.5" cy="16" r="1.3" fill="#22c55e" class="wl-led"/>
<rect x="0" y="42" width="96" height="4" rx="1" fill="#7c4a2d"/></svg>`;
export const DISH = `<svg viewBox="0 0 36 50" width="36" height="50" aria-hidden="true">
<path d="M18 22v28M12 50h12" stroke="#a8a29e" stroke-width="2"/><path d="M3 10a16 16 0 0 0 30 6z" fill="#e7e5e4" stroke="#78716c"/>
<path d="M18 13l6-9" stroke="#78716c"/><circle cx="24" cy="4" r="1.4" fill="#ef4444" class="wl-led"/></svg>`;

// ground and hills: one wide strip per layer, drawn across W units so the camera can pan over it
const ridge = (w, h, base, amp, seed, fill) => {
  let d = `M0 ${h}`, x = 0, i = 0;
  while (x <= w) { const y = base - amp * (.5 + .5 * Math.sin(x / 90 + seed) * Math.cos(x / 230 + seed * 2)) - (i % 3 ? 0 : amp * .2); d += ` L${x} ${y.toFixed(1)}`; x += 40; i++ }
  return `<path d="${d} L${w} ${h}Z" fill="${fill}"/>`;
};
const craters = (w, n, y0, y1, fill, rim, seed) => {
  let s = ''; for (let i = 0; i < n; i++) { const x = (i * 397 + seed * 131) % w, y = y0 + ((i * 53 + seed) % (y1 - y0)), r = 8 + (i * 29 % 26);
    s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * .32).toFixed(1)}" fill="${fill}"/><path d="M${x - r} ${y}a${r} ${(r * .32).toFixed(1)} 0 0 0 ${2 * r} 0" stroke="${rim}" stroke-width="1" fill="none"/>` }
  return s;
};
const rocks = (w, n, y0, fill, seed) => { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 271 + seed * 97) % w, r = 3 + (i * 7 % 9); s += `<path d="M${x - r} ${y0 + 4}q${r * .4} -${r * 1.2} ${r} -${r}q${r * .8} 0 ${r} ${r}z" fill="${fill}"/>` } return s };

export function layers(w, W) {
  if (w === 'moon') return {
    l3: `<svg viewBox="0 0 ${W * .72} 150" width="${W * .72}" height="150" preserveAspectRatio="none">${ridge(W * .72, 150, 120, 60, 1, '#3f444c')}</svg>`,
    l2: `<svg viewBox="0 0 ${W * .86} 120" width="${W * .86}" height="120" preserveAspectRatio="none">${ridge(W * .86, 120, 92, 34, 4, '#5a6069')}${craters(W * .86, 10, 98, 112, '#4b5059', '#6b7280', 2)}</svg>`,
    l1: `<svg viewBox="0 0 ${W} ${GY + 20}" width="${W}" height="${GY + 20}" preserveAspectRatio="none"><defs><linearGradient id="wlMg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a1a6ae"/><stop offset="1" stop-color="#6b7078"/></linearGradient></defs>
<path d="M0 22 ${Array.from({ length: Math.ceil(W / 120) + 1 }, (_, i) => `L${i * 120} ${20 + (i * 7 % 5)}`).join(' ')} V${GY + 20} H0Z" fill="url(#wlMg)"/>${craters(W, Math.round(W / 140), 34, 80, '#80858d', '#b8bcc3', 5)}${rocks(W, Math.round(W / 110), 22, '#8a8f97', 3)}</svg>`,
  };
  return {
    l3: `<svg viewBox="0 0 ${W * .72} 150" width="${W * .72}" height="150" preserveAspectRatio="none">${ridge(W * .72, 150, 118, 40, 2, '#a86a46')}<path d="M${W * .32} 150 L${W * .32 + 70} 70 Q${W * .32 + 120} 52 ${W * .32 + 170} 70 L${W * .32 + 260} 150Z" fill="#9c5c3a" opacity=".85"/></svg>`,
    l2: `<svg viewBox="0 0 ${W * .86} 120" width="${W * .86}" height="120" preserveAspectRatio="none">${ridge(W * .86, 120, 94, 30, 5, '#b8693f')}${rocks(W * .86, 14, 96, '#94502e', 4)}</svg>`,
    l1: `<svg viewBox="0 0 ${W} ${GY + 20}" width="${W}" height="${GY + 20}" preserveAspectRatio="none"><defs><linearGradient id="wlRg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0804c"/><stop offset="1" stop-color="#8f4a28"/></linearGradient></defs>
<path d="M0 22 ${Array.from({ length: Math.ceil(W / 120) + 1 }, (_, i) => `L${i * 120} ${20 + (i * 5 % 6)}`).join(' ')} V${GY + 20} H0Z" fill="url(#wlRg)"/>${rocks(W, Math.round(W / 70), 22, '#7c3f22', 7)}${craters(W, Math.round(W / 260), 40, 78, '#b0643a', '#e0955f', 3)}</svg>`,
  };
}

// ---------- things to find and build on a walk (PR: walkable worlds)
// a rock sample: grey with a faint glow, so it reads as "pick me up" against the ground
export const ROCK = (c = '#9ca3af', d = '#6b7280') => `<svg viewBox="0 0 16 10" width="16" height="10" aria-hidden="true">
<path d="M1 10 3 4 7 1l5 1 3 4 1 4z" fill="${c}" stroke="${d}" stroke-width=".7"/><path d="M5 4l2 2 3-2" stroke="${d}" stroke-width=".6" fill="none"/>
<circle cx="11" cy="4" r=".8" fill="#fff" opacity=".8"/></svg>`;

// the rover: six wheels, a flat bed, a seat with a high-gain antenna; the driver's helmet shows when someone rides it
export const ROVER = (body = '#e5e7eb', dust = '#9ca3af') => `<svg viewBox="0 0 64 34" width="64" height="34" aria-hidden="true">
<path d="M6 20h52l2-6H8z" fill="${body}" stroke="#64748b" stroke-width=".8"/><rect x="4" y="19" width="56" height="4" rx="1" fill="#475569"/>
<path d="M44 14V6l4-2" stroke="#94a3b8" stroke-width="1.2" fill="none"/><ellipse cx="49" cy="3.4" rx="4" ry="1.6" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".6"/>
<path d="M22 14v-4h8v4" fill="#334155" stroke="#64748b" stroke-width=".6"/><rect x="11" y="15" width="9" height="4" rx=".6" fill="#1e3a8a" stroke="#93c5fd" stroke-width=".5"/>
<g class="wl-rdr"><circle cx="26" cy="7" r="4" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/><path d="M23.4 6.6a2.8 2.4 0 0 1 5.4 0v.8a2.8 2 0 0 1-5.4 0z" fill="#d97706"/></g>
${[10, 22, 42, 54].map(x => `<g class="wl-whl"><circle cx="${x}" cy="28" r="5.4" fill="#1f2937" stroke="${dust}" stroke-width="1.4"/><path d="M${x - 4} 28h8M${x} 24v8" stroke="#6b7280" stroke-width=".8"/></g>`).join('')}</svg>`;

// the ice mine: a drill tower over a crater, with a tank and a pipe toward the base
export const MINE = `<svg viewBox="0 0 70 70" width="70" height="70" aria-hidden="true">
<path d="M22 66 32 8h6l10 58" fill="none" stroke="#94a3b8" stroke-width="1.6"/><path d="M26 46h18M28 30h14M30 18h10M24 58h22" stroke="#94a3b8" stroke-width="1"/>
<rect x="31" y="4" width="8" height="6" fill="#f59e0b" stroke="#92400e" stroke-width=".6"/><circle cx="35" cy="3" r="1.2" fill="#ef4444" class="wl-led"/>
<path d="M35 10v54" stroke="#cbd5e1" stroke-width="1.4" class="wl-drl"/>
<rect x="50" y="44" width="18" height="22" rx="8" fill="#e0f2fe" stroke="#0ea5e9" stroke-width=".8"/><path d="M53 52h12" stroke="#38bdf8" stroke-width="2"/>
<path d="M0 64h50" stroke="#64748b" stroke-width="2"/><rect x="0" y="66" width="70" height="4" rx="1" fill="#6b7280"/></svg>`;

// a crater with ice at the bottom, where the mine goes
export const ICE = `<svg viewBox="0 0 90 18" width="90" height="18" aria-hidden="true">
<ellipse cx="45" cy="12" rx="44" ry="6" fill="#4b5059"/><ellipse cx="45" cy="13" rx="30" ry="3.6" fill="#bae6fd" opacity=".85"/>
<path d="M30 12l3-2 2 2M52 13l2-3 3 3" stroke="#f0f9ff" stroke-width=".8" fill="none"/><path d="M1 12a44 6 0 0 0 88 0" stroke="#71717a" fill="none"/></svg>`;

// the sample depot: a small shed with shelves of boxed rocks
export const DEPOT = `<svg viewBox="0 0 54 34" width="54" height="34" aria-hidden="true">
<path d="M3 32V12L27 3l24 9v20z" fill="#e2e8f0" stroke="#64748b" stroke-width=".8"/><rect x="9" y="16" width="16" height="16" fill="#334155"/>
<path d="M11 22h12M11 27h12" stroke="#94a3b8" stroke-width=".8"/><rect x="12" y="19" width="4" height="3" fill="#9ca3af"/><rect x="18" y="24" width="4" height="3" fill="#a8a29e"/>
<rect x="30" y="17" width="15" height="8" rx="1" fill="#0f766e"/><path d="M33 21h9" stroke="#ccfbf1" stroke-width="1"/><rect x="0" y="31" width="54" height="3" rx="1" fill="#6b7280"/></svg>`;

// the lookout on the east rim: a post with a camera on top
export const LOOK = `<svg viewBox="0 0 20 40" width="20" height="40" aria-hidden="true">
<path d="M10 14v26M4 40h12" stroke="#94a3b8" stroke-width="1.6"/><rect x="3" y="6" width="14" height="9" rx="2" fill="#334155" stroke="#94a3b8" stroke-width=".8"/>
<circle cx="10" cy="10.5" r="3" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/><rect x="5" y="3" width="4" height="3" rx="1" fill="#475569"/></svg>`;

// ---------- Mars: an outcrop to drill, the greenhouse, the oxygen machine
export const CORE = `<svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true">
<path d="M1 20 4 9l7-6 9 1 7 5 6 11z" fill="#9a4a26" stroke="#5a250f" stroke-width=".8"/><path d="M8 11l6-3 5 4 6-2M6 16h20" stroke="#c2703f" stroke-width=".8" fill="none"/>
<circle cx="21" cy="7" r="1" fill="#fde68a" opacity=".8"/></svg>`;
export const GREEN = (grown = false) => `<svg viewBox="0 0 70 40" width="70" height="40" aria-hidden="true">
<path d="M3 38a32 30 0 0 1 64 0z" fill="#bae6fd55" stroke="#e0f2fe" stroke-width="1"/><path d="M35 8v30M17 14q-6 10-5 24M53 14q6 10 5 24M5 28h60" stroke="#e0f2fe99" stroke-width=".7" fill="none"/>
${grown ? '<g fill="#22c55e"><path d="M14 38q2-10 4 0M22 38q2-14 4 0M30 38q2-11 4 0M38 38q2-15 4 0M46 38q2-10 4 0M54 38q2-12 4 0"/><circle cx="24" cy="26" r="1.6" fill="#ef4444"/><circle cx="40" cy="24" r="1.6" fill="#ef4444"/></g>' : '<path d="M14 37h42" stroke="#78350f" stroke-width="2"/>'}
<rect x="0" y="37" width="70" height="3" rx="1" fill="#7c4a2d"/></svg>`;
export const OXY = `<svg viewBox="0 0 48 34" width="48" height="34" aria-hidden="true">
<rect x="4" y="8" width="26" height="24" rx="2" fill="#e7e5e4" stroke="#78716c" stroke-width=".8"/><rect x="8" y="12" width="18" height="6" fill="#0f172a"/><path d="M9 15h4" stroke="#22c55e" stroke-width="2" class="wl-led"/>
<circle cx="38" cy="22" r="8" fill="#e0f2fe" stroke="#0ea5e9" stroke-width=".8"/><path d="M34 22h8M38 18v8" stroke="#38bdf8" stroke-width="1"/>
<path d="M30 20h2M17 8V3h-6" stroke="#a8a29e" stroke-width="1.4" fill="none"/><rect x="0" y="31" width="48" height="3" rx="1" fill="#7c4a2d"/></svg>`;

// ---------- events: a cargo crate (Moon), a dust devil (Mars)
export const CRATE = `<svg viewBox="0 0 30 40" width="30" height="40" aria-hidden="true">
<path class="wl-jet" d="M9 30l2 9 2-9M17 30l2 9 2-9" fill="#fbbf24"/><rect x="3" y="12" width="24" height="18" rx="2" fill="#e2e8f0" stroke="#64748b"/>
<path d="M3 18h24M15 12v18" stroke="#64748b" stroke-width=".8"/><rect x="10" y="20" width="10" height="5" fill="#0d9488"/><path d="M15 12V5M11 5h8" stroke="#94a3b8"/></svg>`;
export const DEVIL = `<svg viewBox="0 0 40 120" width="40" height="120" aria-hidden="true">
<path d="M2 4q18 6 36 0Q30 40 26 70q-3 30-4 50h-4q-1-20-4-50Q10 40 2 4z" fill="#c2410c" opacity=".35"/>
<path d="M6 14q14 5 28 0M10 34q10 4 20 0M13 56q7 3 14 0M15 80q5 2 10 0" stroke="#fdba74" stroke-width="1.5" fill="none" opacity=".6"/></svg>`;
// the mouth of a lava tube, with ice glinting inside
export const TUBE = `<svg viewBox="0 0 46 26" width="46" height="26" aria-hidden="true">
<path d="M0 26q4-20 23-24t23 24z" fill="#8a3f1f"/><path d="M9 26q3-13 14-14t14 14z" fill="#1c0a03"/><path d="M16 24l3-4 3 3 4-5 3 6z" fill="#bae6fd" opacity=".85"/></svg>`;

// lunar night kit at luna-1: a floodlight mast (the lamp head glows once it is switched on) and the base power box
export const FLOOD = `<svg viewBox="0 0 14 52" width="14" height="52" aria-hidden="true">
<path d="M7 52V8M3 52h8M4 40l3-6 3 6" stroke="#94a3b8" stroke-width="1.4" fill="none"/>
<rect x="1" y="2" width="12" height="7" rx="1.5" fill="#475569"/><rect class="wl-lamp" x="2.4" y="3.4" width="9.2" height="4.2" rx="1" fill="#1e293b"/>
</svg><i class="wl-cone"></i>`;
export const PBOX = `<svg viewBox="0 0 14 18" width="14" height="18" aria-hidden="true">
<rect x="1" y="1" width="12" height="16" rx="1.5" fill="#64748b" stroke="#334155"/><rect x="3" y="4" width="8" height="3" rx=".6" fill="#0f172a"/>
<circle class="wl-led" cx="5" cy="12" r="1.4" fill="#22c55e"/><path d="M8 10.5h3v3H8z" fill="#cbd5e1"/>
</svg>`;
