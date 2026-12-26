// The editions of the big themes. Every theme has five or six; season.js works out which one a device shows this year.
// Edition 1 is the theme's own pack as it is. Each next one swaps what hangs on the cable, the sticker, the thing on the
// desk and what drifts through the page. All of it is small pictures written as rows of letters, no files.
//   NAMES   what the menu calls each edition
//   LOOKS   per theme, edition 2 and up: { thing, charms } (a big picture and what hangs on the cable). dry: no snow lies about;
//           ride: what comes down the city's street now and then, and after a tap on the thing: [how, pictures, the line in the log]. It goes to the left, and '<' in front of a name turns that picture round;
//           fly: in the street it hangs in the air
//   the special days have lighter looks, in season-days.js; the end of this file adds them to NAMES, LOOKS and AIR
//   AIR     per theme or special day: what drifts through the page, one list per edition (season-air.js draws it)
import { DRAW, DAYS, HANG } from './season-days.js';
export const PAL = {
  r: '#dc2626', R: '#991b1b', o: '#f97316', y: '#facc15', Y: '#fde68a', g: '#16a34a', G: '#166534', l: '#a3e635', t: '#2dd4bf', b: '#3b82f6', B: '#1e3a8a', s: '#7dd3fc', p: '#f472b6', P: '#fbcfe8',
  v: '#7c3aed', n: '#92400e', N: '#5b3413', a: '#d6a86c', m: '#e8c39e', c: '#fdf6e3', w: '#f8fafc', e: '#cbd5e1', d: '#64748b', k: '#1f2937',
};
// ---------- the small pictures: they hang on the cable and drift through the page. 1 and 2 take the colours of the one that uses them
export const ART = {
  cow: ['y.y.........', 'www.........', 'wkwwwwwwww.k', 'ppwkwwwkkw.k', '..wkkwwkkw..', '..wwwwwwww..', '..w.w..w.w..', '..k.k..k.k..'],
  tree: ['....y....', '....g....', '...ggg...', '...grg...', '..ggggg..', '..gyggg..', '.gggggrg.', '....g....', '.grgggyg.', 'gggggggGg', '....n....', '....n....'],
  flake: ['...1...', '.1.1.1.', '..111..', '1111111', '..111..', '.1.1.1.', '...1...'], flake2: ['..1..', '1.1.1', '.111.', '1.1.1', '..1..'], dot: ['11', '11'], bit: ['111', '111'], strip: ['1', '1', '1', '1', '1', '1'],
  ribbon: ['11..', '.22.', '..11', '.22.', '11..', '.22.', '..11'], petal: ['.11.', '1112', '1221', '.11.'], blossom: ['..1.1..', '.11111.', '1121211', '.12y21.', '1121211', '.11111.', '..1.1..'],
  leaf: ['....1', '..111', '.1121', '.1211', '.211.', '2....'], blade: ['...1', '..11', '.12.', '.1..', '12..', '1...'], frond: ['1......', '11.1...', '.11.1..', '1.111.1', '.1.1111', '..1..12', '......2'],
  seed: ['1.1.1', '.111.', '..1..', '..2..', '..2..'], heart: ['.1.1.', '11211', '11111', '.111.', '..1..'], bubble: ['.1111.', '12...1', '1....1', '1....1', '1...21', '.1111.'], drop: ['.1.', '.1.', '111', '121', '.1.'],
  star: ['...1...', '...1...', '1111111', '.11111.', '..111..', '.11.11.', '.1...1.'], spark: ['..1..', '..1..', '11211', '..1..', '..1..'], note: ['..11.', '..1.1', '..1..', '..1..', '111..', '111..'], coin: ['..yyy..', '.yyYyy.', 'yy...yy', 'yY...yy', 'yy...yy', '.yyyyy.', '..yyy..'],
  lamp: ['...k...', '..222..', '.11111.', '1121211', '1121211', '1121211', '.11111.', '..222..', '...2...'], plane: ['w.......', 'dwww....', '.dwwwww.', '..ddewww', '...d....'], pennon: ['111111', '11111.', '2222..', '222...', '2.....'],
  bat: ['1...1.1...1', '11..111..11', '11111111111', '.111111111.', '..1..1..1..'], flame: ['..1..', '.11..', '.121.', '11221', '12221', '.121.'], cane: ['.rwr..', 'w...w.', 'r...r.', '....w.', '....r.', '....w.', '....r.', '....w.'],
  gman: ['..aaa..', '..kak..', '..aaa..', 'aaawaaa', '..aaa..', '..awa..', '..aaa..', '..a.a..', '.aa.aa.'], gift: ['.22.22.', '...2...', '1112111', '1112111', '2222222', '1112111', '1112111'], bell: ['...y...', '..yyy..', '..Yyy..', '.yYyyo.', '.yYyyo.', 'yyyyyyo', '...k...'],
  candle: ['..y..', '..o..', '..k..', '.ccc.', '.cce.', '.cce.', '.cce.', 'yyyyy'], moon: ['.YYY..', 'YYY...', 'YY....', 'YY....', 'YYY..Y', '.YYYY.'], ketupat: ['...l...', '..glg..', '.glglg.', 'glglglg', '.glglg.', '..glg..', '...l...', '..l.l..'],
  cookie: ['.aaaa.', 'aanaaa', 'aaaana', 'anaaaa', 'aaanaa', '.aaaa.'], box: ['aaaaaaa', 'NaNaNaN', 'aNaNaNa', 'NaNaNaN', 'aaaaaaa'], duck: ['..yyy..', '.oyky..', 'ooyyy..', '..yyyyy', '.yyyyyy', '..yyyy.'], cone: ['.111.', '11211', '11111', 'aaaaa', 'aNaNa', '.aaa.', '.aNa.', '..a..'],
  ball: ['..rrw..', '.rrrww.', 'yrrrwwb', 'yyrrwbb', 'yyywwbb', '.yywbb.', '..yyb..'], ticket: ['yyyyyyyy', 'ykkykkky', '.yyyyyy.', 'ykkkykky', 'yyyyyyyy'], crisp: ['.cccc.', 'ccYccc', 'cYccYc', 'cccYcc', 'cYcccc', '.cccc.'], ghost: ['.wwww.', 'wkwwkw', 'wkwwkw', 'wwwwww', 'wwkkww', 'wwwwww', 'w.ww.w'],
  pump: ['...G...', '.ooooo.', 'okoooko', 'ooooooo', 'okokoko', '.ooooo.'], flask: ['.kkk.', '..w..', '.w.w.', 'w111w', 'w1w1w', 'w111w', '.www.'], clock: ['.yyyyy.', 'ywwwwwy', 'ywwkwwy', 'ywwkkwy', 'ywwwwwy', 'ywwwwwy', '.yyyyy.'], drone: ['eee...eee', '.d.....d.', '.ddddddd.', '..d111d..'],
  air: ['.11211.', '1112111', '1112111', '1112111', '.11211.', '..121..', '...k...', '..aaa..'], horn: ['.....11', '....121', '...1211', '..1211.', '.121...', 'ww.....'], shot: ['..kk....', 'kkkkkkkk', 'kddwwwdk', 'kdwsBswk', 'kddwwwdk', 'kkkkkkkk'], letter: ['rrrrr', 'RrrrR', 'rRyRr', 'ryyyr', 'rryrr', 'rrrrr', 'rrrrr'], mail: ['wwwwwww', 'wdwwwdw', 'wwdwdww', 'wwwrwww', 'wwwwwww'], date: ['.g.', '.n.', 'nNn', 'nNn', 'nnn', '.n.'],
  corn: ['..y..', '.yYy.', '.Yyy.', 'gyYyg', 'gYyyg', '.ggg.'], straw: ['a..a.a', '.aaaa.', '.arra.', '.aaaa.', 'a.aa.a', 'a.a..a'], wheel: ['.kkk.', 'k1e2k', 'keeek', 'k2e1k', '.kkk.'], tent: ['...1...', '..112..', '.11221.', '112k211', '12kkk21'], shell: ['.PpP.', 'PpPpP', 'PpPpP', '.PpP.', '..P..'], fish: ['..11..1', '.11111.', '1k11111', '.11111.', '..11..1'],
};
// ---------- the big pictures: the sticker beside a title and the thing on the hero desk
const THING = {
  ginger: ['......w......', '.....wnw.....', '....wnanw....', '...wnaaanw...', '..wnaaraanw..', '.wnaaaaaaanw.', 'wwwwwwwwwwwww', '.aaaaaaaaaaa.', '.aYYaNNNaYYa.', '.aYYaNNNaYYa.', '.aaaaNyNaaaa.', '.araaNNNaara.', 'wwwwwwwwwwwww'],
  present: ['..yy...yy..', '.y..y.y..y.', '..yyyyyyy..', 'rrrrryrrrrr', 'RRRRRyRRRRR', 'rrrrryrrrrr', 'rrrrryrrrrr', 'yyyyyyyyyyy', 'rrrrryrrrrr', 'rrrrryrrrrr', 'rrrrryrrrrr'],
  loco: ['.wwww.........', '..kkk....rrrrr', '...k.....RYYYR', '...k..y..RYYYR', '..kkk.k..rrrrr', '.rrrrrrrrrrrrr', '.ggggggggrrrrr', 'yggggggggrrrrr', '.rrrrrrrrrrrrr', '.yyyyyyyyyyyyy', '..kkk.kkk.kkk.', 'e.kek.kek.kek.', '..kkk.kkk.kkk.'],
  palm: ['...gg...gg...', '..gGgg.ggGg..', '.gy.gGgGg.yg.', 'g..gggnggg..g', 'r.gy..n..yg.b', '..g...n...g..', '..r..nn...y..', '.....nn......', '....nn.......', '....nn.......', '...ynnr......', '..aaaaaaaaa..'],
  candle: ['.....y.....', '....yoy....', '....yYy....', '.....k.....', '....ccc....', '....cce....', '....cce....', '....cce....', '..g.cce.g..', '.ggrccergg.', 'gGgrrrrrgGg', '.yyyyyyyyy.'],
  drone: ['eeeee...eeeee', '..k.......k..', '..kkkkkkkkk..', '....kwwwk....', '....ktbtk....', '...k.kkk.k...', '..k..yyy..k..', '.....yYy.....', '......Y......'],
  tower: ['....y....', '...nnn...', '..nnnnn..', '.nnnnnnn.', '.awwwwwa.', '.awwkwwa.', '.awwkkwa.', '.awwwwwa.', '.aaaaaaa.', '..aaNaa..', '..aaNaa..', '..aaaaa..', '..aaNaa..', '..aaNaa..', '.ddddddd.'],
  chest: ['..nnnnnnn..', '.naaaaaaan.', 'naaaaaaaaan', 'naaaaaaaaan', 'yyyyyyyyyyy', 'nnnnykynnnn', 'naaayyyaaan', 'naaaaaaaaan', 'naaaaaaaaan', 'yyyyyyyyyyy'],
  bulb: ['.....y.....', '.....k.....', '....yYy....', '..pYtYpYt..', '.tYpYyYtYp.', '.YyYtYpYyY.', 'yYpYyYtYpYy', '.YtYpYyYtY.', '.pYyYtYpYy.', '..tYpYyYt..', '....yYy....', '.....k.....', '...ddddd...'],
  horn: ['.........rrr', '.......rryrr', '......ryyrrr', '.....tytrrr.', '....pttyt...', '...bppty....', '..ybbpt.....', '.yyyb.......', 'www.........', 'ww..........'],
  dragon: ['..y....y....', '..yy..yy..r.', '.rrrrrrrr.rr', 'rrwkrrwkrrr.', 'rrwwrrwwrrrr', 'yrrrrrrrrrr.', 'rryrrrryrrrr', 'rwrwrwrw.rr.', '.y..y..y.rrr', 'rrrrrrrr.rr.', '.yyyyyy..r..'],
  stall: ['.rrrrrrrrrrr.', 'ryryryryryryr', '..k...k...k..', '.rrr.yyy.rrr.', '.ryr.yry.ryr.', '.rrr.yyy.rrr.', '..y...r...y..', 'nnnnnnnnnnnnn', 'nnYYnccnnoonn', 'nnnnnnnnnnnnn', 'n...........n', 'n...........n'],
  goat: ['.d.d........', '..ddww......', '...wwww.....', '..wkwww.....', '.wwwwwwwwww.', '..wwwwwwwwww', '..c.wwwwwwww', '....wwwwwwww', '....w.w..w.w', '....w.w..w.w', '....k.k..k.k'],
  monkey: ['..nnnnn..', '.nnnnnnn.', 'anmmnmmna', 'anmkmkmna', '.nmmmmmn.', '.nmkkkmn.', '..nmmmn..', '.nnnnnnn.', 'nnnmmmnnn', 'nnnmmmnnn', '.nnnnnnn.', '.nn...nn.'],
  rooster: ['...rr.......', '..rrr.....gb', '..oko....gbb', '.yooo...gbgb', '..roooooobb.', '...ooonnoob.', '...oonnnoo..', '....oooooo..', '.....yy.....', '.....y.y....', '....yy.yy...'],
  dog: ['.nn....nn.', 'nnaaaaaann', 'nnakaakann', 'n.aaaaaa.n', '..awkkwa..', '..awrrwa..', '...rrrr...', '..aayyaa..', '.aawwwwaa.', '.aawwwwaa.', '.aaa..aaa.'],
  medal: ['..yyyyyyy..', '.yyYyyyyyy.', 'yyYyyyyyyyy', 'yYyyrrryyyy', 'yyyyr.ryyyy', 'yyyyrrryyyy', 'yyyyyyyyyyy', '.yyyyyyyyo.', '..yyyyooo..', '.....r.....', '....rrr....', '....r.r....'],
  plum: ['....pp..pp...', '..ppPp.pPpp..', '.pPpnppnpPp..', '..pnnp.nnp.pp', 'pp.nn.nn..pPp', 'pPpnnnn.nnnp.', '.pn.nnnnn.pp.', '....nnn......', '.....nn......', '.....nn......', '....nnnn.....', '...bbbbbbb...', '....bbbbb....'],
  puppet: ['rrrrrrrrrrrrr', 'ryryryryryryr', 'rRNNNNNNNNNRr', 'rRNkkkNyyyNRr', 'rRNkmkNymyNRr', 'rRNmmmNmmmNRr', 'rRNbbbNgggNRr', 'rRbbbbbggggRr', 'rrrrrrrrrrrrr', 'yryryryryryry', 'nnnnnnnnnnnnn'],
  home: ['.....n.....', '...nnnnn...', '.nnnnnnnnn.', 'nnnnnnnnnnn', '.cccccccccy', '.cYYcnnncck', '.cYYcnnncoY', '.ccccnnncoY', '.ccccnyncoo', '.ccccnnnccc', 'ddddddddddd'],
  stove: ['....e..e...', '...e..e....', '....e..e...', '....kkk....', '..ddddddd..', 'kkeeeeeeekk', '..ewweeee..', '..eeeeeee..', '..ddddddd..', '...oyoyo...', '.kkkkkkkkk.', '.kwkkkkkwk.'],
  kentong: ['...k......', '..k.k.....', '.aaaaa..N.', '.aaNaa.NN.', '.naNan.a..', '.aaNaa.a..', '.aaNaa.a..', '.naNan.a..', '.aaNaa.a..', '.aaaaa.a..'],
  scope: ['........bb.', '......bbbb.', '....bbbb.b.', '..eebbb....', '.ee.ybb....', '....kyk....', '....kkk....', '...k.k.k...', '..k..k..k..', '.k...k...k.'],
  dates: ['..gg...gg..', '.gggg.gggg.', 'gg.gggGg.gg', 'g.goGnGog.g', '..ooonooo..', '..oo.n.oo..', '.....n.....', '....nn.....', '....nN.....', '....nn.....', '...aaaaa...', '..aaaaaaa..'],
  jars: ['..rrr...bbb..', '.rrrrr.bbbbb.', '.sYYYs.saaas.', '.sYaYs.sanas.', '.saYYs.saaas.', '.sYYas.snaas.', '.sssss.sssss.', 'nnnnnnnnnnnnn', '.n.........n.', '.n.........n.'],
  opor: ['.....g.....', '....glg....', '...glglg...', '..glglglg..', '...glglg...', 'k...glg...k', 'kkoooooookk', '.deeeeeeed.', '.dewweeeed.', '.deeeeeeed.', '..ddddddd..'],
  bike: ['..kkk.....kk..', '...b.....bb...', '...bbbbbbbb...', '..b.b...b.b...', '.kkkkb.b.kkkk.', 'kk..kkb.kk..kk', 'k....k..k....k', 'k.bb.kkkk.bb.k', 'k....k..k....k', 'kk..kk..kk..kk', '.kkkk....kkkk.'],
  balloon: ['...rrrrr...', '..ryrbryr..', '.rryrbryrr.', '.rryrbryrr.', '.rryrbryrr.', '..ryrbryr..', '...yrbry...', '....rbr....', '....k.k....', '....aaa....', '....ana....'],
  camera: ['....kkk....', '.kkkkkkkkk.', '.kddwwwddk.', '.kdwsBswdk.', '.kddwwwddk.', '.kkkkkkkkk.', '.....k.....', '....kkk....', '...k.k.k...', '..k..k..k..', '.k...k...k.'],
  fence: ['.c..c..c..c..', '.c..c..c..c..', 'ccccccccccccc', '.c..c..c..c..', 'ccccccccccccc', '.cy.c..cp.c..', '.cl.cl.cl.cl.', 'lglglglglglgl', 'ggggggggggggg', 'GGGGGGGGGGGGG'],
  truck: ['aaaaaaa.....', 'aNaNaNa.....', 'aaaaaaabbbb.', 'yyyyyyybssb.', 'yyyyyyybsssb', 'yyyyyyybbbbb', 'dddddddddddd', '.kkk....kkk.', '.kek....kek.', '.kkk....kkk.'],
  tiffin: ['..kkkkk..', '.k.....k.', '.keeeeek.', '.kwwwwwk.', '.kpgpgpk.', '.kwwwwwk.', '.keeeeek.', '.kwwwwwk.', '.kbgbgbk.', '.kwwwwwk.', '.kkkkkkk.'],
  cowbell: ['...nnn...', '..n...n..', '...yyy...', '..yyyyy..', '..yYyyy..', '..yYyyo..', '.yyYyyoo.', '.yyyyyoo.', 'yyyyyyooo', '...kkk...', '....k....'],
  tent: ['......o......', '.....ooo.....', '....ooYoo....', '...ooYYYoo...', '...ooYkYoo...', '..ooYkkkYoo..', '.oooYkkkYooo.', '.ooYkkkkkYoo.', 'oooYkkkkkYooo', 'ggggggggggggg'],
  ring: ['...yyy.....', '..yykyy....', '.ooyyyy....', '..yyyy.....', '...yyyyyyy.', '.yyyyyyyyyy', 'yyyyyyyyyyy', 'yyyoyyyoyyy', '.yyyyyyyyy.', 's.sss.sss.s', '.sss.sss.ss'],
  bag: ['....kkk....', '....k.k....', '.nnnnnnnnn.', 'nnaaaaaaann', 'nnaarraaann', 'nnarrraaann', 'nyaaaabbayn', 'nnaaaabbann', 'nnaaaaaaann', '.nnnnnnnnn.', '..k.....k..'],
  ferris: ['....rrdbb....', '...d.....d...', '..y...d...g..', '.d..d.d.d..d.', '.d...ddd...d.', 'pp.dddwddd.oo', '.d...ddd...d.', '.d..d.d.d..d.', '..g..ddd..y..', '...d.d.d.d...', '....bdddr....', '....d...d....', '...d.....d...', '..nnnnnnnnn..'],
  boat: ['.....n.....', '.....nw....', '....rnww...', '...rrnwww..', '..rrrnwwww.', '.rrrrnwwwww', '.....n.....', 'nnnnnnnnnnn', '.aaaaaaaaa.', '..nnnnnnn..', 's.sssssss.s'],
  parade: ['rrkkk.....kk..', 'ww.r.....rr...', '...rrrrrrrr...', '..r.r...r.r...', '.rwrwr.r.rwrw.', 'ww..wwr.ww..ww', 'r....r..r....r', 'w.rr.wkkw.rr.w', 'r....r..r....r', 'ww..ww..ww..ww', '.rwrw....rwrw.'],
  pole: ['...rwrwr...', '.rwrwrwrwr.', '.k.k.n.k.k.', '.b.y.n.p.g.', '.bbyyn.ppgg', '.....n.....', '.....n.....', '.....n.....', '.....n.....', '.....n.....', '....nnn....', '..aaaaaaa..'],
  flagboat: ['....krrrr..', '....krrrr..', '....kwwww..', '....kwwww..', '....k......', '..nnnnnn...', '..nYnYnn...', 'rwrwrwrwrwr', '.rrrrrrrrr.', '..wwwwwww..', 's.sssssss.s'],
  cinema: ['kkkkkkkkkkkkk', 'kwwwwwwwwwwwk', 'kwwrrrrrrrwwk', 'kwwrrrrrrrwwk', 'kwweeeeeeewwk', 'kwweeeeeeewwk', 'kwwwwwwwwwwwk', 'kkkkkkkkkkkkk', '..k.......k..', '..kkk.nn.kk..', '..kkk.nn.kk..'],
  gate: ['....rrrrr....', '..rrrwywrrr..', '.rrwwwwwwwrr.', 'rrrrrrrrrrrrr', 'rwr.......rwr', 'rwr.......rwr', 'rwr.......rwr', 'rwr.......rwr', 'rwr.......rwr', 'rwr.......rwr', 'ddd.......ddd'],
  manor: ['.....k......', '....vvv.....', '...vvvvv..k.', '..vvvvvvvvv.', '.vvvvvvvvvvv', '..dddddddd..', '..dYdddYdd..', '..dYdddYdd..', '..dddnnddd..', '..dYdnndYd..', '..dddnnddd..', '.kkkkkkkkkk.'],
  ghost: ['...wwww....', '..wwwwww...', '.wwkwwkww..', '.wwkwwkww..', '.wwwwwwww..', '.wwwkkwww..', 'wwwwwwwwwk.', 'w.wwwwww.oo', '..wwwwww.oY', '..wwwwww.oo', '..w.ww.w...'],
  field: ['......G......', '....ooooo....', '...ooooooo...', '..ookoookoo..', '..ooooooooo..', '..okokokoko..', '.G.okokoko.G.', 'ooo.ooooo.ooo', 'kokoo...ookok', 'ooooo...ooooo', 'okkko...okkko'],
  spook: ['.eee..........', '..eee....vvvvv', '...k.....vlllv', '...k..l..vlllv', '..kkk.k..vvvvv', '.kkkkkkkkvvvvv', '.kdkdkdkdvvvvv', 'lkkkkkkkkvvvvv', '.kkkkkkkkkkkkk', '.vvvvvvvvvvvvv', '..ddd.ddd.ddd.', 'e.dkd.dkd.dkd.', '..ddd.ddd.ddd.'],
  lab: ['...kkk...', '...w.w...', '...w.w...', '...w.w...', '..w...w..', '..wlllw..', '.wllwllw.', '.wlwlllw.', 'wllllwllw', 'wlllllllw', '.wwwwwww.'],
};
const ZODIAC = { 2027: 'goat', 2028: 'monkey', 2029: 'rooster', 2030: 'dog' };

export const NAMES = {
  natal: ['soft snow', 'gingerbread house', 'gift workshop', 'snow train', 'tropical christmas', 'candle night'],
  newyear: ['fireworks', 'drone show', 'clock tower', 'time capsule', 'the big bulb', 'paper trumpets'],
  imlek: ['barongsai', 'liong dragon', 'lantern market', 'the year’s animal', 'plum blossom garden', 'potehi puppets'],
  ramadan: ['takjil market', 'lantern village', 'sahur kitchen', 'sahur patrol', 'night rooftop', 'date palm garden'],
  lebaran: ['the way home', 'the living room', 'ketupat kitchen', 'the old village', 'paper balloons', 'family photo'],
  adha: ['woven boxes', 'the meadow', 'the delivery truck', 'food for the neighbours', 'the village pen'],
  liburan: ['the beach', 'mountain camp', 'swimming pool', 'holiday train', 'night fair', 'small island'],
  merdeka: ['village games', 'decorated bikes', 'the greased pole', 'boats with flags', 'open-air cinema', 'the alley gate'],
  hantu: ['pocong and tuyul', 'the empty house', 'ghost market', 'pumpkin field', 'ghost train', 'the laboratory'],
};
// what hangs on the cable: [picture, colour 1, colour 2] in turn along the cable
const LOOKS = {
  natal: [
    { thing: 'ginger', charms: [['cane'], ['gman'], ['star', PAL.y]], ride: ['walk', ['gman', 'cane', 'gman', 'cane', 'gman'], '🍪 the gingerbread men are out for a walk'] },
    { thing: 'present', charms: [['gift', PAL.r, PAL.y], ['ribbon', PAL.g, PAL.r], ['gift', PAL.b, PAL.w], ['bell']], ride: ['cart', ['present', ['gift', PAL.g, PAL.y], 'present', ['gift', PAL.b, PAL.w]], '🎁 a delivery from the gift workshop'] },
    { thing: 'loco', charms: [['bell'], ['gift', PAL.g, PAL.r], ['flake', '#93c5fd']], ride: ['roll', ['loco', ['gift', PAL.r, PAL.y], ['gift', PAL.g, PAL.r], ['gift', PAL.b, PAL.w]], '🚂 the snow train takes the road today'] },
    { thing: 'palm', charms: [['frond', PAL.g, PAL.n], ['star', PAL.y], ['ball']], dry: true, ride: ['cart', ['palm', ['gift', PAL.r, PAL.y], 'palm'], '🌴 a palm with lights on, delivered to the plaza'] },
    { thing: 'candle', charms: [['candle'], ['star', PAL.Y], ['candle'], ['bell']], ride: ['walk', ['candle', 'candle', 'candle', 'candle', 'candle', 'candle'], '🕯️ candles on their way through the street'] },
  ],
  newyear: [
    { thing: 'drone', charms: [['drone', PAL.t], ['drone', PAL.p], ['drone', PAL.y]], fly: true },
    { thing: 'tower', charms: [['clock'], ['star', PAL.y], ['bell']] },
    { thing: 'chest', charms: [['mail'], ['plane'], ['clock']] },
    { thing: 'bulb', charms: [['bubble', PAL.y, PAL.Y], ['spark', PAL.t, PAL.w], ['bubble', PAL.p, PAL.P], ['spark', PAL.y, PAL.w]] },
    { thing: 'horn', charms: [['horn', PAL.r, PAL.y], ['corn'], ['horn', PAL.b, PAL.p], ['ribbon', PAL.t, PAL.p]] },
  ],
  imlek: [
    { thing: 'dragon', charms: [['coin'], ['lamp', PAL.r, PAL.y], ['flame', PAL.r, PAL.y]], ride: ['liong', ['dragon'], '🐉 the liong winds its way down the street'] },
    { thing: 'stall', charms: [['lamp', PAL.r, PAL.y], ['lamp', PAL.y, PAL.r], ['lamp', PAL.p, PAL.y], ['lamp', PAL.o, PAL.Y]], ride: ['walk', [['lamp', PAL.r, PAL.y], ['lamp', PAL.y, PAL.r], ['lamp', PAL.p, PAL.y], ['lamp', PAL.o, PAL.Y], ['lamp', PAL.r, PAL.y]], '🏮 lanterns for the market'] },
    { thing: 'zodiac', charms: [['letter'], ['coin'], ['lamp', PAL.r, PAL.y]], ride: ['cart', ['zodiac', 'coin', 'letter'], '🧧 the animal of the year rides through town'] },
    { thing: 'plum', charms: [['blossom', PAL.p, PAL.P], ['blossom', PAL.P, PAL.p], ['blossom', PAL.r, PAL.p]], ride: ['cart', ['plum', 'plum'], '🌸 plum trees in bloom, for the whole street'] },
    { thing: 'puppet', charms: [['lamp', PAL.v, PAL.y], ['coin'], ['lamp', PAL.r, PAL.y]], ride: ['walk', ['puppet', 'puppet', 'puppet'], '🎭 the potehi stage is on tour'] },
  ],
  ramadan: [
    { thing: 'home', charms: [['lamp', PAL.o, PAL.Y], ['lamp', PAL.g, PAL.Y], ['lamp', PAL.b, PAL.Y]], ride: ['walk', [['lamp', PAL.o, PAL.Y], ['lamp', PAL.g, PAL.Y], ['lamp', PAL.b, PAL.Y], ['lamp', PAL.o, PAL.Y], ['lamp', PAL.p, PAL.Y]], '🏮 children with lanterns, one for every door'] },
    { thing: 'stove', charms: [['cookie'], ['moon'], ['drop', PAL.s, PAL.w], ['star', PAL.Y]], ride: ['cart', ['stove', 'tiffin', 'tiffin'], '🍳 breakfast on wheels, before the sun is up'] },
    { thing: 'kentong', charms: [['note', PAL.y], ['moon'], ['lamp', PAL.o, PAL.Y]], ride: ['walk', ['kentong', ['note', PAL.y], 'kentong', ['note', PAL.t], 'kentong'], '🥁 the sahur patrol has found its rhythm'] },
    { thing: 'scope', charms: [['star', PAL.Y], ['moon'], ['spark', PAL.s, PAL.w]], ride: ['cart', ['scope', ['star', PAL.Y], 'moon'], '🔭 a telescope on its way to the rooftop'] },
    { thing: 'dates', charms: [['date'], ['frond', PAL.g, PAL.n], ['moon']], ride: ['cart', ['dates', 'date', 'dates'], '🌴 dates from the garden, still on the tree'] },
  ],
  lebaran: [
    { thing: 'jars', charms: [['cookie'], ['ketupat'], ['blossom', PAL.w, PAL.e]], ride: ['cart', ['jars', 'jars'], '🍪 biscuit jars on tour · take two, everybody does'] },
    { thing: 'opor', charms: [['ketupat'], ['blade', PAL.l, PAL.g], ['ketupat'], ['leaf', PAL.g, PAL.l]], ride: ['walk', ['ketupat', 'ketupat', 'ketupat', 'ketupat', 'ketupat'], '🌿 ketupat for the whole street, still warm'] },
    { thing: 'bike', charms: [['leaf', PAL.o, PAL.n], ['ketupat'], ['wheel', PAL.t, PAL.y]], ride: ['cycle', ['bike', 'bike', 'bike'], '🚲 the whole family on bikes, from house to house'] },
    { thing: 'balloon', charms: [['air', PAL.r, PAL.y], ['air', PAL.g, PAL.w], ['air', PAL.b, PAL.y], ['ketupat']], fly: true, ride: ['walk', [['air', PAL.r, PAL.y], ['air', PAL.g, PAL.w], ['air', PAL.b, PAL.y], ['air', PAL.p, PAL.w]], '🎈 paper balloons, every one on a string'] },
    { thing: 'camera', charms: [['shot'], ['ketupat'], ['blossom', PAL.p, PAL.P]], ride: ['cart', ['camera', 'shot', 'camera'], '📷 the photographer is here · everybody look this way'] },
  ],
  adha: [
    { thing: 'fence', charms: [['blossom', PAL.w, PAL.y], ['leaf', PAL.g, PAL.l], ['seed', PAL.e, PAL.g]], ride: ['roll', ['cow', 'cow', 'cow', 'cow'], '🐄 the herd walks to the meadow, in no hurry at all'] },
    { thing: 'truck', charms: [['box'], ['leaf', PAL.g, PAL.l], ['wheel', PAL.y, PAL.b]], ride: ['roll', ['<truck', '<truck'], '🚚 two trucks full of boxes, one for every street'] },
    { thing: 'tiffin', charms: [['box'], ['lamp', PAL.o, PAL.Y], ['cookie']], ride: ['walk', ['tiffin', 'box', 'tiffin', 'box', 'tiffin'], '🍱 food for the neighbours, carried door to door'] },
    { thing: 'cowbell', charms: [['bell'], ['straw'], ['leaf', PAL.g, PAL.l]], ride: ['cart', ['straw', 'cowbell', 'straw'], '🔔 fresh straw for the pen, and a new bell'] },
  ],
  liburan: [
    { thing: 'tent', charms: [['tent', PAL.o, PAL.Y], ['star', PAL.Y], ['flame', PAL.o, PAL.y], ['leaf', PAL.g, PAL.l]], ride: ['cart', [['tent', PAL.o, PAL.Y], ['flame', PAL.o, PAL.y], ['tent', PAL.g, PAL.l]], '⛺ off to the mountains, tent and all'] },
    { thing: 'ring', charms: [['duck'], ['bubble', PAL.s, PAL.w], ['ball']], ride: ['cart', ['ring', 'duck', 'duck', 'ball'], '🦆 make way for the ducks'] },
    { thing: 'bag', charms: [['ticket'], ['leaf', PAL.g, PAL.l], ['cone', PAL.p, PAL.P]], ride: ['cart', ['bag', 'bag', 'bag', 'ticket'], '🧳 the luggage arrives first, as always'] },
    { thing: 'ferris', charms: [['cone', PAL.p, PAL.P], ['star', PAL.y], ['ticket'], ['cone', PAL.s, PAL.w]], ride: ['walk', [['cone', PAL.p, PAL.P], ['cone', PAL.s, PAL.w], ['cone', PAL.y, PAL.o], ['cone', PAL.l, PAL.w], ['cone', PAL.p, PAL.P]], '🍦 ice cream for everybody, before it melts'] },
    { thing: 'boat', charms: [['fish', PAL.o], ['shell'], ['frond', PAL.g, PAL.n], ['fish', PAL.t]], ride: ['cart', ['boat', ['fish', PAL.o], ['fish', PAL.t]], '⛵ a boat on wheels, with today’s catch'] },
  ],
  merdeka: [
    { thing: 'parade', charms: [['wheel', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['ribbon', PAL.r, PAL.w]], ride: ['bike', ['parade', 'parade', 'parade'], '🚲 the decorated bikes ride by'] },
    { thing: 'pole', charms: [['gift', PAL.r, PAL.w], ['crisp'], ['pennon', PAL.r, PAL.w]], ride: ['cart', ['pole', ['gift', PAL.r, PAL.w], ['gift', PAL.b, PAL.w]], '🎋 a fresh pole for the climb, well greased'] },
    { thing: 'flagboat', charms: [['pennon', PAL.r, PAL.w], ['fish', PAL.r], ['pennon', PAL.r, PAL.w]], ride: ['cart', ['flagboat', 'flagboat'], '⛵ the flag boats are carried to the river'] },
    { thing: 'cinema', charms: [['ticket'], ['corn'], ['star', PAL.r], ['pennon', PAL.r, PAL.w]], ride: ['cart', ['cinema', 'corn', 'corn'], '🎬 the open-air cinema sets up tonight, bring a mat'] },
    { thing: 'gate', charms: [['lamp', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['lamp', PAL.w, PAL.r]], ride: ['walk', [['pennon', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w], ['pennon', PAL.r, PAL.w]], '🚩 flags for the alley gate'] },
  ],
  hantu: [
    { thing: 'manor', charms: [['bat', PAL.v], ['candle'], ['moon']], ride: ['walk', [['bat', PAL.v], 'candle', ['bat', PAL.d], 'candle', ['bat', PAL.v]], '🦇 somebody is moving into the empty house'] },
    { thing: 'ghost', charms: [['ghost'], ['lamp', PAL.v, PAL.l], ['coin']], ride: ['walk', ['ghost', ['lamp', PAL.v, PAL.l], 'ghost', ['lamp', PAL.v, PAL.l], 'ghost'], '👻 the sellers of the ghost market pack up, politely'] },
    { thing: 'field', charms: [['pump'], ['leaf', PAL.o, PAL.n], ['pump'], ['flame', PAL.o, PAL.y]], ride: ['cart', ['pump', 'field', 'pump', 'pump'], '🎃 the harvest from the pumpkin field'] },
    { thing: 'spook', charms: [['ghost'], ['ticket'], ['flame', PAL.l, PAL.w]], ride: ['roll', ['spook', 'ghost', 'ghost'], '🚂 the ghost train takes the road tonight'] },
    { thing: 'lab', charms: [['flask', PAL.l], ['flask', PAL.p], ['flask', PAL.t], ['bat', PAL.v]], ride: ['cart', ['lab', ['flask', PAL.p], ['flask', PAL.t]], '🧪 careful, the mixture is still warm'] },
  ],
};
// letters to a real palette, with colour 1 and 2 filled in
export const tint = (c1 = '#fff', c2 = c1) => ({ ...PAL, 1: c1, 2: c2 });
export const rowsOf = ([name, a, b]) => [ART[name] || THING[name], tint(a, b)];
// a flat picture as SVG squares, row by row; w and h in cells
export const flatSvg = (rows, pal, x = 0, y = 0, u = 1) => rows.map((r, j) => { let out = ''; for (let i = 0; i < r.length;) { let n = 1; while (r[i + n] === r[i]) n++; if (pal[r[i]]) out += `<path d="M${+(x + i * u).toFixed(2)} ${+(y + j * u).toFixed(2)}h${+(n * u).toFixed(2)}v${+u.toFixed(2)}h-${+(n * u).toFixed(2)}z" fill="${pal[r[i]]}"/>`; i += n } return out }).join('');
// what hangs at place i of the cable, in the 28 x 36 box the packs use
const charm = l => i => { const [rows, pal] = rowsOf(l[i % l.length]), W = Math.max(...rows.map(r => r.length)), u = Math.min(25 / W, 25 / rows.length, 4); return `<svg viewBox="0 0 28 36" shape-rendering="crispEdges" aria-hidden="true"><path d="M13 0h2v8h-2z" fill="#2a3734"/>${flatSvg(rows, pal, 14 - W * u / 2, 7, u)}</svg>` };
// one edition, or null when it is the pack's own look. year is the year on the calendar, for the animal of Lunar New Year
export function lookOf(id, n, year) {
  const l = LOOKS[id] && LOOKS[id][n - 2]; if (!l || !l.thing) return null; if (l.day) return { ...l.day, thing: l.thing, hang: l.charms && charm(l.charms) }; const t = l.thing === 'zodiac' ? ZODIAC[year] || 'medal' : l.thing;
  return { thing: [THING[t], PAL], hang: charm(l.charms), dry: !!l.dry, fly: !!l.fly, ride: l.ride && [l.ride[0], l.ride[1].map(x => { const [q, a, b] = [].concat(x === 'zodiac' ? t : x), n = q.replace('<', ''), l = ART[n] || THING[n], w = Math.max(...l.map(r => r.length)); return [q === n ? l : l.map(r => [...r.padEnd(w, '.')].reverse().join('')), tint(a, b)] }), l.ride[2]] };
}

// the same as plain rows and colours, for the arrival animation (intro-scene.js)
export function introOf(id, n, year) { const l = LOOKS[id] && LOOKS[id][n - 2]; return l && l.thing ? { thing: Array.isArray(l.thing) ? l.thing : [THING[l.thing === 'zodiac' ? ZODIAC[year] || 'medal' : l.thing], PAL], ...(l.charms && { charms: l.charms.map(rowsOf) }), fly: !!l.fly, dry: !!l.dry } : null }

// ---------- what drifts through the page: [picture, way of moving, share, [colour 1, colour 2] choices, size]
const SNOW = ['snow'], CONF = [[PAL.y], [PAL.p], [PAL.t], ['#60a5fa']], DRY = [[PAL.o, PAL.n], ['#d97706', '#78350f'], ['#b45309', PAL.N]], GREEN = [[PAL.g, PAL.l], ['#22c55e', PAL.G]], WARM = [['#fbbf24'], ['#fde68a'], ['#fb923c']], RW = [[PAL.r, PAL.w], [PAL.w, PAL.r]];
const snow = (k = 1, how = 'fall') => [['flake', how, .3 * k, SNOW], ['flake2', how, .4 * k, SNOW], ['dot', how, .3 * k, SNOW]];
export const AIR = {
  natal: [snow(), [...snow(.7), ['cane', 'fall', .15], ['gman', 'fall', .15]], [...snow(.55), ['ribbon', 'flutter', .3, [[PAL.r, PAL.w], [PAL.g, PAL.l], [PAL.y, PAL.o]]], ['gift', 'fall', .15, [[PAL.r, PAL.y], [PAL.g, PAL.r], [PAL.b, PAL.w]]]], snow(1, 'blow'),
    [['strip', 'rain', .9, [['#7aa7c7']]], ['frond', 'flutter', .1, [[PAL.g, PAL.n]]]], [...snow(.4), ['dot', 'glow', .6, WARM]]],
  newyear: [[['bit', 'flutter', 1, CONF]], [['drone', 'cruise', .3, CONF], ['dot', 'twinkle', .7, CONF]], [['spark', 'fall', .5, [[PAL.y, PAL.w], [PAL.o, PAL.Y]]], ['dot', 'glow', .3, WARM], ['clock', 'fall', .2]], [['plane', 'cruise', .45], ['mail', 'flutter', .35], ['bit', 'flutter', .2, CONF]],
    [['spark', 'twinkle', .5, [[PAL.y, PAL.w], [PAL.p, PAL.w], [PAL.t, PAL.w]]], ['bit', 'flutter', .5, [[PAL.y], [PAL.Y], ['#eab308']]]], [['ribbon', 'flutter', .6, [[PAL.r, PAL.y], [PAL.b, PAL.p], [PAL.t, PAL.y]]], ['bit', 'flutter', .4, CONF]]],
  imlek: [[['petal', 'flutter', .8, [[PAL.p, PAL.P], ['#fb7185', '#fecdd3']]], ['blossom', 'fall', .2, [[PAL.p, PAL.P]]]], [['bit', 'flutter', .6, [[PAL.r], ['#ef4444'], [PAL.y]]], ['flame', 'glow', .4, [[PAL.o, PAL.y]]]], [['lamp', 'rise', .5, [[PAL.r, PAL.y], [PAL.o, PAL.Y]]], ['petal', 'flutter', .5, [[PAL.p, PAL.P]]]],
    [['bit', 'flutter', .8, [[PAL.r], ['#b91c1c'], ['#ef4444']]], ['coin', 'fall', .2]], [['petal', 'gust', .7, [[PAL.p, PAL.P], [PAL.P, PAL.p]]], ['blossom', 'gust', .3, [[PAL.p, PAL.P], [PAL.P, PAL.p]]]], [['bit', 'flutter', .6, [[PAL.y], ['#eab308']]], ['petal', 'flutter', .4, [['#fb7185', '#fecdd3']]]]],
  ramadan: [[['dot', 'glow', 1, WARM]], [['lamp', 'rise', .35, [[PAL.o, PAL.Y], ['#f59e0b', PAL.Y]]], ['dot', 'glow', .65, WARM]], [['dot', 'rise', .6, [['#cbd5e1'], ['#e2e8f0']]], ['dot', 'glow', .4, WARM]], [['note', 'rise', .3, [['#d97706'], ['#0d9488']]], ['dot', 'glow', .7, WARM]], [['spark', 'twinkle', .6, [[PAL.y, PAL.w], ['#fbbf24', PAL.w]]], ['dot', 'twinkle', .4, WARM]], [['frond', 'flutter', .35, [[PAL.g, PAL.n], [PAL.G, PAL.n]]], ['dot', 'glow', .65, WARM]]],
  lebaran: [[['leaf', 'flutter', .5, GREEN], ['petal', 'flutter', .5, [[PAL.w, PAL.Y]]]], [['petal', 'flutter', .7, [[PAL.w, PAL.Y], ['#fef9c3', PAL.w]]], ['blossom', 'fall', .3, [[PAL.w, PAL.e]]]], [['blade', 'flutter', .8, [[PAL.l, PAL.g], ['#bef264', '#65a30d']]], ['ketupat', 'fall', .2]], [['leaf', 'gust', .7, DRY], ['seed', 'cruise', .3, [['#94a3b8', PAL.n]]]], [['air', 'rise', .5, [[PAL.r, PAL.y], [PAL.g, PAL.w], [PAL.b, PAL.y]]], ['bit', 'flutter', .5, [[PAL.g], [PAL.y]]]], [['spark', 'twinkle', .4, [[PAL.y, PAL.w]]], ['bit', 'flutter', .6, [[PAL.g], [PAL.y], [PAL.t]]]]],
  adha: [[['blade', 'flutter', 1, [[PAL.a, '#a16207'], ['#eab308', PAL.a]]]], [['seed', 'cruise', .7, [['#94a3b8', PAL.g]]], ['petal', 'flutter', .3, [[PAL.w, PAL.Y]]]], [['leaf', 'gust', 1, GREEN]], [['dot', 'glow', 1, WARM]], [['blade', 'flutter', .6, [[PAL.a, '#a16207']]], ['dot', 'glow', .4, [['#eab308']]]]],
  liburan: [[['bubble', 'rise', .7, [['#38bdf8', '#7dd3fc']]], ['shell', 'fall', .3]], [['dot', 'glow', .6, [['#a3e635'], ['#facc15']]], ['leaf', 'flutter', .4, GREEN]], [['bubble', 'rise', 1, [['#38bdf8', '#e0f2fe'], ['#22d3ee', '#cffafe']]]], [['leaf', 'blow', .7, GREEN], ['ticket', 'blow', .3]], [['spark', 'twinkle', .5, CONF.map(([c]) => [c, PAL.w])], ['bit', 'flutter', .5, CONF]], [['frond', 'gust', .6, [[PAL.g, PAL.n]]], ['drop', 'rise', .4, [['#38bdf8', '#e0f2fe']]]]],
  merdeka: [[['bit', 'flutter', 1, RW]], [['ribbon', 'flutter', 1, RW]], [['bit', 'flutter', .7, RW], ['crisp', 'fall', .3]], [['pennon', 'gust', 1, [[PAL.r, PAL.w]]]], [['dot', 'glow', .7, [[PAL.Y], ['#fbbf24']]], ['bit', 'flutter', .3, RW]], [['pennon', 'flutter', .5, [[PAL.r, PAL.w]]], ['star', 'fall', .5, [[PAL.r], ['#ef4444']]]]],
  hantu: [[['leaf', 'flutter', .7, DRY], ['bat', 'cruise', .3, [['#7c3aed'], ['#64748b']]]], [['bat', 'cruise', .6, [['#7c3aed'], ['#64748b']]], ['dot', 'fall', .4, [['#94a3b8']]]], [['flame', 'glow', .7, [['#38bdf8', '#e0f2fe'], ['#a78bfa', '#ede9fe']]], ['ghost', 'rise', .3]], [['leaf', 'gust', 1, DRY]], [['dot', 'blow', .8, [['#94a3b8'], ['#64748b']]], ['ghost', 'blow', .2]], [['bubble', 'rise', 1, [['#65a30d', '#a3e635'], ['#a855f7', '#e9d5ff']]]]],
  // special days, when no big theme is on. Nyepi and the days of remembrance have nothing
  valentine: [[['heart', 'flutter', 1, [['#e11d48', '#fda4af'], [PAL.p, PAL.P]]]]], leap: [[['bubble', 'rise', .6, [['#16a34a', '#bbf7d0']]], ['leaf', 'flutter', .4, GREEN]]], easter: [[['blossom', 'fall', .5, [[PAL.P, PAL.p], [PAL.Y, PAL.w]]], ['petal', 'flutter', .5, [[PAL.P, PAL.p]]]]], aprilfools: [[['bit', 'rise', 1, CONF]]],
  songkran: [[['drop', 'fall', 1, [['#38bdf8', '#e0f2fe']]]]], earthday: [[['leaf', 'flutter', .7, GREEN], ['seed', 'cruise', .3, [['#94a3b8', PAL.g]]]]], waisak: [[['dot', 'glow', 1, WARM]]], muharram: [[['dot', 'glow', 1, WARM]]], musicday: [[['note', 'rise', 1, [['#0d9488'], ['#7c3aed'], ['#e11d48']]]]],
  games: [[['bit', 'flutter', 1, [[PAL.b], [PAL.y], [PAL.k], [PAL.g], [PAL.r]]]]], moonlanding: [[['spark', 'twinkle', 1, [['#94a3b8', PAL.w]]]]], cat: [[['fish', 'fall', 1, [['#94a3b8'], [PAL.o]]]]], moonfest: [[['petal', 'flutter', .6, [['#f59e0b', PAL.Y]]], ['lamp', 'rise', .4, [[PAL.o, PAL.Y]]]]],
  diwali: [[['flame', 'glow', .5, [[PAL.o, PAL.y]]], ['petal', 'flutter', .5, [[PAL.o, PAL.y]]]]], sale11: [[['ticket', 'flutter', 1]]], sale12: [[['ticket', 'flutter', 1]]], isra: [[['dot', 'glow', 1, WARM]]], maulid: [[['petal', 'flutter', 1, [[PAL.p, PAL.P], [PAL.P, PAL.p]]]]],
  ascension: [[['petal', 'cruise', 1, [[PAL.e, PAL.w]]]]], pancasila: [[['leaf', 'flutter', 1, GREEN]]],
};
// the air of one day: the editions of its themes by their share, or that of its special day
export const airOf = (s, ed) => {
  const one = (id, k) => { const l = (AIR[id] || [])[(ed[id] || 1) - 1]; return l ? l.map(([a, m, w, c = [[]], z]) => ({ art: a, how: m, w: w * k, col: c, z, id })) : [] };
  if (s.quiet) return []; // Nyepi and the days of remembrance stay still
  return s.main ? [...one(s.main, s.share), ...(s.second ? one(s.second, 1 - s.share) : [])] : s.special.length ? one(s.special[0], 1) : [];
};
export const THINGS = THING;
// ---------- the special days (season-days.js) in the same form. day: what season-city.js needs for the street
Object.assign(THING, DRAW);
// a picture given as a name alone is one of the big ones if there is one, with colours it is a small one
const col = ([a, b]) => [PAL[a], PAL[b]], one = p => { const [name, a, b] = [].concat(p); return [name, PAL[a], PAL[b]] };
// 'heart flutter rp pP petal fall Pp' to the lists of AIR, each picture with the same share
const airs = t => { const out = []; for (const w of t.split(' ').filter(Boolean)) if (HOWS.has(w)) out.push([out.name, w, 1]); else if (ART[w]) out.name = w; else { const l = out[out.length - 1]; if (w === 'snow') l[3] = SNOW; else (l[3] ||= []).push(col(w)) } return out.map(([a, m, , c]) => [a, m, 1 / out.length, c]) };
const HOWS = new Set(['fall', 'flutter', 'gust', 'blow', 'rain', 'rise', 'glow', 'cruise', 'twinkle']);
for (const [id, l] of Object.entries(DAYS)) {
  NAMES[id] = l.map(x => x[0]);
  LOOKS[id] = l.slice(1).map(([, thing, tone, , talk, log], i) => thing ? { thing: typeof thing === 'string' && THING[thing] ? [THING[thing], PAL] : rowsOf(one(thing)), charms: HANG[id] && HANG[id][i].map(one), day: { tone: tone && [...tone].map(k => PAL[k]), talk: talk && talk.split(' | '), log } } : {});
  if (l[1][3] != null) AIR[id] = [...(AIR[id] || [[]]).slice(0, 1), ...l.slice(1).map(x => airs(x[3]))];
}
