# AGENTS.md

Guide for AI coding agents (Claude Code, Cursor, Copilot, Codex, Gemini and others) working on this repo.

## Project

A static, single-page portfolio. Everything visible is in `index.html`: CSS in `<style>`, JS in inline `<script>` blocks.
Project data is in `assets/projects.js` (`window.PROJECTS`) and `assets/media.js` (`window.MEDIA`). Both are generated; never edit them by hand, see `docs/content.md`.

## Hard rules

- **No AI attribution anywhere:** no `Co-Authored-By` for an AI, no `noreply@anthropic.com`, no "Generated with ...". This applies to commits, PRs, releases and files. Check `git log -1 --format=%B` before every push.
- **Never invent facts.** Numbers, roles, dates and awards come from the owner only. The stats terminal, timeline and project metrics must stay true.
- **Keep it light.** No framework, no bundler, no new heavy library. A new 3D effect uses CSS 3D, or the existing three.js scene. It must:
  - pause when offscreen (IntersectionObserver);
  - respect `prefers-reduced-motion`.
- **Mobile is its own layout.** The breakpoint is `max-width:860px`. Verify at 412 px and 1440 px with:
  - no horizontal overflow (`document.documentElement.scrollWidth - innerWidth === 0`);
  - no console errors.
- **Don't expose the email in plain HTML.** It is assembled in JS (`EM` in the misc block).
- Never push secrets, `.env` files, or the `tools/_cap/` screenshots.

## Style

- **Palette:**
  - Neutrals: warm (`--bg`, `--panel`, `--line`, `--mu`).
  - Accent: one teal, `--ac`.
  - Dark mode via `[data-theme=dark]`.
- **Fonts:** monospace for code-like labels (`GET /projects` kickers, the terminal).
- **Copy:** short, concrete and first person. No hype words, no filler captions under images.

## Workflow

1. Edit `index.html` (or run the generators in `tools/`).
2. Serve locally: `python -m http.server 8130`.
3. Check desktop and mobile; `tools/_pw.py` can take screenshots with Playwright.
4. Commit, then deploy as in `docs/deploy.md`.
