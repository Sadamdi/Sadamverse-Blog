// Fails when two @keyframes share a name. The page, the player and the footer city share one CSS namespace,
// and a second keyframe with the same name silently replaces the first (see AGENTS.md, "One namespace for CSS").
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(css|astro|js)$/.test(e.name)) files.push(p);
  }
};
walk('src');

const seen = new Map();
let bad = 0;
for (const f of files) {
  for (const m of readFileSync(f, 'utf8').matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    if (seen.has(m[1])) {
      console.error(`duplicate @keyframes ${m[1]} in ${f} (first in ${seen.get(m[1])})`);
      bad++;
    } else seen.set(m[1], f);
  }
}
if (bad) process.exit(1);
console.log(`${seen.size} keyframes, no duplicates`);
