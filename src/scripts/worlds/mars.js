// The Mars mission at mars-1 (run by mission.js): ten sols, a sol is a minute and a half, gravity about twice the
// Moon's. The jobs are drill four rock cores and bring them to the ascent vehicle, set up (or later harvest) the
// greenhouse, start (or later check) the oxygen machine, and fill the ascent vehicle's tank, which the oxygen machine
// does by itself over about four sols once it runs. Every two sols a message from the city reaches the dish, minutes
// late, like real radio from Mars. If the tank is not full when sol 10 ends, the crew waits for it safely and comes
// home on a partial mission. Saved in localStorage 'city-mars'; the greenhouse and the oxygen machine stay built.
import mission from './mission.js';
import { CORE, GREEN, OXY, DEVIL, TUBE } from './art.js';
import { W } from './scene.js';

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
    rover: { x: b + 340, body: '#f1f5f9', dust: '#c2410c' }, door: b + 28, mates: [b - 160, b + 188],
    notes: 'Fill the ascent vehicle (the MAV) and board it to fly home; it only lifts off with a full tank.',
    setup(M) {
      const { P, S } = M;
      T = {
        mav: P.add({ x: MAV, w: 60, html: '', h: 64, r: 40, label: 'board the MAV', act: () => M.fly() }),
        oxy: P.add({ x: OX, w: 48, html: OXY, h: 34, hold: 3, label: 'start the oxygen machine', act: () => {
          if (!S.built.oxy) { S.built.oxy = 1; M.say('💨 oxygen machine running · it also makes fuel for the MAV', 2800) } else M.say('💨 oxygen machine checked · all good', 2000);
          M.R.oxy = 1; M.paint(); M.save() } }),
        gh: P.add({ x: GH, w: 70, html: GREEN(!!S.built.gh), h: 40, hold: 3, label: 'set up the greenhouse', act: () => {
          if (M.R && M.R.fault) { M.R.fault = 0; M.say('🌡️ heater fixed · the plants are warm again', 2400); M.end(); return }
          if (!S.built.gh) { S.built.gh = 1; T.gh.el.firstElementChild.outerHTML = GREEN(true); M.say('🌱 greenhouse up · potatoes planted', 2600) } else M.say('🥔 harvest in · fresh food for the crew', 2200);
          M.R.gh = 1; M.paint(); M.save() } }),
        cave: P.add({ x: 2330, w: 46, html: TUBE, h: 26, cls: 'wl-tube', hidden: true, hold: 2.5, label: 'sample the cave ice',
          act: () => { if (!M.R) return; M.R.cave = 1; M.bonus(15); M.say('🧊 ice sample from the lava tube · it goes to the ISS (+15)', 3000); M.end() } }),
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
        { ok: !!R.gh && !R.fault, hud: `🌱 ${R.gh && !R.fault ? 1 : 0}/1`, text: R.fault ? 'fix the greenhouse heater (hold)' : S.built.gh ? 'harvest the greenhouse (hold)' : 'set up the greenhouse east of the hab (hold)' },
        { ok: !!R.oxy, hud: `💨 ${R.oxy}/1`, text: S.built.oxy ? 'check the oxygen machine (hold)' : 'start the oxygen machine west of the MAV (hold)' },
        { ok: R.fuel >= 100, hud: `⛽ ${Math.floor(R.fuel)}%`, text: 'fill the MAV tank (the oxygen machine does it over about 4 sols)' },
      ];
    },
    paint(M) {
      const R = M.R, S = M.S;
      T.cores.forEach((t, i) => { const on = !!R && R.cores.includes(i) && !R.got.includes(i); t.mk(on); t.act = on ? t.act0 : null; t.el.classList.toggle('wl-drilled', !!R && R.got.includes(i)) });
      T.oxy.label = S.built.oxy ? 'check the oxygen machine' : 'start the oxygen machine'; T.oxy.hold = S.built.oxy ? 1 : 3; T.oxy.mk(!!R && !R.oxy); T.oxy.el.classList.toggle('wl-off', !S.built.oxy && !(R && R.oxy));
      const flt = !!R && !!R.fault;
      T.gh.label = flt ? 'fix the greenhouse heater' : S.built.gh ? 'harvest the greenhouse' : 'set up the greenhouse'; T.gh.hold = flt ? 2 : S.built.gh ? 2 : 3; T.gh.mk(!!R && (!R.gh || flt)); T.gh.el.classList.toggle('wl-cold', flt);
      T.mav.show(!!R); T.mav.mk(!!R && M.done());
      const mail = !!R && R.msg > R.read; T.dish.show(mail); T.dish.mk(mail);
    },
    tick(M, dt, x) {
      const R = M.R;
      if (R.oxy && R.fuel < 100) { R.fuel = Math.min(100, R.fuel + 100 / (4 * 90) * dt * (M.evk() === 'dust' ? .5 : 1)); if (R.fuel >= 100) { M.say('⛽ the MAV tank is full', 2400); M.paint() } }
      // a message every two sols, as long as there are messages left
      const due = Math.min(MSG.length, Math.floor(R.t / 180)); if (due > R.msg) { R.msg = due; M.say('📡 a message from the city reached the dish', 2400); M.paint() }
      if (R.carry && Math.abs(x - MAV) < 44) { const n = R.carry; R.stored += n; R.carry = 0; let f = ''; for (let i = 0; i < n; i++) f = M.note() || f; M.say(`📦 cores in the MAV: ${R.stored} of 4` + f, f ? 4200 : 1800); M.paint(); M.save() }
    },
    reward(M, why, all) { const R = M.R; return (R.stored * 10 + R.gh * 30 + R.oxy * 30 + Math.round(R.fuel / 100 * 30) + R.read * 5 + (all && why === 'home' ? 60 : 0)) * (R.fuel >= 100 ? 1 : .5) },
    events: [
      // a regional dust storm: the sky goes orange, walking is slow, the suit works harder, and the oxygen machine,
      // short of solar power, makes fuel at half speed
      { k: 'dust', p: .2, dur: 45, storm: 1, start(M, again) { M.drain = 1.6; M.P.st.mul = .6; if (!again) M.say(M.cs(1, '🌪️ dust storm coming · slow going outside, and the MAV fills at half speed'), 3600) },
        end(M, quiet) { if (!quiet) M.say('🌤️ the dust storm is over', 2000) } },
      // a dust devil crosses the plain; if it passes over you, it blows the dust off your suit and its panel
      { k: 'devil', p: .2, dur: 16, start(M, again) {
        const R = M.R, from = R.ev.from || (R.ev.from = Math.random() < .5 ? 'w' : 'e');
        dv.x = R.ev.dx || (from === 'w' ? 60 : W - 60); dv.v = from === 'w' ? 140 : -140; dv.hit = !!R.ev.hit; dv.el.hidden = false; dv.paint();
        if (!again) M.say(`🌀 a dust devil is crossing from the ${from === 'w' ? 'west' : 'east'}`, 2600) },
        tick(M, dt) { const R = M.R; dv.x += dv.v * dt; R.ev.dx = dv.x; dv.paint();
          if (!R.ev.hit && Math.abs(dv.x - M.P.x()) < 30) { R.ev.hit = 1; R.bat = Math.min(100, R.bat + 20); M.bonus(5); M.say('🌀 the dust devil cleaned your suit\'s solar panel · +20% battery (+5)', 2800) }
          if (dv.x < -80 || dv.x > W + 80) M.end() },
        end() { dv.el.hidden = true } },
      // a wheel motor fails: the rover needs a repair before it drives again
      { k: 'rover', p: .15, ok: M => !!M.P.rover, start(M, again) {
        const rv = M.P.rover; if (M.P.ride()) rv.act(); rv.act1 = rv.act1 || rv.act; rv.label = 'fix the rover wheel'; rv.hold = 2; rv.mk(true); rv.el.classList.add('wl-broke');
        rv.act = () => { M.say('🔧 rover fixed · ready to drive', 2200); M.end() };
        if (!again) M.say(M.cs(3, '🔧 a rover wheel motor failed · fix it before you drive'), 3200) },
        end(M) { const rv = M.P.rover; rv.act = rv.act1; rv.label = 'drive the rover'; rv.hold = 0; rv.mk(false); rv.el.classList.remove('wl-broke') } },
      // the greenhouse heater trips at night: the job is open again until someone fixes it
      { k: 'heat', p: .15, ok: M => !!M.R.gh, start(M, again) { M.R.fault = 1; if (!again) M.say(M.cs(2, '🌡️ the greenhouse heater tripped · fix it before my plants freeze'), 3200) },
        end(M) { M.R && (M.R.fault = 0) } },
      // orbital radar finds ice in a lava tube in the east hills: a sample of it goes to the ISS
      { k: 'cave', p: .15, dur: 150, ok: M => !M.R.cave, start(M, again) { T.cave.show(true); T.cave.mk(true); if (!again) M.say('🧊 radar found ice in a lava tube far to the east · take a sample', 3400) },
        end(M) { T.cave.show(false) } },
    ],
    sci: M => M.R.stored + (M.R.cave ? 2 : 0),
    leave: M => M.R.fuel >= 100 ? null : M.R.oxy ? `⛽ the MAV only lifts off with a full tank (now ${Math.floor(M.R.fuel)}%)` : '⛽ the MAV tank is empty · start the oxygen machine to make fuel',
    late: M => ({ fly: true, line: M.R.fuel >= 100 ? 'sol 10 is over · the crew flies home' : 'sol 10 is over · the crew waited safely for a full tank, then flew home (partial mission)' }),
  };
  // the dust devil lives on the ground layer and moves with the world
  const dv = { x: 0, v: 0, el: document.createElement('div') };
  dv.el.className = 'wl-o wl-devil'; dv.el.hidden = true; dv.el.innerHTML = DEVIL; sc.l1.appendChild(dv.el);
  dv.paint = () => { dv.el.style.left = (dv.x - 20) + 'px' };
  function read(M) {
    const R = M.R; if (!R || R.read >= R.msg) return;
    const m = MSG[R.read], late = 4 + ((R.read * 7 + M.S.runs * 5) % 19);
    R.read++; M.say(`📡 sent ${late} minutes ago from Sadamverse: "${m}"`, 4200); M.paint(); M.save();
  }
  return mission(sc, Object.assign({ def }, o));
}
