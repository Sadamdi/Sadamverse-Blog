// Writes a trap down in agents/knowledge/lessons.md, so the next one doesn't fall into it.
//
//   node agents/tools/lesson.mjs "Tests and checks" "What happened, in one sentence. Why, and what to do instead."
//   node agents/tools/lesson.mjs                    the groups there are
import fs from 'node:fs';
import { args, fail } from './lib.mjs';

const [group, text] = args()._, F = 'agents/knowledge/lessons.md', s = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n'), parts = s.split(/^(?=## )/m), groups = parts.slice(1).map(p => p.slice(3, p.indexOf('\n')));
if (!group || !text) fail(`usage: lesson.mjs "<group>" "<text>"\ngroups: ${groups.join(', ')}`);
const i = groups.indexOf(group), dot = text.search(/[.!?](\s|$)/), line = `- **${text.slice(0, dot + 1 || undefined)}**${dot < 0 ? '' : text.slice(dot + 1)}\n`;
if (i < 0) parts.push(`${parts.at(-1).endsWith('\n\n') ? '' : '\n'}## ${group}\n\n${line}`); else parts[i + 1] = parts[i + 1].trimEnd() + '\n' + line + (i + 2 < parts.length ? '\n' : ''); fs.writeFileSync(F, parts.join('')); console.log(line.trim());
