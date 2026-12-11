import { getCollection, type CollectionEntry } from 'astro:content';

export type Exercise = CollectionEntry<'exercises'>;
export type Plan = CollectionEntry<'plans'>;

export const PATTERN_LABELS: Record<string, string> = {
  squat: 'Squat',
  hinge: 'Hinge',
  lunge: 'Single leg',
  'horizontal-push': 'Chest press',
  'vertical-push': 'Overhead press',
  'horizontal-pull': 'Row',
  'vertical-pull': 'Pull-down / up',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  calves: 'Calves',
  core: 'Core',
  carry: 'Carry',
  conditioning: 'Conditioning',
};

export const GOAL_LABELS: Record<string, string> = {
  strength: 'Strength',
  muscle: 'Build muscle',
  lean: 'Lean out',
  general: 'General fitness',
};

export async function getExercises() {
  const all = await getCollection('exercises');
  return all.sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getPlans() {
  const all = await getCollection('plans');
  return all.sort((a, b) => Number(b.data.featured) - Number(a.data.featured) || a.data.title.localeCompare(b.data.title));
}

/** Compact JSON the browser scripts use: the exercise library and the built-in plans. */
export async function getCatalogue() {
  const [exercises, plans] = await Promise.all([getExercises(), getPlans()]);
  return {
    exercises: exercises.map((e) => ({
      id: e.id,
      name: e.data.name,
      pattern: e.data.pattern,
      primary: e.data.primary,
      equipment: e.data.equipment,
      level: e.data.level,
      compound: e.data.compound,
      unilateral: e.data.unilateral,
    })),
    plans: plans.map((p) => toClientPlan(p)),
    patterns: PATTERN_LABELS,
  };
}

export function toClientPlan(p: Plan) {
  const d = p.data;
  return {
    id: p.id,
    title: d.title,
    summary: d.summary,
    goal: d.goal,
    level: d.level,
    daysPerWeek: d.daysPerWeek,
    weeks: d.weeks,
    minutes: d.minutes,
    equipment: d.equipment,
    progression: d.progression,
    phases: d.phases,
    deloads: d.deloads,
    days: d.days.map((day) => ({
      name: day.name,
      focus: day.focus,
      finisher: day.finisher,
      exercises: day.exercises.map((x) => ({
        id: x.exercise.id,
        sets: x.sets,
        reps: x.reps,
        rest: x.rest,
        rir: x.rir,
        notes: x.notes,
      })),
    })),
  };
}
