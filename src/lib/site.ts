export const SITE = {
  title: 'Fitness Training',
  tagline: 'Plan. Train. Progress.',
  description:
    'A library of training plans for a garage gym, a planner that builds new ones, and a workout mode to follow them with.',
  author: 'Daniel Connolly',
  github: 'https://github.com/sqltechhead/fitness_tracker',
  // Where "Publish to site" in the planner opens a new plan file
  repo: 'sqltechhead/fitness_tracker',
  branch: 'master',
  plansPath: 'src/content/plans',
  siblings: [
    { label: 'sqlTechHead', href: 'https://sqltechhead.github.io/' },
    { label: 'Connolly Recipes', href: 'https://connollyrecipes.co.uk/' },
  ],
};

/** Prefix an internal path with the site base so links work on a project page or a custom domain. */
export function url(path = '/'): string {
  const raw = import.meta.env.BASE_URL;
  const base = raw.endsWith('/') ? raw : raw + '/';
  return base + path.replace(/^\//, '');
}
