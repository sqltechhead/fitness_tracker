// Everything the browser remembers lives here, in localStorage.
// Keys are prefixed with "ft:" so they don't collide with anything else on the origin.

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

export interface ClientPlan {
  id: string;
  source: 'site' | 'mine';
  title: string;
  summary?: string;
  goal: string;
  level: string;
  daysPerWeek: number;
  weeks: number;
  minutes?: number;
  equipment: string[];
  progression: string;
  days: PlanDay[];
  startedAt?: string;
  updatedAt?: string;
}

export interface LoggedSet {
  kg: number | null;
  reps: number | null;
  done: boolean;
}

export interface LoggedExercise {
  id: string;
  name: string;
  target: Prescription;
  sets: LoggedSet[];
}

export interface Session {
  id: string;
  date: string; // ISO
  planId: string;
  planTitle: string;
  dayIndex: number;
  dayName: string;
  entries: LoggedExercise[];
  notes?: string;
  minutes?: number;
}

export interface Settings {
  increment: number; // kg jump between dumbbells
  equipment: string[];
}

export interface Catalogue {
  exercises: CatExercise[];
  plans: ClientPlan[];
  patterns: Record<string, string>;
}

const KEYS = {
  active: 'ft:activePlan',
  saved: 'ft:savedPlans',
  sessions: 'ft:sessions',
  draft: 'ft:draft',
  bodyweight: 'ft:bodyweight',
  settings: 'ft:settings',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    toast('Could not save — is browser storage turned off?');
  }
}

export const store = {
  activePlan: () => read<ClientPlan | null>(KEYS.active, null),
  setActivePlan: (p: ClientPlan | null) => write(KEYS.active, p),

  savedPlans: () => read<ClientPlan[]>(KEYS.saved, []),
  savePlan(p: ClientPlan) {
    const all = store.savedPlans().filter((x) => x.id !== p.id);
    all.unshift({ ...p, source: 'mine', updatedAt: new Date().toISOString() });
    write(KEYS.saved, all);
  },
  deletePlan(id: string) {
    write(KEYS.saved, store.savedPlans().filter((x) => x.id !== id));
  },

  sessions: () => read<Session[]>(KEYS.sessions, []),
  addSession(s: Session) {
    const all = store.sessions();
    all.push(s);
    all.sort((a, b) => a.date.localeCompare(b.date));
    write(KEYS.sessions, all);
  },
  deleteSession(id: string) {
    write(KEYS.sessions, store.sessions().filter((s) => s.id !== id));
  },

  draft: () => read<Session | null>(KEYS.draft, null),
  setDraft: (s: Session | null) => write(KEYS.draft, s),

  bodyweight: () => read<{ date: string; kg: number }[]>(KEYS.bodyweight, []),
  addBodyweight(date: string, kg: number) {
    const all = store.bodyweight().filter((b) => b.date !== date);
    all.push({ date, kg });
    all.sort((a, b) => a.date.localeCompare(b.date));
    write(KEYS.bodyweight, all);
  },
  deleteBodyweight(date: string) {
    write(KEYS.bodyweight, store.bodyweight().filter((b) => b.date !== date));
  },

  settings: () => ({ increment: 2, equipment: ['dumbbells', 'bench', 'bodyweight'], ...read<Partial<Settings>>(KEYS.settings, {}) }) as Settings,
  setSettings: (s: Settings) => write(KEYS.settings, s),

  backup() {
    const data: Record<string, unknown> = { app: 'fitness_tracker', version: 1, exportedAt: new Date().toISOString() };
    for (const [name, key] of Object.entries(KEYS)) data[name] = read(key, null);
    return data;
  },
  restore(data: Record<string, unknown>) {
    if (data?.app !== 'fitness_tracker') throw new Error('That file is not a Fitness Tracker backup.');
    for (const [name, key] of Object.entries(KEYS)) {
      if (name in data) write(key, data[name]);
    }
  },
};

// ---------------------------------------------------------------- helpers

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

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Date(iso).toLocaleDateString('en-GB', opts);
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** The most recent logged performance of an exercise. */
export function lastPerformance(exerciseId: string, sessions = store.sessions()) {
  for (let i = sessions.length - 1; i >= 0; i--) {
    const entry = sessions[i].entries.find((e) => e.id === exerciseId);
    if (entry && entry.sets.some((s) => s.done && s.reps)) return { session: sessions[i], entry };
  }
  return null;
}

/**
 * Double progression: if every set last time hit the top of the rep range,
 * go up a weight; otherwise stay and add reps.
 */
export function suggestion(target: Prescription, last: LoggedExercise | undefined, increment: number) {
  if (!last) return { kind: 'new' as const, kg: null as number | null, text: 'First time — pick a weight you could lift for a couple more reps than the target.' };
  const done = last.sets.filter((s) => s.done && s.reps);
  const range = repRange(target.reps);
  const topKg = Math.max(0, ...done.map((s) => s.kg ?? 0));
  if (!range || !done.length) return { kind: 'same' as const, kg: topKg || null, text: 'Match or beat last time.' };
  const allTop = done.length >= target.sets && done.every((s) => (s.reps ?? 0) >= range.max);
  if (allTop && topKg > 0) return { kind: 'up' as const, kg: topKg + increment, text: `Hit ${range.max}+ on every set — go up to ${fmtKg(topKg + increment)} kg.` };
  if (allTop) return { kind: 'up' as const, kg: null, text: 'Hit the top of the range — make it harder.' };
  return { kind: 'same' as const, kg: topKg || null, text: `Stay at ${fmtKg(topKg)} kg and add reps.` };
}

/** Week of the plan (1-based) from the date it was started. */
export function planWeek(plan: ClientPlan): number {
  if (!plan.startedAt) return 1;
  const days = (Date.now() - new Date(plan.startedAt).getTime()) / 86_400_000;
  return Math.max(1, Math.floor(days / 7) + 1);
}

/** Which day of the plan comes next, based on the last session logged against it. */
export function nextDayIndex(plan: ClientPlan, sessions = store.sessions()): number {
  const mine = sessions.filter((s) => s.planId === plan.id && (!plan.startedAt || s.date >= plan.startedAt.slice(0, 10)));
  if (!mine.length) return 0;
  return (mine[mine.length - 1].dayIndex + 1) % plan.days.length;
}

export function startPlan(plan: ClientPlan) {
  store.setActivePlan({ ...plan, startedAt: new Date().toISOString() });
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
  lines.push(`created: ${today()}`);
  lines.push(`progression: ${JSON.stringify(p.progression)}`);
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
export function lineChart(points: { x: string; y: number }[], opts: { unit?: string; height?: number } = {}): string {
  const W = 640;
  const H = opts.height ?? 220;
  const pad = { l: 44, r: 16, t: 16, b: 30 };
  if (points.length === 0) return '';
  const ys = points.map((p) => p.y);
  let min = Math.min(...ys);
  let max = Math.max(...ys);
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  min -= span * 0.1;
  max += span * 0.1;
  const x = (i: number) => pad.l + (points.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (points.length - 1));
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.y).toFixed(1)}`).join(' ');
  const ticks = [min + (max - min) * 0.1, (min + max) / 2, max - (max - min) * 0.1];
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart" style="width:100%;height:auto;display:block">
    ${ticks.map((t) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}" stroke="#d3d4d8" stroke-dasharray="4 6"/><text x="${pad.l - 8}" y="${y(t) + 4}" text-anchor="end" fill="#696b73" font-size="12">${fmtKg(Math.round(t * 10) / 10)}</text>`).join('')}
    <path d="${path} L${x(points.length - 1).toFixed(1)} ${H - pad.b} L${x(0).toFixed(1)} ${H - pad.b} Z" fill="#ff3b1f" fill-opacity="0.12"/>
    <path d="${path}" fill="none" stroke="#0e0e10" stroke-width="3" stroke-linejoin="miter"/>
    ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.y)}" r="4.5" fill="#ff3b1f" stroke="#0e0e10" stroke-width="2"><title>${esc(p.x)}: ${fmtKg(Math.round(p.y * 10) / 10)}${opts.unit ?? ''}</title></circle>`).join('')}
    ${points.map((p, i) => (i % labelEvery === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" fill="#696b73" font-size="12">${esc(p.x)}</text>` : '')).join('')}
  </svg>`;
}
