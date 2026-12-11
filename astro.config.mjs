import { defineConfig } from 'astro/config';
import site from './src/data/site.json' with { type: 'json' };

// The public address of the site is set in the admin (Site settings > Site address).
// BASE_PATH is only needed when the site lives in a sub-folder,
// for example https://username.github.io/portfolio/ -> BASE_PATH=/portfolio
export default defineConfig({
  site: site.siteUrl || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: false,
    },
  },
});
