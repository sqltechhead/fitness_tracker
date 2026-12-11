<div align="center">

<img src="docs/screenshots/banner.png" alt="Fitness Tracker — Train. Track. Progress." width="100%" />

# Fitness Tracker

**Train. Track. Progress.**<br/>
Training plans, a plan builder and a workout log, built for a garage gym with dumbbells and a bench.

[![Deploy](https://github.com/sqltechhead/fitness_tracker/actions/workflows/deploy.yml/badge.svg)](https://github.com/sqltechhead/fitness_tracker/actions/workflows/deploy.yml)
[![Live site](https://img.shields.io/badge/live-sqltechhead.github.io%2Ffitness__tracker-ff3b1f?labelColor=0b0b0c)](https://sqltechhead.github.io/fitness_tracker/)
[![Astro](https://img.shields.io/badge/Astro-7-ff5d01?logo=astro&logoColor=white&labelColor=0b0b0c)](https://astro.build)
![Exercises](https://img.shields.io/badge/exercises-50-c6f432?labelColor=0b0b0c)
![Plans](https://img.shields.io/badge/plans-3-c6f432?labelColor=0b0b0c)
![No tracking](https://img.shields.io/badge/data-stays_in_your_browser-f1f1ee?labelColor=0b0b0c)

[**Open the site →**](https://sqltechhead.github.io/fitness_tracker/)

</div>

---

## 👀 A quick tour

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/log.png" alt="The workout log" /></td>
    <td width="30%"><img src="docs/screenshots/log-mobile.png" alt="The log on a phone, with the rest timer running" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The log: today's session, last time's numbers and when to go up a weight</sub></td>
    <td align="center"><sub>On a phone between sets, with the rest timer running</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/progress.png" alt="Progress and bodyweight charts" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Estimated one-rep max for each lift, and bodyweight over time</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/planner.png" alt="The planner" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>The planner: choose goal, days, time and kit, then edit every exercise, set and rep</sub></td>
  </tr>
</table>

## ✨ Features

| Feature | What it does |
|---------|--------------|
| 🛠️ **Planner** | Takes your goal, days a week (2–6), session length, experience and kit and builds a plan: full body, upper/lower or push/pull/legs. You can swap, reorder, add or remove any exercise |
| 📋 **Plans** | Three ready-made plans plus any you save. Start one and it becomes your active plan |
| 🏋️ **Workout log** | Picks the next session in the rotation, fills in last time's weights and ticks off sets |
| ↑ **Go-up prompts** | Uses double progression: hit the top of the rep range on every set and it tells you the next weight to use |
| ⏱️ **Rest timer** | Starts when you tick a set and vibrates when rest is over. Use +30s or skip |
| 📈 **Progress charts** | Estimated 1RM for each exercise and a bodyweight trend |
| 🗂️ **History** | Every session with its sets, total volume and notes |
| 💾 **Backup** | Export or import everything as JSON, to move between phone and laptop |
| 📚 **Exercise library** | 50 movements, each with set-up, cues and common mistakes, filtered by the kit you own |
| 🧮 **Tools** | One-rep max estimator, warm-up ramp and plate loader |
| 🧾 **YAML export** | Download a plan from the planner and commit it, and it becomes a page on the site |
| 🖨️ **Print** | Plans and the planner print cleanly for the garage wall |

## 📋 Starter plans

| | Plan | Days | Weeks | Goal | Kit |
|:-:|------|:----:|:-----:|------|-----|
| 🟥 | **Garage Upper / Lower** | 4 | 10 | Build muscle | Dumbbells, bench |
| 🟩 | **Dumbbell Full Body ×3** | 3 | 8 | General, beginner-friendly | Dumbbells, bench |
| ⬜ | **Lean & Fit Circuits** | 4 | 6 | Lean out, keep muscle | Dumbbells, bench |

## 🔒 Where your data lives

The site is static, so there's no server and no account. Plans you save, sessions and bodyweight are stored in your browser's `localStorage` under `ft:*` keys. Your data never leaves the device. To move it to another device, go to **Log → Settings & backup** and export a JSON file there, then import it on the other device.

## 🚀 Running locally

1. Install [Node.js 22](https://nodejs.org/).
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the dev server and open http://localhost:4321/fitness_tracker/:
   ```bash
   npm run dev
   ```
4. Build the static site into `dist/`:
   ```bash
   npm run build
   ```

## 🌍 Deploying

1. In the repo, set **Settings → Pages → Source** to **GitHub Actions**. You only do this once.
2. Push to `master`. [`deploy.yml`](.github/workflows/deploy.yml) builds the site and publishes it to `https://sqltechhead.github.io/fitness_tracker/`.

To use a custom domain, add `public/CNAME` and build with `SITE=https://yourdomain BASE=/` (or change the defaults in `astro.config.mjs`).

## ✍️ Adding content

| To add | Do this |
|---|---|
| 📋 A plan | Build it in the planner, click **Download YAML** and save the file into `src/content/plans/` |
| 🏋️ An exercise | Copy a file in `src/content/exercises/`. The file name is the id plans refer to |
| 📚 A guide | Add a Markdown file to `src/content/guides/`. `> text` followed by `{: .prompt-tip }` makes a callout |

Plans reference exercises by id. An unknown id fails the build, so typos are caught before they go live.

## 🧱 Tech stack

| Part | Choice |
|---|---|
| Framework | [Astro 7](https://astro.build), static output |
| Content | Astro content collections (Markdown + YAML, Zod schemas) |
| Client code | Plain TypeScript in `src/scripts/`, no UI framework |
| Charts | Hand-rolled SVG, no chart library |
| Fonts | [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) and [Barlow](https://fonts.google.com/specimen/Barlow) via Fontsource |
| Hosting | GitHub Pages via GitHub Actions |

## 🗺️ Project layout

```text
src/
├── content/
│   ├── exercises/      # one Markdown file per exercise
│   ├── plans/          # plan YAML (the planner exports this format)
│   └── guides/         # articles
├── scripts/
│   ├── store.ts        # localStorage, progression logic, YAML export, charts
│   └── generate.ts     # turns planner answers into a plan
├── pages/              # plans, planner, log, exercises, guides, tools
├── components/         # header, footer, plan cards
└── styles/global.css   # the dark gym-poster theme
```

---

<div align="center">
<sub>Part of the family: <a href="https://sqltechhead.github.io/">sqlTechHead</a> · <a href="https://connollyrecipes.co.uk/">Connolly Recipes</a> · <b>Fitness Tracker</b></sub>
</div>
