// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkCallouts from './src/plugins/remark-callouts.mjs';

// Served as a GitHub Pages project site: https://sqltechhead.github.io/fitness_tracker/
// For a custom domain (e.g. fitnesstracker.co.uk), set SITE to it and BASE to '/'.
const SITE = process.env.SITE ?? 'https://sqltechhead.github.io';
const BASE = process.env.BASE ?? '/fitness_tracker';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkCallouts] }),
  },
});
