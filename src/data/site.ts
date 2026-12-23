export type Lang = 'en' | 'pt';

export const SITE = {
  name: 'Allan Felipe Malinoski',
  shortName: 'Allan Malinoski',
  url: 'https://allan-dev-seven.vercel.app',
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
      title: 'Allan Malinoski, Data Engineer on Databricks',
      description:
        'Data Engineer at Hvar Consulting. Five real projects explained in plain language: SAP to Databricks, data validation, Spark failures and AI agents.',
    },
    hero: {
      headline: 'I’m Allan. I move company data into Databricks and check that it arrived right.',
      body: 'Junior Data Engineer at Hvar Consulting, in Mafra, Brazil. I work inside client teams, mostly with SAP data and, more recently, with AI agents that answer questions about it.',
      cta: 'See the projects',
      portraitAlt: 'Portrait of Allan Malinoski',
      sceneAlt:
        'Pixel art: a server sends data to an engine, which feeds a store with bronze, silver and gold layers, which feeds a dashboard.',
    },
    projects: {
      heading: 'Projects',
      desc: 'Work done for real clients, whose names I leave out.',
      read: 'Read the project',
    },
    about: {
      heading: 'About me',
      body: [
        'Before suggesting a new tool, I look at what is breaking and what it costs. I change one thing at a time, and I write down what I ruled out and why, so the team can question the decision later.',
        'My next step is a role as a Forward Deployed Engineer or Solutions Architect, close to the client and to the code.',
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
      title: 'Allan Malinoski, Data Engineer em Databricks',
      description:
        'Data Engineer na Hvar Consulting. Cinco projetos reais explicados em linguagem simples: SAP para Databricks, validação de dados, falhas no Spark e agentes de IA.',
    },
    hero: {
      headline: 'Sou o Allan. Levo dados de empresas para o Databricks e confiro se chegaram certos.',
      body: 'Data Engineer júnior na Hvar Consulting, em Mafra, SC. Trabalho dentro do time do cliente, quase sempre com dados do SAP e, mais recentemente, com agentes de IA que respondem perguntas sobre eles.',
      cta: 'Ver os projetos',
      portraitAlt: 'Retrato de Allan Malinoski',
      sceneAlt:
        'Pixel art: um servidor envia dados a um motor, que alimenta um armazenamento com camadas bronze, prata e ouro, que alimenta um painel.',
    },
    projects: {
      heading: 'Projetos',
      desc: 'Trabalhos feitos em clientes reais, sem citar o nome deles.',
      read: 'Ler o projeto',
    },
    about: {
      heading: 'Sobre mim',
      body: [
        'Antes de sugerir uma ferramenta nova, olho o que está quebrando e quanto custa. Mudo uma coisa por vez e escrevo o que descartei e por quê, para o time poder questionar a decisão depois.',
        'Meu próximo passo é atuar como Forward Deployed Engineer ou Solutions Architect, perto do cliente e do código.',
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
  },
} as const;
