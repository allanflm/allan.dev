import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const step = z.object({
  piece: z.enum(['pc', 'banco', 'motor', 'monitor', 'tabela', 'ouro']),
  name: z.string(),
  note: z.string(),
  state: z.enum(['ok', 'err']).optional(),
  // A máquina some no passo seguinte e sobra só a base
  gone: z.boolean().optional(),
});

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    lang: z.enum(['en', 'pt']),
    slugKey: z.string(),
    altSlug: z.string(),
    order: z.number(),
    // O que foi pedido, em uma linha
    demand: z.string(),
    // Versão simples: home e topo da página do projeto
    plainTitle: z.string(),
    problem: z.string(),
    did: z.string(),
    outcome: z.string(),
    scene: z.enum(['genie', 'replicacao', 'spot', 'validacao', 'documentacao']),
    sceneAlt: z.string(),
    flows: z.array(z.object({ label: z.string().optional(), steps: z.array(step).min(2).max(4) })),
    // Versão técnica: título de busca e detalhe
    title: z.string(),
    summary: z.string(),
    seoDescription: z.string(),
    stack: z.string(),
    role: z.string(),
    repoUrl: z.string().url().optional(),
    repoLabel: z.string().optional(),
    // Projeto pessoal público que mostra a mesma ideia
    relatedUrl: z.string().url().optional(),
    relatedLabel: z.string().optional(),
  }),
});

export const collections = { cases };
