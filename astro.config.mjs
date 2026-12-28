// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tuckers.place',
  output: 'static',
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
