// Draws the section stickers (src/assets/stickers/*.webp) from the voxel objects in src/scripts/voxel-shapes.js:
// one light, one camera angle, a white die-cut edge. Run it after changing a shape, and commit the pictures.
//   npm run dev                                  (in another terminal)
//   node tools/build_stickers.mjs [http://localhost:4321]
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2] || 'http://localhost:4321', out = 'src/assets/stickers';
const TURN = { rack: -.6, desk: -.6, floppy: -.45, printer: -.55, mail: .5, mug: -.5 };
const H = 340, PAD = 40; // the longest side of a finished sticker, and the room for the white edge

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage();
await page.goto(base + '/playground.html');
for (const [name, turn] of Object.entries(TURN)) {
  const url = await page.evaluate(async ([name, turn]) => {
    const THREE = await import('/node_modules/three/build/three.module.js'), { SHAPES } = await import('/src/scripts/voxel-shapes.js');
    // the page's own palette (OVR in voxel-fx.js), with a lighter steel so small parts stay readable
    const C = [0x2dd4bf, 0xf59e0b, 0xe7fdf8, 0x3a4048, 0x7b8690, 0xfacc15, 0xf1efe8, 0xa0703f, 0x0f1514, 0x2dd4bf, 0x0f766e];
    const R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(1000, 1000);
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0x4a6b66, 2.1));
    const L = new THREE.DirectionalLight(0xffffff, 2.3); L.position.set(-9, 22, 16); L.castShadow = true;
    Object.assign(L.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -.002; L.shadow.normalBias = .03; S.add(L);
    const pts = SHAPES[name](), m = new THREE.InstancedMesh(new THREE.BoxGeometry(.96, .96, .96), new THREE.MeshLambertMaterial(), pts.length);
    m.castShadow = m.receiveShadow = true; const o = new THREE.Object3D(), c = new THREE.Color();
    pts.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.setHex(C[p[3]]).multiplyScalar(1 + ((i * 37 % 7) - 3) * .012); m.setColorAt(i, c) });
    m.rotation.y = turn; S.add(m);
    const w = 11.5, cam = new THREE.OrthographicCamera(-w, w, w, -w, .1, 200); cam.position.set(0, 26, 46); cam.lookAt(0, 0, 0);
    R.render(S, cam); const u = R.domElement.toDataURL('image/png'); R.dispose(); return u;
  }, [name, turn]);
  const art = await sharp(Buffer.from(url.split(',')[1], 'base64')).trim({ background: '#0000', threshold: 1 })
    .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: '#0000' }).png().toBuffer();
  const { width, height } = await sharp(art).metadata(), alpha = await sharp(art).extractChannel(3).threshold(90).toBuffer();
  // the edge: the outline grown by a blur and a steep ramp, once in dark for the hairline and once in white
  const ring = async (blur, color) => {
    const a = await sharp(alpha).blur(blur).linear(14, -14 * 14).extractChannel(0).raw().toBuffer();
    return sharp({ create: { width, height, channels: 3, background: color } }).joinChannel(a, { raw: { width, height, channels: 1 } }).png().toBuffer();
  };
  const full = await sharp({ create: { width, height, channels: 4, background: '#0000' } })
    .composite([{ input: await ring(14.6, '#55524c') }, { input: await ring(13, '#ffffff') }, { input: art }]).png().toBuffer();
  const file = `${out}/${name}.webp`;
  await sharp(await sharp(full).trim({ background: '#0000', threshold: 1 }).png().toBuffer()).resize(H, H, { fit: 'inside' }).webp({ quality: 82, effort: 6 }).toFile(file);
  const i = await sharp(file).metadata(); console.log(name, `${i.width}x${i.height}`, fs.statSync(file).size);
}
await browser.close();
