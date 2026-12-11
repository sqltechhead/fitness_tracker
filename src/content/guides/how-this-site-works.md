---
title: How this site works
date: 2026-12-11
summary: Plans, the planner, the log and where your data lives.
tags: [site]
order: 1
---

This site does three jobs: it holds **training plans**, it helps you **build new ones**, and it lets you **log every session** so you know what to lift next time.

## The workflow

1. **Pick or build a plan.** Use one of the [ready-made plans](../../plans/) or open the [planner](../../planner/), choose your days, goal and kit, and tweak the exercises.
2. **Start it.** Press *Start this plan*. It becomes your active plan and shows up on the home page and in the log.
3. **Train with the log open.** The [log](../../log/) picks the next day in the rotation, shows what you lifted last time and suggests whether to go up.
4. **Review.** The progress charts plot your estimated one-rep max for each lift and your bodyweight over time.

## Where your data lives

Logged sessions, bodyweight and saved plans are stored **in your browser** on the device you use. Nothing leaves it. That means:

| Situation | What to do |
|---|---|
| Training on your phone, planning on your laptop | Export a backup from the log on one device, import it on the other |
| Clearing browser data | Export a backup first |
| Want a plan to be part of the site for good | Export it as YAML from the planner and commit it to `src/content/plans/` |

> Plans committed to the repo appear on the Plans page for everyone, render with full exercise detail, and are version-controlled like the rest of the site.
{: .prompt-tip }

## Adding exercises

Every exercise is a Markdown file in `src/content/exercises/`. The file name is the id the plans use. Copy an existing one, change the frontmatter and the cues, and the planner will pick it up on the next build.
