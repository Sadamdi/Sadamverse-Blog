// The voxel objects: the floating figure (voxel-fx.js) and the section stickers (tools/build_stickers.mjs) are built from these.
// 5x7 letters, each lit pixel becomes 2x2 cubes
const G = {
 S: ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'],
 A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
 D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
 M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
};
// a point is [x, y, z, colour] in cube units; colour 0 keeps the cube's own teal, the others are a fixed
// palette (OVR in voxel-fx.js): 1 flame, 2 glass, 3 dark steel, 4 steel, 5 gold, 6 paper, 7 wood, 8 screen, 9 teal light, 10 teal dark
const build = fn => { const a = []; const add = (x, y, z, c = 0) => a.push([x, y, z, c]); fn(add, (x0, y0, z0, w, h, d, shell, c) => { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) { if (shell && x > 0 && x < w - 1 && y > 0 && y < h - 1 && z > 0 && z < d - 1) continue; add(x0 + x, y0 + y, z0 + z, c) } });
 const mn = [0, 1, 2].map(k => Math.min(...a.map(p => p[k]))), mx = [0, 1, 2].map(k => Math.max(...a.map(p => p[k])));
 return a.map(p => [p[0] - (mn[0] + mx[0]) / 2, p[1] - (mn[1] + mx[1]) / 2, p[2] - (mn[2] + mx[2]) / 2, p[3]]) };
export const SHAPES = {
 text: () => build(add => { let ox = 0; for (const ch of 'SADAM') { G[ch].forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) add((ox + x) * 2 + i, (6 - y) * 2 + j, 0) })); ox += 6 } }),
 // skills: a server rack, steel case with rows of status lights (teal and gold) on the front
 rack: () => build((add, box) => { box(0, 0, 0, 6, 11, 5, true, 3); for (const y of [1, 3, 5, 7, 9]) { box(1, y, 5, 4, 1, 1, false, 4); add(1, y, 6, y % 4 === 1 ? 5 : 9); add(2, y, 6, 9) } box(0, -1, 0, 1, 1, 1, false, 3); box(5, -1, 0, 1, 1, 1, false, 3); box(0, -1, 4, 1, 1, 1, false, 3); box(5, -1, 4, 1, 1, 1, false, 3) }),
 // stats: a bar chart on a base, the tallest bar in gold
 chart: () => build((add, box) => { box(0, 0, 0, 11, 1, 3, false, 4); [[4, 9], [6, 9], [5, 10], [9, 5]].forEach(([h, c], k) => box(1 + k * 2.5 | 0, 1, 1, 2, h, 1, false, c)) }),
 // work: a desk with a monitor showing lines of code, a keyboard and a mug
 desk: () => build((add, box) => { box(0, 5, 0, 12, 1, 6, false, 7); for (const [x, z] of [[0, 0], [11, 0], [0, 5], [11, 5]]) box(x, 0, z, 1, 5, 1, false, 3); box(5, 6, 1, 2, 2, 1, false, 3); box(2, 8, 1, 8, 5, 1, false, 3); box(3, 9, 2, 6, 3, 1, false, 8); [[3, 11, 4], [4, 10, 3], [3, 9, 5]].forEach(([x, y, n]) => box(x, y, 3, n, 1, 1, false, 9)); box(3, 6, 4, 5, 1, 2, false, 4); add(10, 6, 4, 6); add(10, 7, 4, 6) }),
 // projects: two floppy disks, the front one with its metal shutter and paper label
 floppy: () => build((add, box) => { box(2, 2, 0, 8, 8, 1, false, 3); box(0, 0, 2, 8, 8, 1, false, 10); box(2, 5, 3, 4, 3, 1, false, 4); box(3, 6, 4, 1, 1, 1, false, 3); box(1, 0, 3, 6, 4, 1, false, 6); box(2, 2, 4, 4, 1, 1, false, 3) }),
 // resume: a dot-matrix printer feeding a page with printed lines
 printer: () => build((add, box) => { box(0, 0, 0, 10, 4, 6, true, 4); box(1, 4, 1, 8, 1, 4, false, 3); for (let y = 4; y < 11; y++) for (let x = 2; x < 8; x++) add(x, y, 2, 6); [[3, 9, 4], [3, 7, 3], [3, 5, 4]].forEach(([x, y, n]) => box(x, y, 3, n, 1, 1, false, 3)); add(8, 2, 6, 9); add(7, 2, 6, 5) }),
 // contact: a mailbox on a post with its gold flag up, and a letter on the way in
 mail: () => build((add, box) => { box(3, 0, 2, 1, 6, 1, false, 7); box(0, 6, 0, 7, 4, 5, true, 10); box(1, 10, 0, 5, 1, 5, false, 9); box(1, 7, 5, 5, 2, 1, false, 3); box(7, 7, 2, 1, 3, 1, false, 5); box(8, 9, 2, 2, 1, 1, false, 5); box(-5, 11, 2, 4, 3, 1, false, 6); add(-3, 12, 3, 5) }),
 // contact and playground: a rocket that takes off toward the city in the footer
 rocket: () => build((add, box) => { for (let y = 0; y < 10; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const r = x * x + z * z; if (r <= 5 && r >= 2) add(x, y, z, y === 6 && z === 2 && x === 0 ? 2 : 0) } for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) add(x, 10, z); add(0, 11, 0); add(1, 11, 0); add(-1, 11, 0); add(0, 11, 1); add(0, 11, -1); add(0, 12, 0); for (const [x, z] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) box(x, 0, z, 1, 3, 1); for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) add(x, -1, z, 1); add(0, -2, 0, 1); add(1, -2, 0, 1); add(0, -2, 1, 1); add(0, -3, 0, 1) }),
 // stats: a mug of coffee with a teal band and steam (sticker only)
 mug: () => build((add, box) => { for (let y = 0; y < 8; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const r = x * x + z * z; if (r <= 11 && (r >= 6 || y === 0)) add(x, y, z, y === 3 || y === 4 ? 9 : 6); else if (r < 6 && y === 6) add(x, y, z, 7) } for (const [x, y] of [[4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [5, 2], [4, 2]]) add(x, y, 0, 6); add(-1, 9, 0, 9); add(-1, 10, 0, 9); add(0, 11, 0, 9); add(1, 9, 1, 9); add(1, 10, 1, 9) }),
 // playground loading screen: a cube that the room is built from
 cube: () => build((add, box) => box(0, 0, 0, 7, 7, 7, true)),
};
