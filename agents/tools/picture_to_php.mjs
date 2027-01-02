// Keeps a picture as text in a PHP file. The host often cuts a new picture off during the upload, and the deploy never sends a
// picture twice, so a broken one would stay. Text files are sent on every deploy, and .htaccess serves them at the picture's address.
//   node agents/tools/picture_to_php.mjs public/assets/<picture>          update the copy that exists, or make one
//   node agents/tools/picture_to_php.mjs --check                          is every copy the same as its picture?
import fs from 'node:fs';
import path from 'node:path';

const TYPE = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }, B64 = /base64_decode\('([^']*)'/;
const copies = () => ['public/', 'public/pics/'].flatMap(d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.php')).map(f => d + f) : []).map(f => [f, fs.readFileSync(f, 'utf8')]).filter(([, s]) => B64.test(s) && s.length > 5000).map(([f, s]) => [f, s, 'public/' + s.match(/assets\/[\w./-]+\.(?:webp|jpg|png)/)[0]]);
const arg = process.argv[2];
if (arg === '--check') { let bad = 0; for (const [f, s, pic] of copies()) { const same = Buffer.from(s.match(B64)[1], 'base64').equals(fs.readFileSync(pic)); bad += !same; console.log(same ? 'same     ' : 'DIFFERENT', f, pic) } process.exit(bad ? 1 : 0) }
const pic = arg && path.posix.normalize(arg.replaceAll('\\', '/')), ext = pic && pic.split('.').pop();
if (!pic || !TYPE[ext] || !fs.existsSync(pic) || !pic.startsWith('public/assets/')) { console.error('usage: node agents/tools/picture_to_php.mjs public/assets/<picture>.webp|jpg|png, or --check'); process.exit(1) }
const data = fs.readFileSync(pic).toString('base64'), old = copies().find(c => c[2] === pic);
if (old) { fs.writeFileSync(old[0], old[1].replace(B64, () => `base64_decode('${data}'`)); console.log('updated', old[0]) }
else { const at = pic.slice('public/assets/'.length, -ext.length - 1), name = at.replaceAll('/', '-'), file = `public/pics/${name}.php`; // shots/a/00 becomes pics/shots-a-00.php
  if (fs.existsSync(file)) { console.error(file + ' already exists and is something else'); process.exit(1) }
  fs.mkdirSync('public/pics', { recursive: true });
  fs.writeFileSync(file, `<?php\n// assets/${at}.${ext} kept as text: the upload arrives broken over FTP (see og.php). .htaccess points that address here.\n// After changing the picture: node agents/tools/picture_to_php.mjs ${pic}\nheader('Content-Type: ${TYPE[ext]}');\nheader('Cache-Control: public, max-age=2592000');\necho base64_decode('${data}');\n`);
  console.log('made', file, '\nnow add to public/.htaccess, next to the others:\n  RewriteRule ^assets/' + at.replaceAll('.', '\\.') + '\\.' + ext + '$ pics/' + name + '.php [L]\n(certs-2/ and shots/<folder>/00.webp may have a rule for the whole folder already)') }
