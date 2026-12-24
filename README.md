# allanflm.github.io

Portfólio de Allan Felipe Malinoski, Data Engineer trabalhando com agentes de IA. Em português e inglês.

**Site:** https://allanflm.github.io/pt/

![Um servidor envia dados a um motor, que alimenta um armazenamento em camadas, que alimenta um painel](public/img/pixel/hero.gif)

## O que tem no site

| Página | Conteúdo |
|---|---|
| Experiência | Cinco demandas reais de trabalho. Cada uma tem um diagrama em etapas, o problema, o que fiz e o resultado. O nome dos clientes fica de fora |
| Projetos pessoais | O que construo fora do trabalho, com link para o código |
| Sobre e contato | Ferramentas, certificações e e-mail |

## Como rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

O site abre em http://localhost:4321. Para gerar a versão final, use `npm run build`.

## Onde mudar cada coisa

| Quero mudar | Arquivo |
|---|---|
| Textos da página inicial e do menu | `src/data/site.ts` |
| Projetos pessoais | `src/data/personal.ts` |
| Uma demanda de trabalho | `src/content/cases/pt/` e `src/content/cases/en/` |
| Cores, fontes e espaçamento | `src/styles/global.css` |
| Imagens em pixel art | `scripts/gerar-imagens.py` |

Todo texto existe nos dois idiomas. Ao mudar um, mude o outro.

## Como foi feito

- [Astro](https://astro.build), com páginas estáticas e pouco JavaScript.
- Pixel art gerada em Python, com um kit próprio de máquinas isométricas.
- Publicação no GitHub Pages a cada merge na `main`. A Vercel gera a prévia de cada PR.
