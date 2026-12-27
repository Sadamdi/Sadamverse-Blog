// A cat, seen from the side. 1 is its fur and 2 its stripes: --c1 and --c2 give it another coat.
export default {
  size: [20, 15], colours: { 1: '#f97316', 2: '#c2410c' },
  parts: {
    tail: { at: [0, 3], rows: ['.1...', '11...', '1....', '1....', '11...', '.111.'] },
    tail2: { at: [0, 3], rows: ['...1.', '..11.', '..1..', '.11..', '.1...', '.111.'], hidden: true },
    far1: { at: [5, 12], rows: ['22', '22', '22'] },
    far2: { at: [12, 12], rows: ['22', '22', '22'] },
    near1: { at: [4, 12], rows: ['11', '11', 'ww'] },
    near2: { at: [11, 12], rows: ['11', '11', 'ww'] },
    body: { at: [3, 7], rows: ['.111111111.', '12121211111', '12121211111', '11111111111', '.wwwwwwwww.'] },
    lying: { at: [2, 10], rows: ['..11111111.', '.1212121111', '11212121111', '11111111111', '.wwwwwwwww.'], hidden: true },
    head: { at: [11, 1], rows: ['1......1', '1p1..1p1', '11111111', '11111111', '11111111', '11wppw11', '.wwwwww.'] },
    eyes: { at: [12, 4], rows: ['k....k', 'k....k'] },
    shut: { at: [12, 5], rows: ['kk..kk'], hidden: true },
    glad: { at: [12, 4], rows: ['.k..k.', 'k.kk.k'], hidden: true },
    zed: { at: [16, 0], rows: ['bbbb', '..b.', '.b..', 'bbbb'], hidden: true },
  },
  up: ['tail', 'tail2', 'body', 'head', 'eyes', 'shut', 'glad'],
  poses: {
    idle: { ms: 300, frames: [{}, {}, { tail: false, tail2: true }, { tail: false, tail2: true }, {}, { eyes: false, shut: true }] },
    walk: { ms: 120, frames: [{ near1: [1, 0], near2: [-1, 0], far1: [-1, 0], far2: [1, 0] }, { near1: [0, -1], up: [0, -1] }, { near1: [-1, 0], near2: [1, 0], far1: [1, 0], far2: [-1, 0] }, { near2: [0, -1], up: [0, -1], tail: false, tail2: true }] },
    glad: { ms: 200, frames: [{ eyes: false, glad: true }, { eyes: false, glad: [0, -1], head: [0, -1], tail: false, tail2: true }] },
    jump: { ms: 90, frames: [{ up: [0, 1] }, { all: [0, -1], near1: [-1, 0], far1: [-1, 0], near2: [1, 0], far2: [1, 0] }, { all: [0, -1], near1: [-1, 0], far1: [-1, 0], near2: [1, 0], far2: [1, 0], tail: false, tail2: true }, {}, { up: [0, 1] }] },
    sleep: { ms: 560, frames: [{ body: false, lying: true, far1: false, far2: false, near1: false, near2: false, tail: [0, 6], head: [0, 6], eyes: false, shut: [0, 6] }, { body: false, lying: true, far1: false, far2: false, near1: false, near2: false, tail: [0, 6], head: [0, 6], eyes: false, shut: [0, 6], zed: [0, 3] }, { body: false, lying: true, far1: false, far2: false, near1: false, near2: false, tail: [0, 6], head: [0, 6], eyes: false, shut: [0, 6], zed: [0, 1] }] },
  },
};
