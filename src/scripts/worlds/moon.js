// The Moon mission at luna-1 (run by mission.js): seven days on the surface, a day is a minute. The jobs are bring
// five rock samples to the lander, wipe the dust off the solar panels, build the ice mine in the east crater (or fill
// a tank once it stands), and photograph the Earth from the east rim. Saved in localStorage 'city-moon'. The ice mine
// and the sample depot, once built, stay at the base for later missions.
import mission from './mission.js';
import { ROCK, MINE, ICE, DEPOT, LOOK } from './art.js';

const SPOTS = [170, 420, 640, 1560, 1760, 2050, 2190, 2340]; // where samples can lie; each mission picks five

export default function moon(sc, o) {
  const b = sc.b, nPan = Math.min(Math.max(1, o.worlds.moon || 1), 4), LANDER = b - 80, CRATER = 1880, RIM = 2300;
  let T = {};
  const def = {
    key: 'city-moon', tag: '🌕 luna-1', title: '🌕 Mission luna-1', DAY: 60, DAYS: 7, unit: 'day', SUIT: 90, g: 160, jump: 165,
    rover: { x: b + 290 }, door: b + 25,
    notes: 'When the jobs are done, board the lander to fly home.',
    setup(M) {
      const { P, S } = M;
      const pnl = [...sc.l1.querySelectorAll('.wl-pnl')];
      T = {
        pnl,
        depot: P.add({ x: b - 190, w: 54, html: DEPOT, h: 34, hidden: !S.built.depot }),
        mine: P.add({ x: CRATER, w: 70, html: MINE, h: 70, hidden: !S.built.mine, hold: 2, label: 'fill a tank of ice', act: () => ice(M) }),
        crater: P.add({ x: CRATER, w: 90, html: ICE, h: 18, cls: 'wl-ice', hidden: !!S.built.mine, hold: 3, r: 46, label: 'build the ice mine',
          act: () => { S.built.mine = 1; T.crater.show(false); T.mine.show(true); P.say('⛏️ ice mine built · it stays at luna-1', 2600); ice(M) } }),
        look: P.add({ x: RIM, w: 20, html: LOOK, h: 40, label: 'photograph the Earth', act: () => photo(M) }),
        lander: P.add({ x: LANDER, w: 60, html: '', h: 64, r: 40, label: 'fly home', act: () => M.fly() }),
        rocks: SPOTS.map((x, i) => P.add({ x, w: 16, html: ROCK(i % 2 ? '#a8a29e' : '#9ca3af'), h: 10, cls: 'wl-rk', hidden: true, label: 'pick up the rock',
          act: () => { M.R.got.push(i); M.R.carry++; M.paint(); P.say(`🪨 sample ${M.R.got.length} of 5 · take it to the lander${S.built.depot ? ' or the depot' : ''}`, 2200); M.save() } })),
        pans: pnl.map((el, i) => P.add({ x: parseFloat(el.style.left) + 17, w: 34, html: '', h: 40, hold: 1.5, label: 'wipe the dust off', hidden: true,
          act: () => { M.R.pan[i] = 1; M.paint(); P.say(M.R.pan.every(Boolean) ? '☀️ panels clean · full power at the dome' : '☀️ panel clean', 1800); M.save() } })),
      };
    },
    fresh(M) {
      const pick = SPOTS.map((x, i) => i).sort((a, c) => ((a * 7 + M.S.runs * 3) % 8) - ((c * 7 + M.S.runs * 3) % 8)).slice(0, 5);
      return { rocks: pick, got: [], carry: 0, stored: 0, pan: Array(nPan).fill(0), ice: 0, photo: 0 };
    },
    jobs(M) {
      const R = M.R, np = R.pan.filter(Boolean).length;
      return [
        { ok: R.stored >= 5, hud: `🪨 ${R.stored}/5${R.carry ? ` (+${R.carry})` : ''}`, text: 'bring 5 rock samples to the lander' },
        { ok: np >= nPan, hud: `☀️ ${np}/${nPan}`, text: `wipe the dust off ${nPan > 1 ? `the ${nPan} solar panels` : 'the solar panel'} (hold)` },
        { ok: !!R.ice, hud: `🧊 ${R.ice}/1`, text: M.S.built.mine ? 'fill a tank at the ice mine (hold)' : 'build an ice mine in the east crater (hold)' },
        { ok: !!R.photo, hud: `📷 ${R.photo}/1`, text: 'photograph the Earth from the east rim' },
      ];
    },
    paint(M) {
      const R = M.R;
      T.rocks.forEach((t, i) => { const on = !!R && R.rocks.includes(i) && !R.got.includes(i); t.show(on); t.mk(on) });
      T.pans.forEach((t, i) => { const dusty = !!R && !R.pan[i]; t.show(dusty); t.mk(dusty); T.pnl[i] && T.pnl[i].classList.toggle('wl-dust', dusty) });
      const iceJob = !!R && !R.ice; T.crater.mk(iceJob); T.mine.mk(iceJob); T.mine.el.classList.toggle('wl-run', !!R && !!R.ice);
      T.look.mk(!!R && !R.photo);
      T.lander.show(!!R); T.lander.mk(!!R && M.done());
      T.depot.show(!!M.S.built.depot);
    },
    tick(M, dt, x) {
      const R = M.R, S = M.S;
      if (!R.carry || !(Math.abs(x - LANDER) < 44 || (S.built.depot && Math.abs(x - T.depot.x) < 40))) return;
      R.stored += R.carry; R.carry = 0;
      if (R.stored >= 5 && !S.built.depot) { S.built.depot = 1; M.say('📦 5 samples in · the crew builds a sample depot', 2800) }
      else M.say(`📦 samples stored: ${R.stored} of 5`, 1800);
      M.paint(); M.save();
    },
    reward(M, why, all) { const R = M.R; return R.stored * 8 + Math.round(20 * R.pan.filter(Boolean).length / nPan) + R.ice * 40 + R.photo * 20 + (all && why === 'home' ? 40 : 0) },
    leave: () => null,
    late: () => ({ fly: true, line: 'day 7 is over · the crew flies home' }),
  };
  function ice(M) { if (!M.R) return; M.R.ice = 1; M.paint(); M.say('🧊 a tank of ice for water and oxygen', 2200); M.save() }
  function photo(M) {
    if (!M.R) { M.say('📷 nice view of the Earth', 1600); return }
    if (M.R.photo) { M.say('📷 already got that one', 1400); return }
    M.R.photo = 1; sc.el.classList.add('wl-snap'); setTimeout(() => sc.el.classList.remove('wl-snap'), 450);
    M.say('📷 the Earth from the east rim · photo sent to the city', 2400); M.paint(); M.save();
  }
  return mission(sc, Object.assign({ def }, o));
}
