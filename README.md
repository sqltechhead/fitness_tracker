<div align="center">

<img src="docs/screenshots/banner.png" alt="Fitness Training — Plan. Train. Progress." width="100%" />

# Fitness Training

**Plan. Train. Progress.**<br/>
A library of training plans for a garage gym, a planner that writes new ones, and a workout mode to follow them.

[![Deploy](https://github.com/sqltechhead/fitness_tracker/actions/workflows/deploy.yml/badge.svg)](https://github.com/sqltechhead/fitness_tracker/actions/workflows/deploy.yml)
[![Live site](https://img.shields.io/badge/live-sqltechhead.github.io%2Ffitness__tracker-ff3b1f?labelColor=0b0b0c)](https://sqltechhead.github.io/fitness_tracker/)
[![Astro](https://img.shields.io/badge/Astro-7-ff5d01?logo=astro&logoColor=white&labelColor=0b0b0c)](https://astro.build)
![Plans](https://img.shields.io/badge/plans-5-c6f432?labelColor=0b0b0c)
![Exercises](https://img.shields.io/badge/exercises-50-c6f432?labelColor=0b0b0c)
![Storage](https://img.shields.io/badge/storage-none-f1f1ee?labelColor=0b0b0c)

[**Open the site →**](https://sqltechhead.github.io/fitness_tracker/)

</div>

---

## 👀 A quick tour

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/workout.png" alt="Workout mode" /></td>
    <td width="30%"><img src="docs/screenshots/workout-mobile.png" alt="Workout mode on a phone, rest timer running" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Workout mode: one exercise at a time, tick off sets, cues for the lift</sub></td>
    <td align="center"><sub>On a phone between sets, with the rest timer running</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/plan.png" alt="A plan laid out week by week" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Every plan shows the whole block: phases, deload weeks and how to progress</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/planner.png" alt="The planner" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>The planner: choose goal, days, time and kit, edit everything, then publish it to the site</sub></td>
  </tr>
</table>

## 💡 How it works

```mermaid
flowchart LR
  A[Planner<br/>goal · days · kit] --> B[Edit exercises,<br/>sets, reps, weeks]
  B --> C[Publish to site]
  C --> D[GitHub new-file page<br/>YAML prefilled]
  D -->|Commit| E[GitHub Actions<br/>builds the site]
  E --> F[Plan page<br/>+ workout mode]
```

Plans are YAML files in [`src/content/plans/`](src/content/plans/). The planner writes the file and **Publish to site** opens GitHub with it ready to commit, so there's no server or database. Every plan is version-controlled like the rest of the code.

## ✨ Features

| Feature | What it does |
|---------|--------------|
| 📋 **Plan library** | Every plan has its own page, and you can filter by goal and days a week |
| 🗓️ **Week-by-week view** | A strip of the whole block, with phases colour-coded and deload weeks hatched, plus what each phase is for |
| 🛠️ **Planner** | Builds full body, upper/lower, upper/lower + PPL or push/pull/legs from your goal, days (2–6), time and kit. You can swap, reorder, add or remove anything |
| 🚀 **Publish to site** | Opens GitHub's new-file page with the plan already written. One commit and it's live |
| ✏️ **Customise any plan** | Load an existing plan into the planner to make your own version |
| ▶️ **Workout mode** | Full-screen session for each plan day: big text, tap a set when it's done, set-up cues and common mistakes for every lift |
| ⏱️ **Rest timer** | Starts when you tick a set and vibrates when rest is over. Use +30s or skip |
| 📱 **Screen stays on** | Uses the Wake Lock API on supported phones |
| 📚 **Exercise library** | 50 movements, each with set-up, the rep and common mistakes, filterable by the kit you own |
| 🧮 **Tools** | One-rep max estimator, warm-up ramp and plate loader |
| 🖨️ **Print** | Plans print cleanly for the garage wall |

Nothing is saved in the browser. Use Garmin or a notebook for your history.

## 📋 The plans

| | Plan | Days | Weeks | Goal | Kit |
|:-:|------|:----:|:-----:|------|-----|
| 🟥 | **Garage Upper / Lower** | 4 | 10 | Build muscle | Dumbbells, bench |
| 🟧 | **Dumbbell Push / Pull / Legs** | 6 | 8 | Build muscle | Dumbbells, bench |
| 🟩 | **Dumbbell Full Body ×3** | 3 | 8 | General, beginner-friendly | Dumbbells, bench |
| 🟦 | **Express 30** | 3 | 6 | General, 30-minute sessions | Dumbbells, bench |
| ⬜ | **Lean & Fit Circuits** | 4 | 6 | Lean out, keep muscle | Dumbbells, bench |

## ✍️ Adding a plan

**From the site**

1. Open the [planner](https://sqltechhead.github.io/fitness_tracker/planner/), or open a plan and press **Customise in planner**.
2. Edit it, then press **Publish to site**.
3. On GitHub, click **Commit changes**. The plan is live a couple of minutes later.

**By hand**, add a file to `src/content/plans/`:

```yaml
title: My Plan
summary: One or two sentences.
goal: muscle            # strength | muscle | lean | general
level: intermediate     # beginner | intermediate | advanced
daysPerWeek: 3
weeks: 8
equipment: [dumbbells, bench, bodyweight]
progression: How to move the weights up.
deloads: [4, 8]
phases:
  - { weeks: "1-3", name: "Build", detail: "What these weeks are for." }
days:
  - name: Day A
    exercises:
      - { exercise: goblet-squat, sets: 3, reps: "8-12", rest: "90s", rir: 2 }
```

`exercise:` must match a file in `src/content/exercises/`. The build fails on an unknown id, so typos are caught before deploy.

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

## 🧱 Tech stack

| Part | Choice |
|---|---|
| Framework | [Astro 7](https://astro.build), static output |
| Content | Astro content collections (Markdown + YAML, Zod schemas) |
| Client code | Plain TypeScript, no UI framework |
| Fonts | [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) and [Barlow](https://fonts.google.com/specimen/Barlow) via Fontsource |
| Hosting | GitHub Pages via GitHub Actions |

## 🗺️ Project layout

```text
src/
├── content/
│   ├── plans/            # one YAML file per plan
│   ├── exercises/        # one Markdown file per exercise
│   └── guides/           # articles
├── pages/
│   ├── plans/[slug]/     # plan page + workout mode (day-1/, day-2/, …)
│   ├── planner.astro     # build, edit and publish plans
│   ├── exercises/        # library + exercise pages
│   └── tools.astro       # 1RM, warm-up, plates
├── scripts/
│   ├── generate.ts       # planner answers → plan
│   └── util.ts           # plan → YAML, small helpers
└── styles/global.css     # the dark gym-poster theme
```

---

<div align="center">
<sub>Part of the family: <a href="https://sqltechhead.github.io/">sqlTechHead</a> · <a href="https://connollyrecipes.co.uk/">Connolly Recipes</a> · <b>Fitness Training</b></sub>
</div>
