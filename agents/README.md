# agents/

For any AI agent (and any person) who works on this repo. The rules are in [`AGENTS.md`](../AGENTS.md); this folder holds what the code can't tell you.

```
agents/
├── README.md               this file
├── knowledge/lessons.md    traps that already cost time. Read it before you start
├── knowledge/project.md    what the owner wants, what was decided and why, and the yearly upkeep
└── work/                   scripts and pictures for one job: work/<YYYY-MM-DD>-<topic>/ (ignored by git)
.agents/skills/             one short manual per kind of job, listed in AGENTS.md
tools/                      tools worth using again. Output goes to tools/_cap/ (ignored by git)
```

- **A script you would use twice goes in `tools/`**, not in a temp folder where the next agent never finds it. Say at the top of the file what it does and how to run it, take everything through arguments, and add it to the table in [`make-asset`](../.agents/skills/make-asset/SKILL.md) or [`check-page`](../.agents/skills/check-page/SKILL.md).
- **A trap you fell into goes in `lessons.md`**, in the same pull request as the fix.
- **A decision of the owner goes in `project.md`** with its date and its reason.
- Nothing private in here: no host name, no address of the live site, no keys, no names of clients.
