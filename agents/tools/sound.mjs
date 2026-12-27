// Interface sounds without audio files: hear and see the ones of the site, and try new ones before they go into the code.
//
//   node agents/tools/sound.mjs site                                         every sound of src/scripts/sfx.js as a WAV, with a picture of its wave
//   node agents/tools/sound.mjs try "523:0:.06,659:.05:.06,1047:.15:.09"     notes as frequency:start:length in seconds
//        --type square|triangle|sawtooth|sine   --vol .045   --name coin
//   node agents/tools/sound.mjs notes                                        the frequencies of the notes C3 to C7
//
// try also prints the line for sfx.js. Keep a sound under .3 s and at the volume of the others; the speaker button must be able to switch
// it off, so play it with say(sfx.name) and never directly.
import fs from 'node:fs';
import { args, launch, OUT, repoPage, sheet, usage } from './lib.mjs';

const a = args(), [cmd, what] = a._, RATE = 44100;
if (cmd === 'notes') { const n = 'C C# D D# E F F# G G# A A# B'.split(' '); for (let o = 3; o < 7; o++) console.log(n.map((k, i) => `${k}${o} ${Math.round(440 * 2 ** ((o - 4) + (i - 9) / 12))}`.padEnd(9)).join('')); console.log('C7 2093'); process.exit() }
if (!['site', 'try'].includes(cmd) || (cmd === 'try' && !what)) usage(import.meta.url);
const b = await launch(), page = await repoPage(b), notes = cmd === 'try' && what.split(',').map(n => n.split(':').map(Number)), type = a.type || 'square', vol = +(a.vol || .045), name = a.name || 'try';
await page.evaluate(() => { window.AudioContext = function () { const c = window.off = new OfflineAudioContext(1, 44100 * 2, 44100); c.resume = () => Promise.resolve(); return c };
  window.render = async play => { await play(); const d = (await off.startRendering()).getChannelData(0); return Array.from(d, v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) } });
const names = notes ? [name] : await page.evaluate(async () => Object.keys((await import('/src/scripts/sfx.js')).sfx)), cells = [];
for (const [i, k] of names.entries()) {
  // sfx.js keeps its audio context, so every sound gets a copy of the file of its own
  let d = notes ? await page.evaluate(([notes, type, vol]) => render(() => { const c = new AudioContext(), g = c.createGain(); g.gain.value = 0; g.connect(c.destination); for (const [f, s, l] of notes) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, s + .005); g.gain.exponentialRampToValueAtTime(.0005, s + l + .005); o.connect(g); o.start(s + .005); o.stop(s + l + .025) } }), [notes, type, vol])
    : await page.evaluate(([k, i]) => render(async () => (await import('/src/scripts/sfx.js?' + i)).sfx[k](k === 'note' ? 523 : undefined)), [k, i]);
  let end = d.length; while (end && Math.abs(d[end - 1]) < 8) end--; d = d.slice(0, Math.min(d.length, end + 400)); const peak = Math.max(1, ...d.map(Math.abs)) / 32767;
  const wav = Buffer.alloc(44 + d.length * 2); wav.write('RIFF', 0); wav.writeUInt32LE(36 + d.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(d.length * 2, 40); d.forEach((v, i) => wav.writeInt16LE(v, 44 + i * 2));
  fs.writeFileSync(`${OUT}/sound-${k}.wav`, wav); const W = 200, bars = Array.from({ length: W }, (_, x) => Math.max(0, ...d.slice(x * d.length / W | 0, (x + 1) * d.length / W | 0).map(Math.abs)) / 32767 / peak * 38);
  cells.push([k, `<svg width="${W}" height="80"><path stroke="#0f766e" d="${bars.map((v, x) => `M${x} ${40 - v}V${40 + v + .5}`).join('')}"/></svg>`, `${(d.length / RATE).toFixed(2)} s, peak ${peak.toFixed(2)}`]); console.log(`${OUT}/sound-${k}.wav  ${(d.length / RATE).toFixed(2)} s  peak ${peak.toFixed(2)}`);
}
await sheet(b, cells, { out: 'sound', cols: Math.min(4, cells.length), width: 220 }); await b.close();
if (notes) console.log(`\n ${name}: () => play([${notes.map(n => `[${n.join(', ')}]`).join(', ')}]${type === 'square' && vol === .045 ? '' : `, ${vol}`}${type === 'square' ? '' : `, '${type}'`}),`);
