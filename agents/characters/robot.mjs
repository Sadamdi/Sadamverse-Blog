// A small robot, seen from the front. A starting point for a character of your own: node agents/tools/mascot.mjs new <name>
export default {
  size: [17, 20], // cells; the feet stand on the last row
  // drawn in this order. at: where its top left cell goes. hidden: only there when a pose asks for it
  parts: {
    antenna: { at: [8, 1], rows: ['r', 'd'] },
    armL: { at: [3, 11], rows: ['ee', 'e.', 'e.', 'd.'] },
    armR: { at: [12, 11], rows: ['ee', '.e', '.e', '.d'] },
    armUpR: { at: [12, 7], rows: ['...d', '...e', '..ee', '.ee.', 'ee..'], hidden: true },
    armUpL: { at: [1, 7], rows: ['d...', 'e...', 'ee..', '.ee.', '..ee'], hidden: true },
    legL: { at: [6, 17], rows: ['dd', 'dd', 'kk'] },
    legR: { at: [9, 17], rows: ['dd', 'dd', 'kk'] },
    body: { at: [5, 11], rows: ['eeeeeee', 'ewwwwwe', 'ewwrywe', 'ewwwwwe', 'eeeeeee', '.ddddd.'] },
    head: { at: [3, 3], rows: ['.eeeeeeeee.', 'eeeeeeeeeee', 'ekkkkkkkkke', 'ekkkkkkkkke', 'ekkkkkkkkke', 'eeeeeeeeeee', '.ddddddddd.'] },
    eyes: { at: [5, 5], rows: ['tt...tt', 'tt...tt', '.......'] },
    blink: { at: [5, 5], rows: ['.......', 'tt...tt', '.......'], hidden: true },
    glad: { at: [5, 5], rows: ['.t...t.', 't.t.t.t', '.......'], hidden: true },
    sad: { at: [5, 5], rows: ['.t...t.', 't.....t', '..ttt..'], hidden: true },
    zed: { at: [13, 2], rows: ['bbbb', '..b.', '.b..', 'bbbb'], hidden: true },
  },
  // a frame moves parts by [x, y] cells, hides one with false, or shows a hidden one with true or [x, y]. all: [x, y] moves everything.
  // up: parts that move together. ms: how long each frame stays
  up: ['antenna', 'armL', 'armR', 'armUpL', 'armUpR', 'body', 'head', 'eyes', 'blink', 'glad', 'sad'],
  poses: {
    idle: { ms: 260, frames: [{}, {}, { up: [0, 1] }, { up: [0, 1] }, {}, { eyes: false, blink: true }] },
    walk: { ms: 130, frames: [{ legL: [0, -1], armR: [0, -1] }, { up: [0, -1] }, { legR: [0, -1], armL: [0, -1] }, { up: [0, -1] }] },
    wave: { ms: 170, frames: [{ armR: false, armUpR: true }, { armR: false, armUpR: [0, -1], eyes: false, glad: true }] },
    jump: { ms: 90, frames: [{ up: [0, 1] }, { all: [0, -1], armL: false, armR: false, armUpL: true, armUpR: true, eyes: false, glad: true }, { all: [0, -1], armL: false, armR: false, armUpL: [0, -1], armUpR: [0, -1], eyes: false, glad: true }, { all: [0, -1], eyes: false, glad: true }, {}, { up: [0, 1] }] },
    sad: { ms: 420, frames: [{ eyes: false, sad: [0, 1], head: [0, 1], antenna: [0, 1] }, { up: [0, 1], eyes: false, sad: [0, 2], head: [0, 2], antenna: [0, 2] }] },
    sleep: { ms: 520, frames: [{ up: [0, 1], eyes: false, blink: [0, 1] }, { up: [0, 1], eyes: false, blink: [0, 1], zed: [-1, 0] }, { up: [0, 1], eyes: false, blink: [0, 1], zed: [0, -2] }] },
  },
};
