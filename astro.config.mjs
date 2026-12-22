import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://allan-dev-seven.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  markdown: {
    shikiConfig: {
      theme: 'github-light-default',
      wrap: true,
    },
  },
});
