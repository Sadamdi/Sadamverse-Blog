// The Mars mission at mars-1 (run by mission.js): ten sols, a sol is a minute and a half, gravity about twice the
// Moon's. The jobs are drill four rock cores and bring them to the ascent vehicle, set up (or later harvest) the
// greenhouse, start (or later check) the oxygen machine, and fill the ascent vehicle's tank, which the oxygen machine
// does by itself over about four sols once it runs. Every two sols a message from the city reaches the dish, minutes
// late, like real radio from Mars. If the tank is not full when sol 10 ends, the crew waits for it safely and comes
// home on a partial mission. Saved in localStorage 'city-mars'; the greenhouse and the oxygen machine stay built.
import mission from './mission.js';
import { CORE, GREEN, OXY } from './art.js';

const SPOTS = [200, 470, 720, 1560, 1820, 2080, 2300]; // rock outcrops; each mission drills four of them
const MSG = [
  'the rack in the server room is running cool today',
  'a new crew rocket is being stacked at the spaceport',
  'the mayor says hi, and asks you to bring back something red',
  'the Moon crew sent their photo of the Earth, it is on the plaza screen',
  'the city has a new tower since you left',
  'storm season on Mars? stay near the hab, says mission control',
];

export default function mars(sc, o) {
  const b = sc.b, MAV = b - 80, OX = b - 220, GH = b + 240, DISH = b + 114;
  let T = {};
  const def = {
    key: 'city-mars', tag: '🔴 mars-1', title: '🔴 Mission mars-1', DAY: 90, DAYS: 10, unit: 'sol', SUIT: 120, g: 360, jump: 230,
    rover: { x: b + 340, body: '#f1f5f9', dust: '#c2410c' }, door: b + 28,
    notes: 'Fill the ascent vehicle (the MAV) and board it to fly home; it only lifts off with a full tank.',
    setup(M) {
      const { P, S } = M;
      T = {
        mav: P.add({ x: MAV, w: 60, html: '', h: 64, r: 40, label: 'board the MAV', act: () => M.fly() }),
        oxy: P.add({ x: OX, w: 48, html: OXY, h: 34, hold: 3, label: 'start the oxygen machine', act: () => {
          if (!S.built.oxy) { S.built.oxy = 1; M.say('💨 oxygen machine running · it also makes fuel for the MAV', 2800) } else M.say('💨 oxygen machine checked · all good', 2000);
          M.R.oxy = 1; M.paint(); M.save() } }),
        gh: P.add({ x: GH, w: 70, html: GREEN(!!S.built.gh), h: 40, hold: 3, label: 'set up the greenhouse', act: () => {
          if (!S.built.gh) { S.built.gh = 1; T.gh.el.firstElementChild.outerHTML = GREEN(true); M.say('🌱 greenhouse up · potatoes planted', 2600) } else M.say('🥔 harvest in · fresh food for the crew', 2200);
          M.R.gh = 1; M.paint(); M.save() } }),
        dish: P.add({ x: DISH, w: 36, html: '', h: 50, label: 'read the message', hidden: true, act: () => read(M) }),
        cores: SPOTS.map((x, i) => P.add({ x, w: 34, html: CORE, h: 20, cls: 'wl-core', hold: 1.5, label: 'drill a rock core',
          act: () => { M.R.got.push(i); M.R.carry++; M.paint(); M.say(`🧪 core ${M.R.got.length} of 4 · take it to the MAV`, 2200); M.save() } })),
      };
      // the outcrops always stand; only the ones picked for this mission can be drilled
      T.cores.forEach(t => { t.act0 = t.act; t.act = null });
    },
    fresh(M) {
      const pick = SPOTS.map((x, i) => i).sort((a, c) => ((a * 5 + M.S.runs * 2) % 7) - ((c * 5 + M.S.runs * 2) % 7)).slice(0, 4);
      return { cores: pick, got: [], carry: 0, stored: 0, gh: 0, oxy: 0, fuel: 0, msg: 0, read: 0 };
    },
    jobs(M) {
      const R = M.R, S = M.S;
      return [
        { ok: R.stored >= 4, hud: `🧪 ${R.stored}/4${R.carry ? ` (+${R.carry})` : ''}`, text: 'drill 4 rock cores (hold) and bring them to the MAV' },
        { ok: !!R.gh, hud: `🌱 ${R.gh}/1`, text: S.built.gh ? 'harvest the greenhouse (hold)' : 'set up the greenhouse east of the hab (hold)' },
        { ok: !!R.oxy, hud: `💨 ${R.oxy}/1`, text: S.built.oxy ? 'check the oxygen machine (hold)' : 'start the oxygen machine west of the MAV (hold)' },
        { ok: R.fuel >= 100, hud: `⛽ ${Math.floor(R.fuel)}%`, text: 'fill the MAV tank (the oxygen machine does it over about 4 sols)' },
      ];
    },
    paint(M) {
      const R = M.R, S = M.S;
      T.cores.forEach((t, i) => { const on = !!R && R.cores.includes(i) && !R.got.includes(i); t.mk(on); t.act = on ? t.act0 : null; t.el.classList.toggle('wl-drilled', !!R && R.got.includes(i)) });
      T.oxy.label = S.built.oxy ? 'check the oxygen machine' : 'start the oxygen machine'; T.oxy.hold = S.built.oxy ? 1 : 3; T.oxy.mk(!!R && !R.oxy); T.oxy.el.classList.toggle('wl-off', !S.built.oxy && !(R && R.oxy));
      T.gh.label = S.built.gh ? 'harvest the greenhouse' : 'set up the greenhouse'; T.gh.hold = S.built.gh ? 2 : 3; T.gh.mk(!!R && !R.gh);
      T.mav.show(!!R); T.mav.mk(!!R && M.done());
      const mail = !!R && R.msg > R.read; T.dish.show(mail); T.dish.mk(mail);
    },
    tick(M, dt, x) {
      const R = M.R;
      if (R.oxy && R.fuel < 100) { R.fuel = Math.min(100, R.fuel + 100 / (4 * 90) * dt); if (R.fuel >= 100) { M.say('⛽ the MAV tank is full', 2400); M.paint() } }
      // a message every two sols, as long as there are messages left
      const due = Math.min(MSG.length, Math.floor(R.t / 180)); if (due > R.msg) { R.msg = due; M.say('📡 a message from the city reached the dish', 2400); M.paint() }
      if (R.carry && Math.abs(x - MAV) < 44) { R.stored += R.carry; R.carry = 0; M.say(`📦 cores in the MAV: ${R.stored} of 4`, 1800); M.paint(); M.save() }
    },
    reward(M, why, all) { const R = M.R; return (R.stored * 10 + R.gh * 30 + R.oxy * 30 + Math.round(R.fuel / 100 * 30) + R.read * 5 + (all && why === 'home' ? 60 : 0)) * (R.fuel >= 100 ? 1 : .5) },
    leave: M => M.R.fuel >= 100 ? null : M.R.oxy ? `⛽ the MAV only lifts off with a full tank (now ${Math.floor(M.R.fuel)}%)` : '⛽ the MAV tank is empty · start the oxygen machine to make fuel',
    late: M => ({ fly: true, line: M.R.fuel >= 100 ? 'sol 10 is over · the crew flies home' : 'sol 10 is over · the crew waited safely for a full tank, then flew home (partial mission)' }),
  };
  function read(M) {
    const R = M.R; if (!R || R.read >= R.msg) return;
    const m = MSG[R.read], late = 4 + ((R.read * 7 + M.S.runs * 5) % 19);
    R.read++; M.say(`📡 sent ${late} minutes ago from Sadamverse: "${m}"`, 4200); M.paint(); M.save();
  }
  return mission(sc, Object.assign({ def }, o));
}
