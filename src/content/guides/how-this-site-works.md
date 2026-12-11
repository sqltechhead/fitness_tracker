---
title: How this site works
date: 2026-12-11
summary: Plans live in the repo, the planner writes new ones, and workout mode helps you follow them.
tags: [site]
order: 1
---

Every plan on this site is a YAML file in the GitHub repo. The site is built from those files, so the plans are version-controlled like code: you can see every change, roll one back, or edit a plan straight on GitHub.

## Getting a new plan onto the site

1. Open the [planner](../../planner/) and choose your goal, days a week, session length, experience and kit.
2. Edit what it builds: swap exercises, change sets and reps, rename the days, set the number of weeks.
3. Press **Publish to site**. GitHub opens with a new file in `src/content/plans/` and the plan already written into it.
4. Click **Commit changes**. GitHub Actions rebuilds the site, and the plan has its own page a couple of minutes later.

> If you'd rather start from an existing plan, open it and press **Customise in planner**. Publishing then makes a new plan next to the original, which stays as it was.
{: .prompt-tip }

## Training with a plan

Each plan page shows the whole block week by week: what each phase is for and which weeks are deloads. Every day has a **▶ Workout** button, which opens workout mode:

| In workout mode | What happens |
|---|---|
| One exercise at a time | Big text you can read from across the garage, with the set-up cues underneath |
| Tap a set when it's done | The rest timer starts. On the last set it moves on to the next exercise |
| Screen stays on | Supported phones won't dim while the page is open |
| Arrow keys / Back and Next | Skip around if the bench is taken |

Nothing is saved. Workout mode keeps no record of what you lift, so if you want a history, use Garmin or a notebook.

## Adding exercises

Every exercise is a Markdown file in `src/content/exercises/`, and the file name is the id that plans use. Copy an existing one, change the details and the cues, and the planner will use it from the next build. Workout mode shows the steps under its **The rep** heading.
