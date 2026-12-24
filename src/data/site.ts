export type Lang = 'en' | 'pt';

export const SITE = {
  name: 'Allan Felipe Malinoski',
  email: 'allanfelipedk@gmail.com',
  linkedin: 'https://www.linkedin.com/in/allanflm',
  github: 'https://github.com/allanflm',
  cloneTabnewsRepo: 'https://github.com/allanflm/clone-tabnews-ia',
  stack: [
    { name: 'Databricks', icon: 'databricks' },
    { name: 'Spark', icon: 'spark' },
    { name: 'Delta Lake', icon: 'delta' },
    { name: 'Python', icon: 'python' },
    { name: 'SQL', icon: 'sql' },
  ],
  certifications: [
    {
      name: 'Databricks Certified Data Engineer Associate',
      url: 'https://credentials.databricks.com/0557250c-17da-4994-9ec9-dcbd6004c579#acc.I5eUGyPR',
    },
    {
      name: 'Google Cloud Associate Cloud Engineer',
      url: 'https://www.credly.com/badges/33efdcb8-f32c-4dcc-8b00-e15291a15c3f',
    },
    {
      name: 'Google Cloud Digital Leader',
      url: 'https://www.credly.com/badges/e196cc9b-1ab4-46f2-a95b-b2b11f430d44/public_url',
    },
  ],
} as const;

export const UI = {
  en: {
    langAttr: 'en',
    homeHref: '/',
    altLangHref: '/pt/',
    skip: 'Skip to main content',
    navLabel: 'Primary navigation',
    langLabel: 'Language',
    nav: { projects: 'Projects', about: 'About', contact: 'Contact' },
    meta: {
      title: 'Allan Felipe Malinoski, Data Engineer working with AI agents',
      description:
        'Data Engineer at Hvar Consulting. Five real projects explained in plain language: AI agents, data validation, SAP replication and Spark failures.',
    },
    hero: {
      headline: 'Data Engineer working with AI agents',
      body: 'I’m a junior at Hvar Consulting, in Mafra, Brazil, and I work inside client teams. I build and test agents that answer questions about company data, and I take care of the data behind them.',
      cta: 'See the projects',
      portraitAlt: 'Portrait of Allan Felipe Malinoski',
      sceneAlt:
        'Pixel art: a server sends data to an engine, which feeds a store with bronze, silver and gold layers, which feeds a dashboard.',
    },
    projects: {
      heading: 'Projects',
      desc: 'Real requests I worked on through Hvar Consulting. I leave client names out. Pick one and follow the data.',
      demand: 'The request',
      tools: 'Tools',
      code: 'Code',
      codePrivate: 'Belongs to the client, not public.',
      related: 'A personal project with the same idea:',
      read: 'Read the project',
    },
    about: {
      heading: 'About me',
      body: [
        'Before suggesting a new tool, I look at what is breaking and what it costs. I change one thing at a time, and I write down what I ruled out and why, so the team can question the decision later.',
        'My goal is to work as a Forward Deployed Engineer, or in another role building AI agents, close to the client and to the code.',
      ],
      stackLabel: 'What I use most',
      certLabel: 'Certifications',
      facts: [
        { key: 'Education', val: 'Systems Analysis and Development, Unopar' },
        { key: 'English', val: 'Basic. I read and write technical text and am working on conversation' },
        {
          key: 'Studying for',
          val: 'Databricks Generative AI Engineer Associate and Data Engineer Professional, both in 2027',
        },
      ],
      sideLabel: 'Outside work',
      sideBody: 'A TabNews clone in Next.js and PostgreSQL, built with AI coding agents to practice software engineering.',
      sideLink: 'See the code',
    },
    contact: {
      heading: 'Contact',
      body: 'Hiring, or want to question a decision in one of these projects? Write to me.',
    },
    footer: { note: 'Independent portfolio, not affiliated with Databricks.', top: 'Back to top' },
    casePage: {
      back: 'All projects',
      problem: 'The problem',
      did: 'What I did',
      outcome: 'The result',
      flowTitle: 'How it works',
      techTitle: 'Technical detail',
      toc: 'On this page',
      role: 'Role',
      stack: 'Tools',
      repo: 'Code',
      prev: 'Previous project',
      next: 'Next project',
      pagerLabel: 'Other projects',
      ok: 'Works',
      err: 'Fails',
    },
    stage: { step: 'Step {i} of {n}', back: 'Back', next: 'Next', nextPhase: 'See what changed', restart: 'Start over', phase: 'Moment' },
  },
  pt: {
    langAttr: 'pt-BR',
    homeHref: '/pt/',
    altLangHref: '/',
    skip: 'Pular para o conteúdo principal',
    navLabel: 'Navegação principal',
    langLabel: 'Idioma',
    nav: { projects: 'Projetos', about: 'Sobre', contact: 'Contato' },
    meta: {
      title: 'Allan Felipe Malinoski, Data Engineer com agentes de IA',
      description:
        'Data Engineer na Hvar Consulting. Cinco projetos reais explicados em linguagem simples: agentes de IA, validação de dados, replicação do SAP e falhas no Spark.',
    },
    hero: {
      headline: 'Data Engineer trabalhando com agentes de IA',
      body: 'Sou júnior na Hvar Consulting, em Mafra, SC, e trabalho dentro do time do cliente. Construo e testo agentes que respondem perguntas sobre os dados da empresa, e cuido dos dados por trás deles.',
      cta: 'Ver os projetos',
      portraitAlt: 'Retrato de Allan Felipe Malinoski',
      sceneAlt:
        'Pixel art: um servidor envia dados a um motor, que alimenta um armazenamento com camadas bronze, prata e ouro, que alimenta um painel.',
    },
    projects: {
      heading: 'Projetos',
      desc: 'Demandas reais que atendi pela Hvar Consulting. Não cito o nome dos clientes. Escolha uma e siga o caminho dos dados.',
      demand: 'A demanda',
      tools: 'Ferramentas',
      code: 'Código',
      codePrivate: 'É do cliente, não é público.',
      related: 'Um projeto meu com a mesma ideia:',
      read: 'Ler o projeto',
    },
    about: {
      heading: 'Sobre mim',
      body: [
        'Antes de sugerir uma ferramenta nova, olho o que está quebrando e quanto custa. Mudo uma coisa por vez e escrevo o que descartei e por quê, para o time poder questionar a decisão depois.',
        'Meu objetivo é atuar como Forward Deployed Engineer, ou em outra função com agentes de IA, perto do cliente e do código.',
      ],
      stackLabel: 'O que mais uso',
      certLabel: 'Certificações',
      facts: [
        { key: 'Formação', val: 'Análise e Desenvolvimento de Sistemas, Unopar' },
        { key: 'Inglês', val: 'Básico. Leio e escrevo textos técnicos e estou praticando conversação' },
        {
          key: 'Estudando para',
          val: 'Databricks Generative AI Engineer Associate e Data Engineer Professional, as duas em 2027',
        },
      ],
      sideLabel: 'Fora do trabalho',
      sideBody: 'Um clone do TabNews em Next.js e PostgreSQL, feito com agentes de código para praticar engenharia de software.',
      sideLink: 'Ver o código',
    },
    contact: {
      heading: 'Contato',
      body: 'Está contratando ou quer questionar uma decisão de algum projeto? Me escreva.',
    },
    footer: { note: 'Portfólio independente, sem vínculo com a Databricks.', top: 'Voltar ao topo' },
    casePage: {
      back: 'Todos os projetos',
      problem: 'O problema',
      did: 'O que eu fiz',
      outcome: 'O resultado',
      flowTitle: 'Como funciona',
      techTitle: 'Detalhe técnico',
      toc: 'Nesta página',
      role: 'Atuação',
      stack: 'Ferramentas',
      repo: 'Código',
      prev: 'Projeto anterior',
      next: 'Próximo projeto',
      pagerLabel: 'Outros projetos',
      ok: 'Funciona',
      err: 'Falha',
    },
    stage: { step: 'Passo {i} de {n}', back: 'Voltar', next: 'Próximo', nextPhase: 'Ver o depois', restart: 'Recomeçar', phase: 'Momento' },
  },
} as const;
