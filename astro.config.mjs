import { defineConfig } from 'astro/config';

// Endereço oficial do site. Ao comprar o allanfm.dev, troque aqui.
// A cópia na Vercel também aponta para cá, para o Google mostrar um endereço só.
const dominio = 'allanflm.github.io';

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
