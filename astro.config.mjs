import { defineConfig } from 'astro/config';

// Na Vercel, este é o domínio de produção do projeto. Ao adicionar allanfm.dev lá
// e publicar de novo, o site passa a usar o endereço novo sozinho.
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'allan-dev-seven.vercel.app';

export default defineConfig({
  site: `https://${dominio}`,
  output: 'static',
  trailingSlash: 'ignore',
  markdown: {
    shikiConfig: {
      theme: 'github-light-default',
      wrap: true,
    },
  },
});
