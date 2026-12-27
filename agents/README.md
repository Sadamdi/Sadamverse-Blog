# agents/

For any AI agent, and any person, who works on this repo. The rules are in [`AGENTS.md`](../AGENTS.md). This folder holds the rest: what is here, how it is made, what went wrong before, and the tools.

```
agents/
├── README.md        this file
├── knowledge/
│   ├── project.md   the owner, what was decided and why, what comes back every year
│   ├── features.md  everything a visitor can find: code, docs, how to try it, tests
│   ├── design.md    colours, type, space, motion, drawing styles, words
│   ├── map.md       every file and what it is for, storage keys, events, tests (written by a tool)
│   └── lessons.md   traps that already cost time
├── tools/           make, look, keep in order: see tools/README.md
├── characters/      characters that move, made with tools/mascot.mjs
└── work/            one-off scripts, results in work/out/ (ignored by git)
.agents/skills/      one short manual per kind of job, listed in AGENTS.md
```

## Keep it alive

- **Changed how something works?** The doc about it, `features.md` if a visitor notices, then `git add` and `node agents/tools/map.mjs`.
- **Fell into a trap?** `node agents/tools/lesson.mjs "<group>" "What happened. Why, and what to do."`
- **The owner decided something?** `project.md`, with the date and the reason.
- **Wrote a script you would use twice?** `agents/tools/`, and its table.
- **Before a pull request:** `node agents/tools/check.mjs`.
- Nothing private in here: no host name, no address of the live site, no keys, no names of clients. Private words to look for go in `agents/work/private.txt`, which stays on your machine.
