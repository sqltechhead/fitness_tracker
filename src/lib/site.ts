export const SITE = {
  title: 'Fitness Tracker',
  tagline: 'Train. Track. Progress.',
  description:
    'Training plans, an exercise library and a workout log — built for a garage gym and the long game of getting stronger and leaner.',
  author: 'Daniel Connolly',
  github: 'https://github.com/sqltechhead/fitness_tracker',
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
