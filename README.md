# Fitness Tracker

Training plans, a plan builder, an exercise library and a workout log — a static Astro site on GitHub Pages, a sibling to [sqlTechHead](https://sqltechhead.github.io/) and [Connolly Recipes](https://connollyrecipes.co.uk/).

## What's in it

| Page | What it does |
|---|---|
| `/plans/` | Ready-made plans from `src/content/plans/`, plus plans you've saved in the browser |
| `/planner/` | Pick goal, days, session length, experience and kit → generates a plan you can edit, start, save, print or export as YAML |
| `/log/` | Today's session from your active plan: last time's numbers, "go up" suggestions, rest timer, progress charts, bodyweight, history, backup/restore |
| `/exercises/` | 50 exercises with set-up, cues and common mistakes; filter by movement and by the kit you own |
| `/guides/` | Markdown articles |
| `/tools/` | 1RM estimator, warm-up ramp, plate loader |

Logged data lives in `localStorage` in whichever browser you train in. Use **Export backup** on the log page to move it between devices.

## Tech stack

| Part | Choice |
|---|---|
| Framework | Astro 7, static output |
| Content | Astro content collections (Markdown + YAML) |
| Fonts | Barlow Condensed (headings), Barlow (body) |
| Client code | Plain TypeScript in `src/scripts/`, no framework |
| Hosting | GitHub Pages via `.github/workflows/deploy.yml` |

## Running it

```bash
npm install
npm run dev      # http://localhost:4321/fitness_tracker/
npm run build    # outputs to dist/
```

## Deploying

1. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions** (one-off).
2. Every push to `master` builds and deploys to `https://sqltechhead.github.io/fitness_tracker/`.

For a custom domain, add a `public/CNAME` file and build with `SITE=https://yourdomain BASE=/` (or change the defaults in `astro.config.mjs`).

## Adding content

| To add | Do this |
|---|---|
| A plan | Build it in the planner → **Download YAML** → save into `src/content/plans/` |
| An exercise | Copy a file in `src/content/exercises/`; the file name is the id plans refer to |
| A guide | Add a Markdown file to `src/content/guides/` (`> text` + `{: .prompt-tip }` gives a callout) |

Plan YAML references exercises by id and the build fails if an id doesn't exist, so typos get caught before deploy.
