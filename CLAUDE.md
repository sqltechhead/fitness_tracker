# CLAUDE.md

Project rules for Fitness Training: a library of training plans stored in the repo, a planner that writes new ones, and a workout mode to follow them.

## Base URL

The site is a GitHub Pages project site, so `base` is `/fitness_tracker`. Never hard-code `/` in links:

| Where | How |
|---|---|
| Astro templates | `url('plans/')` from `src/lib/site.ts` |
| Browser scripts | `base()` from `src/scripts/util.ts` (reads `body[data-base]`) |
| Markdown guides | Relative links, e.g. `../../plans/` |

## Content

| Collection | Location | Notes |
|---|---|---|
| exercises | `src/content/exercises/*.md` | Filename = id. `pattern` and `equipment` must use the enums in `src/content.config.ts` |
| plans | `src/content/plans/*.yaml` | `exercise:` is a reference to an exercise id. `phases` (`weeks: "1-4"`) and `deloads` drive the week strip on the plan page |
| guides | `src/content/guides/*.md` | `order` controls listing order |

## Plans are the data

The site stores nothing in the browser and has no backend. A plan exists only as a YAML file in `src/content/plans/`. The planner's **Publish to site** opens GitHub's new-file page (`SITE.repo`, `SITE.branch`, `SITE.plansPath` in `src/lib/site.ts`) with the YAML from `planToYaml()` prefilled. Keep `planToYaml()` in step with the `plans` schema in `src/content.config.ts`, or published plans will fail the build.

Workout mode (`src/pages/plans/[slug]/[day].astro`, one static page per plan day) reads the exercise cues from the `## The rep` and `## Common mistakes` sections of each exercise's Markdown. Keep those headings when adding exercises.

When asked to write a new plan, add a YAML file in `src/content/plans/` using exercise ids that exist, and run `npm run build` to validate it.

## Style

Dark gym-poster look, deliberately different from sqlTechHead: near-black ground (`--bg`), chalk-white rules and text, `--black` for header/footer and for text on red or volt, square corners, 3px chalk-white borders, hard offset shadows, hazard-stripe dividers. Headings are Barlow Condensed 800 uppercase (h1 italic), body is Barlow. Accent `--accent` (#ff3b1f signal red; use `--accent-ink` for red text), `--go` (#c6f432 volt) for "done / go up" — always with `--black` text on it. Primary buttons are red with black text. No rounded corners, no hand-drawn shapes. Keep copy plain and practical.
