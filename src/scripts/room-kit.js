// What a yearly theme may do in the 3D room (playground.astro): colour the lights, the view in the window, the rug and the
// bed, put a hat on the robot, set things down, and add one thing the visitor can use. The page hands in its own pieces (X).
// open() gives a theme its own set of tools; its off() puts the room back exactly as it was. The scenes are in season-rooms.js.
import * as THREE from 'three';
import { say, sfx } from './sfx.js';

export default function roomKit(X) {
  const { R, room, M, B, reduce, lite } = X, anims = new Set(), frames = new Set(), lights = new Set(), bits = new Set();
  const shade = () => { R.shadowMap.needsUpdate = true };
  let mood = null, look = null, capT = 0, held = 0;

  // a voxel object (season-kit.js shape), size tall. glow adds a light at night, hang a cord to the wall. Returns how to take it
  // away, with the object itself as .g
  function add(pts, { x, y, z, size, ry = 0, glow, hang, to = room }) {
    const g = new THREE.Group(), m = new THREE.InstancedMesh(new THREE.BoxGeometry(.98, .98, .98), new THREE.MeshStandardMaterial({ roughness: .7 }), pts.length), o = new THREE.Object3D(), c = new THREE.Color();
    const r = [0, 1, 2].map(k => [Math.min(...pts.map(p => p[k])), Math.max(...pts.map(p => p[k]))]), u = size / (r[1][1] - r[1][0] + 1);
    pts.forEach((p, i) => { o.position.set(p[0] - (r[0][0] + r[0][1]) / 2, p[1] - r[1][0] + .5, p[2] - (r[2][0] + r[2][1]) / 2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[3])) });
    m.scale.setScalar(u); m.castShadow = !lite; g.add(m); g.position.set(x, y, z); g.rotation.y = ry;
    if (hang) { B(.02, .3, .02, M('#3f3f46'), 0, size + .15, 0, g); B(Math.max(.1, Math.abs(-6 - x)), .03, .03, M('#3f3f46'), (-6 - x) / 2, size + .3, 0, g) }
    let l = null; if (glow) { l = new THREE.PointLight(glow, 0, 5, 1.5); l.position.set(.3, size / 2, .3); g.add(l); lights.add(l); l.intensity = X.night() ? 6 : 1 }
    to.add(g); shade();
    const off = () => { to.remove(g); lights.delete(l); m.geometry.dispose(); m.material.dispose(); shade() }; off.g = g; return off;
  }

  // day and night (setNight calls this last): the theme's colours over the room's own
  const fc = new THREE.Color();
  function paint(on) {
    lights.forEach(l => { l.intensity = on ? 6 : 1 });
    if (mood) { if (mood.air) X.hemi.color.lerp(fc.set(mood.air), on ? .45 : .22); if (mood.lamp) { X.fill.color.set(mood.lamp); if (!on) X.fill.intensity = 1.6 } if (mood.fairy) X.fairy.forEach((f, i) => f.material.color.set(mood.fairy[i % mood.fairy.length])) }
    if (look) { X.stars.visible = X.moon.visible = false; look.t = 9 }
    shade();
  }

  // every frame, from the page's loop
  function frame(dt, t) {
    for (const a of [...anims]) { a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); a.f(k); if (k === 1) { anims.delete(a); a.done() } }
    for (const b of [...bits]) { b.t += dt; b.step(dt); if (b.t > 1.7) { bits.delete(b); b.off() } }
    frames.forEach(f => f(dt, t));
    if (look && (look.t += dt) > (reduce ? 1e9 : lite ? .2 : .11)) { look.t = 0; look.draw(look.g, 288, 180, t, X.night()); look.tex.needsUpdate = true }
    if (!lite && (anims.size || bits.size)) shade();
  }

  const cap = document.createElement('div'); cap.className = 'pg-say'; cap.setAttribute('role', 'status'); document.body.append(cap);

  function open() {
    const offs = [], ts = new Set(); let gone = false;
    const keep = f => { offs.push(f); return f };
    const k = {
      reduce, lite, room, night: X.night, setNight: X.setNight, me: X.P, yaw: X.yaw, keep, wave: X.wave, gone: () => gone,
      add(pts, o) { const off = add(pts, o); keep(off); if (o.block) k.block(o.x, o.z, ...[].concat(o.block)); return off.g },
      mesh(geo, color, x, y, z, to = room, o) { const m = X.mesh(geo, M(color, .7, o), x, y, z, to); keep(() => { to.remove(m); geo.dispose(); shade() }); shade(); return m },
      box: (w, h, d, color, x, y, z, to) => k.mesh(new THREE.BoxGeometry(w, h, d), color, x, y, z, to),
      ball: (r, color, x, y, z, to) => k.mesh(new THREE.SphereGeometry(r, 16, 12), color, x, y, z, to),
      tube: (r, h, color, x, y, z, to, r2 = r) => k.mesh(new THREE.CylinderGeometry(r, r2, h, 20), color, x, y, z, to),
      group(x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); room.add(g); keep(() => room.remove(g)); return g },
      light(color, x, y, z, n = 6) { const l = new THREE.PointLight(color, n, 5, 1.5); l.position.set(x, y, z); room.add(l); keep(() => room.remove(l)); return l },
      // where Adam can't walk: half the width and depth
      block(x, z, w = .3, d = w) { const b = [x - w, z - d, x + w, z + d]; X.BOX.push(b); keep(() => X.BOX.splice(X.BOX.indexOf(b), 1)) },
      hat(pts, size = .2, y = .08) { return k.add(pts, { x: 0, y, z: 0, size, to: X.botHat }) },
      mood(m) { mood = m; X.setNight(X.night()); keep(() => { mood = null; X.fill.color.set(0xffc98a); X.setNight(X.night()) }) },
      bed(color) { const was = X.quilt.material; X.quilt.material = M(color, .85); keep(() => { X.quilt.material = was }) },
      rug(draw) {
        const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); draw(g);
        const t = new THREE.CanvasTexture(c), was = X.rug.material.map; t.colorSpace = THREE.SRGBColorSpace; X.rug.material.map = t; keep(() => { X.rug.material.map = was; t.dispose() });
      },
      // what is outside: draw(g, w, h, t, night) on a small canvas, a few times a second
      window(draw) {
        const c = document.createElement('canvas'); c.width = 288; c.height = 180; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
        const m = X.mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 2, 1.95, -4.965, room, false);
        look = { g: c.getContext('2d'), tex, draw, t: 0 }; draw(look.g, 288, 180, 0, X.night()); tex.needsUpdate = true; X.stars.visible = X.moon.visible = false;
        keep(() => { look = null; room.remove(m); m.geometry.dispose(); m.material.dispose(); tex.dispose(); X.stars.visible = X.moon.visible = X.night() });
      },
      peek() { if (look) { look.draw(look.g, 288, 180, performance.now() / 1000, X.night()); look.tex.needsUpdate = true } },
      // the thing to use, with E, a tap, or its button in the row at the bottom. at: where Adam stands; tag: where its label floats
      use(o) { const s = X.station({ key: 'szn', ...o }); (o.parts || []).forEach(g => { g.traverse(n => { n.userData.st = s.key }); X.pick.push(g) }); keep(() => { s.drop(); (o.parts || []).forEach(g => X.pick.splice(X.pick.indexOf(g), 1)) }); return s },
      // end: the last line of a game. It stays for a moment, also when the visitor presses on
      say(text, ms = 3200, end) { const n = performance.now(); if (n < held && !end) return; held = end ? n + 3500 : 0; cap.textContent = text; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => cap.classList.remove('on'), ms) },
      snd: (n, ...a) => { if (!X.muted()) say(sfx[n], ...a) },
      anim: (ms, f) => new Promise(done => { if (gone) return; if (reduce) { f(1); k.later(done, Math.min(ms, 250)); return } const a = { t: 0, ms, f, done }; anims.add(a); keep(() => anims.delete(a)) }),
      wait: ms => new Promise(f => k.later(f, ms)),
      later(f, ms) { const t = setTimeout(() => { ts.delete(t); if (!gone) f() }, ms); ts.add(t); return t },
      tick(f) { frames.add(f); keep(() => frames.delete(f)); return () => frames.delete(f) },
      focus(x, y, z, ms) { X.focus(x, y, z); k.later(() => X.focus(), ms) },
      // Adam's torch: aim() follows where they look
      beam() {
        const l = new THREE.SpotLight(0xfff1c1, 0, 6, .5, .5, .8), o = new THREE.Object3D(); l.target = o; room.add(l, o); keep(() => room.remove(l, o)); let on = false;
        const was = [X.fill, X.hemi, X.windowLight].map(q => [q, 0]);
        return { on(v) { on = v; l.intensity = v ? 46 : 0; if (v) was.forEach(w => { w[1] = w[0].intensity; w[0].intensity *= .28 }) }, aim() { if (!on) return; const a = X.yaw(); l.position.set(X.P.x + Math.sin(a) * .2, 1.2, X.P.z + Math.cos(a) * .2); o.position.set(X.P.x + Math.sin(a) * 2.6, .4, X.P.z + Math.cos(a) * 2.6) } };
      },
      // small paper bits flying up from a place
      burst(x, y, z, colors, n = 46) {
        if (reduce) return; n = lite ? n >> 1 : n;
        const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.055, .055, .02), new THREE.MeshBasicMaterial(), n), o = new THREE.Object3D(), c = new THREE.Color(), p = Array.from({ length: n }, (_, i) => { m.setColorAt(i, c.set(colors[i % colors.length])); return [x, y, z, (Math.random() - .5) * 3, 2 + Math.random() * 2.6, (Math.random() - .5) * 3, Math.random() * 6] });
        m.frustumCulled = false; room.add(m);
        const step = dt => { p.forEach((q, i) => { q[4] -= 5.5 * dt; for (let a = 0; a < 3; a++) q[a] += q[a + 3] * dt; q[1] = Math.max(.02, q[1]); q[6] += dt * 7; o.position.set(q[0], q[1], q[2]); o.rotation.set(q[6], q[6] * .7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.instanceMatrix.needsUpdate = true };
        step(0); const b = { t: 0, step, off() { room.remove(m); m.geometry.dispose(); m.material.dispose() } }; bits.add(b); keep(() => { if (bits.delete(b)) b.off() });
      },
      // somebody else in the room, built like Adam in other clothes; to(x, z) walks them there
      person(o, x, z) {
        const a = X.person(o), g = a.g; g.position.set(x, 0, z); room.add(g); keep(() => room.remove(g));
        return { g, a, face(X1, Z1) { g.rotation.y = Math.atan2(X1 - g.position.x, Z1 - g.position.z) },
          to(X1, Z1, v = 2.2) { const x0 = g.position.x, z0 = g.position.z, d = Math.hypot(X1 - x0, Z1 - z0); g.rotation.y = Math.atan2(X1 - x0, Z1 - z0);
            return k.anim(d / v * 1000, q => { g.position.set(x0 + (X1 - x0) * q, 0, z0 + (Z1 - z0) * q); const s = q < 1 ? Math.sin(q * d * 4) * .6 : 0; a.legL.rotation.x = s; a.legR.rotation.x = -s; a.armL.rotation.x = -s; a.armR.rotation.x = s }) } };
      },
      off() { gone = true; held = 0; ts.forEach(clearTimeout); cap.classList.remove('on'); X.focus(); offs.splice(0).reverse().forEach(f => { try { f() } catch {} }); shade() },
    };
    return k;
  }
  // count(): how many objects are in the room, for the tests
  return { add, open, paint, frame, count: () => { let n = 0; room.traverse(() => n++); return n }, busy: () => anims.size + bits.size > 0, lights };
}
