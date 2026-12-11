// Turns a few answers (days, goal, kit, time) into a full plan using the exercise library.
import type { CatExercise, ClientPlan, Phase, PlanDay, Prescription } from './util';
import { uid } from './util';

export interface PlannerInput {
  title?: string;
  goal: 'strength' | 'muscle' | 'lean' | 'general';
  days: number;
  minutes: number;
  level: 'beginner' | 'intermediate';
  equipment: string[];
}

interface Slot { p: string; prefer?: string[] }
const S = (p: string, ...prefer: string[]): Slot => ({ p, prefer });

const TEMPLATES: Record<string, Slot[][]> = {
  full: [
    [S('squat'), S('horizontal-push'), S('horizontal-pull'), S('hinge'), S('shoulders', 'lateral-raise'), S('core'), S('carry')],
    [S('hinge'), S('vertical-push'), S('vertical-pull'), S('lunge'), S('biceps'), S('triceps'), S('core')],
    [S('lunge'), S('horizontal-push'), S('horizontal-pull'), S('hinge'), S('shoulders', 'rear-delt-fly'), S('core'), S('carry')],
  ],
  upper: [
    [S('horizontal-push'), S('horizontal-pull'), S('vertical-push'), S('vertical-pull'), S('shoulders', 'lateral-raise'), S('biceps'), S('triceps')],
    [S('horizontal-push', 'incline-dumbbell-press'), S('horizontal-pull', 'chest-supported-row'), S('vertical-pull'), S('vertical-push'), S('shoulders', 'rear-delt-fly'), S('triceps'), S('biceps')],
  ],
  lower: [
    [S('squat'), S('hinge'), S('lunge'), S('calves'), S('core'), S('core')],
    [S('hinge', 'hip-thrust', 'dumbbell-rdl'), S('lunge'), S('squat'), S('hinge'), S('calves'), S('core')],
  ],
  push: [[S('horizontal-push'), S('vertical-push'), S('horizontal-push', 'incline-dumbbell-press'), S('shoulders', 'lateral-raise'), S('triceps'), S('triceps')]],
  pull: [[S('vertical-pull'), S('horizontal-pull'), S('horizontal-pull', 'chest-supported-row'), S('shoulders', 'rear-delt-fly'), S('biceps'), S('biceps')]],
  legs: [[S('squat'), S('hinge'), S('lunge'), S('hinge', 'hip-thrust'), S('calves'), S('core')]],
};

// If nothing in the library fits a slot with the kit available, try these instead
const FALLBACK: Record<string, string[]> = {
  'vertical-pull': ['horizontal-pull'],
  'horizontal-pull': ['vertical-pull'],
  squat: ['lunge'],
  lunge: ['squat'],
  hinge: ['lunge'],
  'vertical-push': ['horizontal-push'],
  'horizontal-push': ['vertical-push'],
  carry: ['core'],
  calves: ['core'],
};

const SPLITS: Record<number, { name: string; days: [string, number, string][] }> = {
  1: { name: 'Full Body', days: [['full', 0, 'Full Body']] },
  2: { name: 'Full Body ×2', days: [['full', 0, 'Full Body A'], ['full', 1, 'Full Body B']] },
  3: { name: 'Full Body ×3', days: [['full', 0, 'Full Body A'], ['full', 1, 'Full Body B'], ['full', 2, 'Full Body C']] },
  4: { name: 'Upper / Lower', days: [['upper', 0, 'Upper A'], ['lower', 0, 'Lower A'], ['upper', 1, 'Upper B'], ['lower', 1, 'Lower B']] },
  5: { name: 'Upper / Lower + PPL', days: [['upper', 0, 'Upper'], ['lower', 0, 'Lower'], ['push', 0, 'Push'], ['pull', 0, 'Pull'], ['legs', 0, 'Legs']] },
  6: { name: 'Push / Pull / Legs', days: [['push', 0, 'Push A'], ['pull', 0, 'Pull A'], ['legs', 0, 'Legs A'], ['push', 0, 'Push B'], ['pull', 0, 'Pull B'], ['legs', 0, 'Legs B']] },
};

const FOCUS: Record<string, string> = {
  full: 'Whole body',
  upper: 'Chest, back, shoulders, arms',
  lower: 'Legs, glutes, core',
  push: 'Chest, shoulders, triceps',
  pull: 'Back, rear delts, biceps',
  legs: 'Quads, hamstrings, glutes',
};

const PROGRESSION: Record<PlannerInput['goal'], string> = {
  strength:
    'Main lifts: when you get the top of the rep range on every set, add the smallest jump you can next time. Accessories use double progression. Deload every 5th week (half the sets, same weights).',
  muscle:
    'Double progression: add reps until every set hits the top of the range at the target RIR, then go up a weight and start back at the bottom. Deload every 5–6 weeks.',
  lean:
    'Keep the weights heavy to hold on to muscle while you lose fat — aim to match or beat last week. Add a round to the finisher every two weeks.',
  general:
    'Add a rep or two each session. When every set hits the top of the range, go up a weight. Rest a day between sessions where you can.',
};

// Week-by-week shape of each kind of plan
const SCHEDULE: Record<PlannerInput['goal'], { phases: Phase[]; deloads: number[] }> = {
  strength: {
    phases: [
      { weeks: '1-4', name: 'Build', detail: 'Work up to the top of the rep range on the main lifts.' },
      { weeks: '5', name: 'Deload', detail: 'Same weights, half the sets.' },
      { weeks: '6-8', name: 'Heavy', detail: 'Add the smallest jump you can to the main lifts each week; reps can drop to the bottom of the range.' },
    ],
    deloads: [5],
  },
  muscle: {
    phases: [
      { weeks: '1-4', name: 'Build', detail: 'Add reps each week until every set reaches the top of the range, then go up a weight.' },
      { weeks: '5', name: 'Deload', detail: 'Same exercises and weights, half the sets.' },
      { weeks: '6-9', name: 'Push', detail: 'Add one set to the first two exercises of each day.' },
      { weeks: '10', name: 'Deload', detail: 'Half the sets, then start a new block.' },
    ],
    deloads: [5, 10],
  },
  lean: {
    phases: [
      { weeks: '1-2', name: 'Settle in', detail: 'Find working weights and learn the circuits.' },
      { weeks: '3-6', name: 'Hold strength', detail: 'Match or beat last week. Add a finisher round every two weeks.' },
    ],
    deloads: [],
  },
  general: {
    phases: [
      { weeks: '1-3', name: 'Learn', detail: 'Leave 2–3 reps in the tank. Focus on form.' },
      { weeks: '4-8', name: 'Progress', detail: 'Add reps, then weight, each week.' },
    ],
    deloads: [],
  },
};

const FINISHERS = [
  { text: "Farmer's carry: 4 × 40 m, heavy", needs: ['dumbbells'] },
  { text: 'Burpees: 5 × 10, 50 s rest', needs: [] },
  { text: 'Dumbbell complex: 4 rounds (6 RDL, 6 row, 6 clean, 6 squat, 6 press)', needs: ['dumbbells'] },
  { text: 'Kettlebell swings: 10 × 15 on the minute', needs: ['kettlebell'] },
  { text: 'Dumbbell thrusters: 5 × 10, 60 s rest', needs: ['dumbbells'] },
];

const SLOT_LIMIT: Record<number, number> = { 30: 4, 45: 5, 60: 6, 75: 7, 90: 7 };

export function canDo(ex: CatExercise, kit: Set<string>) {
  return ex.equipment.every((e) => kit.has(e));
}

export function prescribe(ex: CatExercise, slotIndex: number, input: PlannerInput): Prescription {
  const each = ex.unilateral ? 'Each side' : undefined;
  if (ex.pattern === 'core') {
    if (/plank/.test(ex.id)) return { id: ex.id, sets: 3, reps: '30-45s', rest: '45s', notes: each };
    if (ex.id === 'dead-bug') return { id: ex.id, sets: 3, reps: '8', rest: '45s', notes: 'Each side, slow' };
    return { id: ex.id, sets: 3, reps: '10-15', rest: '60s', rir: 2, notes: each };
  }
  if (ex.pattern === 'carry') return { id: ex.id, sets: 3, reps: '40m', rest: '60s', notes: each };
  if (ex.pattern === 'conditioning') return { id: ex.id, sets: 4, reps: '10', rest: '60s' };

  const main = slotIndex === 0 && ex.compound;
  const table: Record<PlannerInput['goal'], [Prescription, Prescription, Prescription]> = {
    // [main lift, other compound, isolation]
    strength: [
      { id: '', sets: 4, reps: '4-6', rest: '3m', rir: 2 },
      { id: '', sets: 3, reps: '6-8', rest: '2m', rir: 2 },
      { id: '', sets: 3, reps: '8-12', rest: '90s', rir: 1 },
    ],
    muscle: [
      { id: '', sets: 4, reps: '6-10', rest: '2m', rir: 2 },
      { id: '', sets: 3, reps: '8-12', rest: '90s', rir: 2 },
      { id: '', sets: 3, reps: '12-15', rest: '60s', rir: 1 },
    ],
    lean: [
      { id: '', sets: 3, reps: '8-12', rest: '90s', rir: 2 },
      { id: '', sets: 3, reps: '10-12', rest: '75s', rir: 2 },
      { id: '', sets: 2, reps: '12-15', rest: '45s', rir: 1 },
    ],
    general: [
      { id: '', sets: 3, reps: '8-12', rest: '90s', rir: 2 },
      { id: '', sets: 3, reps: '8-12', rest: '90s', rir: 2 },
      { id: '', sets: 2, reps: '10-15', rest: '60s', rir: 1 },
    ],
  };
  const row = table[input.goal][main ? 0 : ex.compound ? 1 : 2];
  const sets = input.level === 'beginner' ? Math.min(row.sets, 3) : row.sets;
  const calves = ex.pattern === 'calves' ? { reps: '10-15', notes: 'Each leg, pause at the bottom' } : {};
  return { ...row, id: ex.id, sets, notes: each, ...calves };
}

export function generatePlan(input: PlannerInput, library: CatExercise[]): ClientPlan {
  const kit = new Set([...input.equipment, 'bodyweight']);
  const pool = library.filter(
    (e) => canDo(e, kit) && (input.level !== 'beginner' || e.level !== 'advanced'),
  );
  const used = new Map<string, number>();
  const split = SPLITS[Math.min(6, Math.max(1, input.days))];
  const limit = SLOT_LIMIT[input.minutes] ?? 6;

  const days: PlanDay[] = split.days.map(([type, variant, name], dayNo) => {
    const slots = TEMPLATES[type][variant % TEMPLATES[type].length];
    const picked: Prescription[] = [];
    const inDay = new Set<string>();

    for (const slot of slots) {
      if (picked.length >= limit) break;
      const patterns = [slot.p, ...(FALLBACK[slot.p] ?? [])];
      let choice: CatExercise | undefined;
      for (const p of patterns) {
        const cands = pool.filter((e) => e.pattern === p && !inDay.has(e.id));
        if (!cands.length) continue;
        const first = picked.length < 2;
        cands.sort((a, b) => {
          const pa = slot.prefer?.indexOf(a.id) ?? -1;
          const pb = slot.prefer?.indexOf(b.id) ?? -1;
          const prefA = pa === -1 ? 99 : pa;
          const prefB = pb === -1 ? 99 : pb;
          return (
            (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0) ||
            prefA - prefB ||
            (first ? Number(b.compound) - Number(a.compound) : 0) ||
            // Main lifts should be loadable, so bodyweight-only moves go later
            (first ? Number(a.equipment.every((x) => x === 'bodyweight')) - Number(b.equipment.every((x) => x === 'bodyweight')) : 0) ||
            (input.level === 'beginner' ? Number(a.level !== 'beginner') - Number(b.level !== 'beginner') : 0) ||
            ((library.indexOf(a) + dayNo) % 7) - ((library.indexOf(b) + dayNo) % 7)
          );
        });
        choice = cands[0];
        break;
      }
      if (!choice) continue;
      inDay.add(choice.id);
      used.set(choice.id, (used.get(choice.id) ?? 0) + 1);
      picked.push(prescribe(choice, picked.length, input));
    }

    // Compounds first, then isolation, then core/carries
    const rank = (id: string) => {
      const ex = library.find((e) => e.id === id)!;
      return ex.pattern === 'core' || ex.pattern === 'carry' ? 2 : ex.compound ? 0 : 1;
    };
    picked.sort((a, b) => rank(a.id) - rank(b.id));

    let finisher: string | undefined;
    if (input.goal === 'lean') {
      const options = FINISHERS.filter((f) => f.needs.every((n) => kit.has(n)));
      finisher = options[dayNo % options.length]?.text;
    }
    return { name, focus: FOCUS[type], exercises: picked, finisher };
  });

  const weeks = { strength: 8, muscle: 10, lean: 6, general: 8 }[input.goal];
  const { phases, deloads } = SCHEDULE[input.goal];
  const title = input.title?.trim() || `${input.days}-day ${split.name}`;
  return {
    id: uid('my-'),
    title,
    summary: `${input.days} sessions a week, about ${input.minutes} minutes each, using ${[...kit].join(', ')}.`,
    goal: input.goal,
    level: input.level,
    daysPerWeek: input.days,
    weeks,
    minutes: input.minutes,
    equipment: [...kit],
    progression: PROGRESSION[input.goal],
    phases,
    deloads,
    days,
  };
}
