# CLAUDE.md

Project rules for Fitness Tracker.

## Base URL

The site is a GitHub Pages project site, so `base` is `/fitness_tracker`. Never hard-code `/` in links:

| Where | How |
|---|---|
| Astro templates | `url('plans/')` from `src/lib/site.ts` |
| Browser scripts | `base()` from `src/scripts/store.ts` (reads `body[data-base]`) |
| Markdown guides | Relative links, e.g. `../../plans/` |

## Content

| Collection | Location | Notes |
|---|---|---|
| exercises | `src/content/exercises/*.md` | Filename = id. `pattern` and `equipment` must use the enums in `src/content.config.ts` |
| plans | `src/content/plans/*.yaml` | `exercise:` is a reference to an exercise id |
| guides | `src/content/guides/*.md` | `order` controls listing order |

## Browser data

All client state is in `localStorage` under `ft:*` keys, managed only through `store` in `src/scripts/store.ts`. If the shape of stored data changes, keep reading the old shape — people's training history is in there.

## Style

Dark gym-poster look, deliberately different from sqlTechHead: near-black ground (`--bg`), chalk-white rules and text, `--black` for header/footer and for text on red or volt, square corners, 3px chalk-white borders, hard offset shadows, hazard-stripe dividers. Headings are Barlow Condensed 800 uppercase (h1 italic), body is Barlow. Accent `--accent` (#ff3b1f signal red; use `--accent-ink` for red text), `--go` (#c6f432 volt) for "done / go up" — always with `--black` text on it. Primary buttons are red with black text. No rounded corners, no hand-drawn shapes. Keep copy plain and practical.
