// The Moon mission at luna-1 (run by mission.js): seven days on the surface, a day is a minute. The jobs are bring
// five rock samples to the lander, wipe the dust off the solar panels, build the ice mine in the east crater (or fill
// a tank once it stands), and photograph the Earth from the east rim. Saved in localStorage 'city-moon'. The ice mine
// and the sample depot, once built, stay at the base for later missions.
//
// Lunar night (an event, at most once a mission): the base goes dark and runs on its batteries. Switch off the spare
// gear at the power box to make them last, and turn on the floodlights; if the base still has power at sunrise, the
// crew gets a bonus. If the batteries run flat nobody is hurt, the suits just charge slowly at the door until dawn.
import mission from './mission.js';
import { ROCK, MINE, ICE, DEPOT, LOOK, CRATE, FLOOD, PBOX } from './art.js';

const SPOTS = [170, 420, 640, 1560, 1760, 2050, 2190, 2340]; // where samples can lie; each mission picks five

export default function moon(sc, o) {
  const b = sc.b, nPan = Math.min(Math.max(1, o.worlds.moon || 1), 4), LANDER = b - 80, CRATER = 1880, RIM = 2300;
  let T = {};
  const def = {
    key: 'city-moon', tag: '🌕 luna-1', title: '🌕 Mission luna-1', DAY: 60, DAYS: 7, unit: 'day', SUIT: 90, g: 160, jump: 165,
    rover: { x: b + 290 }, door: b + 25, mates: [b - 150, b + 246],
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
        crate: P.add({ x: 300, w: 30, html: CRATE, h: 40, cls: 'wl-crate', hidden: true, label: 'pick up the supplies',
          act: () => { if (!M.R) return; M.R.bat = 100; M.bonus(15); M.say('📦 supplies in · suit battery full (+15)', 2400); M.end() } }),
        look: P.add({ x: RIM, w: 20, html: LOOK, h: 40, label: 'photograph the Earth', act: () => photo(M) }),
        flood: P.add({ x: b - 40, w: 14, html: FLOOD, h: 52, cls: 'wl-mast', hold: 1, label: 'turn on the floodlights', act: null }),
        box: P.add({ x: b - 2, w: 14, html: PBOX, h: 18, cls: 'wl-box', hold: 1.5, label: 'switch off the spare gear', act: null }),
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
      const n = R.carry; R.stored += n; R.carry = 0; let f = ''; for (let i = 0; i < n; i++) f = M.note() || f;
      if (R.stored >= 5 && !S.built.depot) { S.built.depot = 1; M.say('📦 5 samples in · the crew builds a sample depot' + f, 4200) }
      else M.say(`📦 samples stored: ${R.stored} of 5` + f, f ? 4200 : 1800);
      M.paint(); M.save();
    },
    reward(M, why, all) { const R = M.R; return R.stored * 8 + Math.round(20 * R.pan.filter(Boolean).length / nPan) + R.ice * 40 + R.photo * 20 + (all && why === 'home' ? 40 : 0) },
    events: [
      // no air, so nothing blocks the Sun's particles: the crew waits inside until it passes
      { k: 'sun', p: .2, dur: 24, storm: 1, start(M, again) { M.drain = 4; if (!again) M.say('☀️ solar storm warning · get inside the base, the suit drains 4× faster', 3600) },
        end(M, quiet) { if (!quiet) M.say('☀️ the solar storm has passed', 2000) } },
      // a speck of dust at many km/s: it pits a panel, which needs a wipe again
      { k: 'met', p: .15, start(M) {
        const R = M.R, ok = R.pan.map((v, i) => v ? i : -1).filter(i => i >= 0);
        streak(); if (ok.length) { R.pan[ok[ok.length - 1]] = 0; M.say('☄️ a micrometeorite pitted a solar panel · wipe it again', 3000) } else M.say('☄️ a micrometeorite hit the ground near the base', 2400);
        M.end() } },
      { k: 'quake', p: .1, dur: 3, start(M, again) { if (!again) { M.bonus(10); M.say('〰️ moonquake · the seismometer caught it (+10 for the science team)', 3200) } } },
      // a supply lander puts a crate down with its rockets; picking it up fills the suit battery
      { k: 'cargo', p: .15, dur: 90, start(M, again) {
        const x = M.R.ev.x || (M.R.ev.x = [300, 760, 1520, 2120][Math.floor(Math.random() * 4)]);
        T.crate.move(x); T.crate.show(true); T.crate.mk(true); T.crate.el.classList.toggle('wl-drop', !again && !M.reduce);
        if (!again) M.say(`📦 a cargo lander dropped supplies ${x < b ? 'west' : 'east'} of the base`, 3000) },
        end(M) { T.crate.show(false) } },
      // the Earth rises over the hills (the camera's slow trip around the Moon, sped up): a photo from the rim is a bonus
      // lunar night: the Sun sets for a while (in real life two weeks, here less than a day). The base runs on batteries
      { k: 'night', p: .15, dur: 50, ok: M => !M.R.night,
        hud: M => { const n = M.R.nt || {}; return `<b class="${n.pw <= 25 ? 'wl-low' : ''}">🏠 ${Math.ceil(n.pw || 0)}%</b>` },
        start(M, again) {
          const R = M.R; if (!again || !R.nt) { R.night = 1; R.nt = { pw: 100, off: 0, lit: 0 } }
          T.box.act = () => { R.nt.off = 1; T.box.act = null; T.box.mk(false); T.box.el.classList.add('wl-saved'); M.say(M.cs(2, '🔌 spare gear off · the batteries will last much longer'), 2600); M.paint(); M.save() };
          T.flood.act = () => { R.nt.lit = 1; T.flood.act = null; T.flood.mk(false); sc.el.classList.add('wl-lit'); M.say('💡 floodlights on · you can see the base again', 2400); M.paint(); M.save() };
          if (R.nt.off) { T.box.act = null; T.box.el.classList.add('wl-saved') } else T.box.mk(true);
          if (R.nt.lit) { T.flood.act = null; sc.el.classList.add('wl-lit') } else T.flood.mk(true);
          if (R.nt.pw <= 0) M.chg = .35;
          if (!again) M.say(M.cs(2, '🌑 lunar night is falling · the base runs on batteries now. Switch off the spare gear at the power box and turn on the floodlights'), 4600);
        },
        tick(M, dt) {
          const n = M.R.nt; if (!n || n.pw <= 0) return;
          n.pw = Math.max(0, n.pw - (n.off ? .9 : 2.2) * (n.lit ? 1.15 : 1) * dt);
          if (n.pw <= 0) { M.chg = .35; M.say(M.cs(2, '🔋 the base batteries are flat · heaters only now, suits charge slowly at the door'), 3800) }
          else if (n.pw <= 25 && !n.warn) { n.warn = 1; M.say(M.cs(2, `🔋 base batteries at 25%${n.off ? '' : ' · switch off the spare gear!'}`), 3000) }
        },
        end(M, quiet) {
          T.box.act = T.flood.act = null; T.box.mk(false); T.flood.mk(false); T.box.el.classList.remove('wl-saved'); sc.el.classList.remove('wl-lit');
          const n = M.R && M.R.nt; if (!n || quiet) return;
          if (n.pw > 0 && n.lit) { M.bonus(20); M.ach('night'); M.say(M.cs(1, `☀️ sunrise · luna-1 made it through the night with ${Math.ceil(n.pw)}% left (+20)`), 3600) }
          else if (n.pw > 0) M.say(M.cs(1, '☀️ sunrise · the base made it, though we walked around in the dark'), 3200);
          else M.say(M.cs(1, '☀️ sunrise · the panels wake the base up again'), 3000);
        } },
      { k: 'rise', p: .15, dur: 40, ok: M => !M.R.rose, start(M, again) { if (!again) M.say('🌍 earthrise · photograph it from the east rim', 3200) } },
    ],
    talk(M, i) {
      const n = M.R && M.R.nt; if (M.evk() !== 'night' || !n) return '';
      return !n.off ? 'the power box is on the west wall of the dome, switch off the spare gear there' : !n.lit ? 'the floodlight mast stands between the lander and the dome' : 'we just wait for the sunrise now';
    },
    sci: M => M.R.stored + M.R.ice,
    leave: () => null,
    late: () => ({ fly: true, line: 'day 7 is over · the crew flies home' }),
  };
  function streak() { if (o.reduce) return; const m = document.createElement('i'); m.className = 'wl-met'; sc.el.appendChild(m); setTimeout(() => m.remove(), 1200) }
  function ice(M) { if (!M.R) return; M.R.ice = 1; M.paint(); M.say('🧊 a tank of ice for water and oxygen', 2200); M.save() }
  function photo(M) {
    if (!M.R) { M.say('📷 nice view of the Earth', 1600); return }
    if (M.R.photo && M.evk() !== 'rise') { M.say('📷 already got that one', 1400); return }
    if (M.evk() === 'rise') { M.R.rose = 1; M.bonus(20); M.ach('rise'); M.say('📷 earthrise from the east rim · sent to the city (+20)', 3000); if (!M.R.photo) M.R.photo = 1; sc.el.classList.add('wl-snap'); setTimeout(() => sc.el.classList.remove('wl-snap'), 450); M.paint(); M.save(); return }
    M.R.photo = 1; sc.el.classList.add('wl-snap'); setTimeout(() => sc.el.classList.remove('wl-snap'), 450);
    M.say('📷 the Earth from the east rim · photo sent to the city', 2400); M.paint(); M.save();
  }
  return mission(sc, Object.assign({ def }, o));
}
