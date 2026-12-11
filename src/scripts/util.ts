// Small helpers shared by the browser scripts. Nothing here stores anything.

export interface CatExercise {
  id: string;
  name: string;
  pattern: string;
  primary: string[];
  equipment: string[];
  level: 'beginner' | 'intermediate' | 'advanced';
  compound: boolean;
  unilateral: boolean;
}

export interface Prescription {
  id: string; // exercise id
  sets: number;
  reps: string;
  rest?: string;
  rir?: number;
  notes?: string;
}

export interface PlanDay {
  name: string;
  focus?: string;
  finisher?: string;
  exercises: Prescription[];
}

export interface Phase {
  weeks: string; // "1-4" or "5"
  name: string;
  detail: string;
}

export interface ClientPlan {
  id: string;
  title: string;
  summary?: string;
  goal: string;
  level: string;
  daysPerWeek: number;
  weeks: number;
  minutes?: number;
  equipment: string[];
  progression: string;
  phases?: Phase[];
  deloads?: number[];
  days: PlanDay[];
}

export interface Catalogue {
  exercises: CatExercise[];
  plans: ClientPlan[];
  patterns: Record<string, string>;
}

export function catalogue(): Catalogue {
  const el = document.getElementById('catalogue');
  return el ? JSON.parse(el.textContent || '{}') : { exercises: [], plans: [], patterns: {} };
}

export function base(): string {
  return document.body.dataset.base || '/';
}

export function uid(prefix = ''): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-plan';
}

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** "8-12" → {min: 8, max: 12}; "5" → {min: 5, max: 5}; "30s" / "AMRAP" → null */
export function repRange(reps: string): { min: number; max: number } | null {
  const m = reps.trim().match(/^(\d+)\s*(?:-|–|to)\s*(\d+)$/);
  if (m) return { min: +m[1], max: +m[2] };
  if (/^\d+$/.test(reps.trim())) return { min: +reps, max: +reps };
  return null;
}

/** Estimated one-rep max (Epley). Only meaningful up to ~12 reps. */
export function e1rm(kg: number, reps: number): number {
  if (!kg || !reps) return 0;
  return reps === 1 ? kg : kg * (1 + reps / 30);
}

export function roundTo(n: number, step: number): number {
  return Math.round(n / step) * step;
}

export function fmtKg(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '–';
  return (Math.round(n * 100) / 100).toString();
}

let toastTimer: number | undefined;
export function toast(msg: string) {
  let el = document.querySelector<HTMLDivElement>('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (el!.hidden = true), 2600);
}

export function download(filename: string, text: string, type = 'text/plain') {
  const blob = new Blob([text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** YAML in exactly the shape src/content/plans/*.yaml expects, so it can be committed as-is. */
export function planToYaml(p: ClientPlan): string {
  const q = (s: string) => (/^[\w .,'()&/+-]*$/.test(s) && !/^[\d-]/.test(s) && !/: /.test(s) ? s : JSON.stringify(s));
  const lines: string[] = [];
  lines.push(`title: ${q(p.title)}`);
  lines.push(`summary: ${q(p.summary || 'My own plan, built in the planner.')}`);
  lines.push(`goal: ${p.goal}`);
  lines.push(`level: ${p.level}`);
  lines.push(`daysPerWeek: ${p.daysPerWeek}`);
  lines.push(`weeks: ${p.weeks}`);
  if (p.minutes) lines.push(`minutes: ${p.minutes}`);
  lines.push(`equipment: [${p.equipment.join(', ')}]`);
  lines.push(`created: ${new Date().toISOString().slice(0, 10)}`);
  lines.push(`progression: ${JSON.stringify(p.progression)}`);
  if (p.deloads?.length) lines.push(`deloads: [${p.deloads.join(', ')}]`);
  if (p.phases?.length) {
    lines.push('phases:');
    for (const ph of p.phases) lines.push(`  - { weeks: ${JSON.stringify(ph.weeks)}, name: ${JSON.stringify(ph.name)}, detail: ${JSON.stringify(ph.detail)} }`);
  }
  lines.push('days:');
  for (const d of p.days) {
    lines.push(`  - name: ${q(d.name)}`);
    if (d.focus) lines.push(`    focus: ${q(d.focus)}`);
    lines.push('    exercises:');
    for (const x of d.exercises) {
      const parts = [`exercise: ${x.id}`, `sets: ${x.sets}`, `reps: ${JSON.stringify(x.reps)}`];
      if (x.rest) parts.push(`rest: ${JSON.stringify(x.rest)}`);
      if (x.rir !== undefined && x.rir !== null && !Number.isNaN(x.rir)) parts.push(`rir: ${x.rir}`);
      if (x.notes) parts.push(`notes: ${JSON.stringify(x.notes)}`);
      lines.push(`      - { ${parts.join(', ')} }`);
    }
    if (d.finisher) lines.push(`    finisher: ${JSON.stringify(d.finisher)}`);
  }
  return lines.join('\n') + '\n';
}

/** Tiny dependency-free SVG line chart in the site's hand-drawn style. */
