import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const PATTERNS = [
  'squat', 'hinge', 'lunge',
  'horizontal-push', 'vertical-push',
  'horizontal-pull', 'vertical-pull',
  'biceps', 'triceps', 'shoulders', 'calves', 'core', 'carry', 'conditioning',
] as const;

export const EQUIPMENT = [
  'dumbbells', 'bench', 'bodyweight', 'barbell', 'rack', 'pull-up bar',
  'kettlebell', 'bands', 'cable', 'machine',
] as const;

// src/content/exercises/<slug>.md — the slug is the id used in plans
const exercises = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/exercises' }),
  schema: z.object({
    name: z.string(),
    pattern: z.enum(PATTERNS),
    primary: z.array(z.string()),
    secondary: z.array(z.string()).default([]),
    // Every item in the list is needed to do the exercise
    equipment: z.array(z.enum(EQUIPMENT)),
    level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
    // Compound lifts go first in a session and get heavier rep ranges
    compound: z.boolean().default(false),
    unilateral: z.boolean().default(false),
    summary: z.string(),
  }),
});

const prescription = z.object({
  exercise: reference('exercises'),
  sets: z.number().int().min(1),
  reps: z.string(), // "8-12", "5", "30s", "AMRAP"
  rest: z.string().default('90s'),
  rir: z.number().int().min(0).max(5).optional(), // reps in reserve
  notes: z.string().optional(),
});

// src/content/plans/<slug>.yaml — training plans (the planner exports this format)
const plans = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/plans' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    goal: z.enum(['strength', 'muscle', 'lean', 'general']),
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    daysPerWeek: z.number().int().min(1).max(7),
    weeks: z.number().int().min(1).default(8),
    minutes: z.number().int().optional(),
    equipment: z.array(z.enum(EQUIPMENT)),
    progression: z.string(),
    // Week-by-week shape, shown as a strip on the plan page
    phases: z.array(z.object({ weeks: z.string(), name: z.string(), detail: z.string() })).default([]),
    deloads: z.array(z.number().int()).default([]),
    featured: z.boolean().default(false),
    created: z.coerce.date().optional(),
    days: z.array(
      z.object({
        name: z.string(),
        focus: z.string().optional(),
        exercises: z.array(prescription),
        finisher: z.string().optional(),
      }),
    ),
  }),
});

// src/content/guides/<slug>.md — longer reads on training
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    order: z.number().optional(),
  }),
});

export const collections = { exercises, plans, guides };
