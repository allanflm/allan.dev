export type Lang = 'en' | 'pt';

export const SITE = {
  name: 'Allan Felipe Malinoski',
  shortName: 'Allan Malinoski',
  url: 'https://allan-dev-seven.vercel.app',
  email: 'allanfelipedk@gmail.com',
  linkedin: 'https://www.linkedin.com/in/allanflm',
  github: 'https://github.com/allanflm',
  cloneTabnewsRepo: 'https://github.com/allanflm/clone-tabnews-ia',
  sapDocGenRepo: 'https://github.com/allanflm/sap-databricks-doc-gen',
  certifications: [
    {
      issuer: 'Databricks',
      name: 'Databricks Certified Data Engineer Associate',
      url: 'https://credentials.databricks.com/0557250c-17da-4994-9ec9-dcbd6004c579#acc.I5eUGyPR',
    },
    {
      issuer: 'Google Cloud',
      name: 'Associate Cloud Engineer',
      url: 'https://www.credly.com/badges/33efdcb8-f32c-4dcc-8b00-e15291a15c3f',
    },
    {
      issuer: 'Google Cloud',
      name: 'Cloud Digital Leader',
      url: 'https://www.credly.com/badges/e196cc9b-1ab4-46f2-a95b-b2b11f430d44/public_url',
    },
  ],
} as const;

export const UI = {
  en: {
    langAttr: 'en',
    homeHref: '/',
    altLangHref: '/pt/',
    nav: {
      cases: 'Cases',
      approach: 'How I work',
      credentials: 'Credentials',
      contact: 'Contact',
    },
    meta: {
      title: 'Allan Felipe Malinoski, Data Engineer on Databricks',
      description:
        'Junior Data Engineer at Hvar Consulting documenting production Databricks cases: SAP S/4HANA replication, Delta MERGE spot failures, validation, 282-entity docs, and Genie evaluation.',
    },
    hero: {
      headline: 'SAP pipelines, Delta merges, and Genie evals in production.',
      introStrong: 'Allan Felipe Malinoski,',
      introBody:
        'junior Data Engineer at Hvar Consulting in Mafra, SC. Embedded with enterprise clients on Databricks, building toward AI FDE and Solutions Architect roles.',
      cta: 'Read the 5 cases',
    },
    casesSection: {
      heading: 'Selected production cases',
      desc: 'Five client engagements with client names omitted. Each page covers constraints, architecture, discarded options, and what I would change today.',
      readCasePrefix: 'Read:',
      evidenceCaption: 'Three real failures caught and fixed in Genie benchmarks:',
      evidenceHeaders: ['Failure observed', 'Root cause', 'Applied fix'],
      evidenceRows: [
        [
          'State code confused with branch code',
          'Model guessed state from a 3-letter branch acronym',
          'Explicit lookup table and domain rule',
        ],
        [
          'Valid answers scored as wrong',
          'Evaluator checked only the final SQL query, hitting a diagnostic tail query',
          'Updated ground truth and banned trailing diagnostic queries',
        ],
        [
          'Lineage agent returned 1 notebook instead of 17',
          'Capture table required both source and target present on the same row',
          'Entity-level lineage table and dedicated SQL function',
        ],
      ],
    },
    approachSection: {
      heading: 'How I work with clients',
      desc: 'Four habits I picked up debugging SAP loads, Delta merges, and Genie spaces inside client workspaces.',
      items: [
        {
          title: 'Start from cost and failure modes',
          body: 'Before recommending a rewrite or a new tool, I measure what fails in production, what burns monthly compute budget, and what the client team will need to support after handoff.',
        },
        {
          title: 'Isolate one hypothesis at a time',
          body: 'When a 500-column Delta MERGE breaks on spot nodes or deletes disappear between raw and replica, guessing wastes cluster hours. I narrow the reproduction, prove the root cause, and keep fixes reversible.',
        },
        {
          title: 'Turn repetitive delivery into code',
          body: 'When a task repeats across 282 SAP entities or every table reconciliation cycle, I replace manual checklists with parameterized notebooks and strict validation rules.',
        },
        {
          title: 'Document trade-offs plainly',
          body: 'I record what we shipped, what we ruled out, and what risk remains open so both platform engineers and business leads can audit the decision without decoding jargon.',
        },
      ],
    },
    credentialsSection: {
      heading: 'Credentials, stack, and 2027 plan',
      rows: [
        {
          key: 'Current role',
          val: 'Junior Data Engineer at Hvar Consulting (embedded with enterprise clients, Mafra, SC)',
        },
        {
          key: 'Core stack',
          val: 'Databricks, PySpark, SQL, Delta Lake, Unity Catalog, SAP S/4HANA data, Databricks Genie and Apps',
        },
        {
          key: 'Education',
          val: 'Systems Analysis and Development (UNOPAR, Brazil)',
        },
        {
          key: 'English level',
          val: 'Basic English (technical reading and writing; actively improving spoken fluency)',
        },
        {
          key: '2027 plan',
          val: 'Databricks Certified Generative AI Engineer Associate and Databricks Certified Data Engineer Professional',
        },
        {
          key: 'Full-stack workflow note',
          val: 'On GitHub I also maintain clone-tabnews-ia (Next.js, PostgreSQL, Docker, E2E Vitest) built with AI coding agents. I list it here separately as software engineering practice, not as a production GenAI product.',
          linkHref: SITE.cloneTabnewsRepo,
          linkLabel: 'View clone-tabnews-ia',
        },
      ],
      certHeading: 'Verified certifications',
      verifyLabel: 'Verify credential',
    },
    contactSection: {
      heading: 'Contact',
      body: 'If you are hiring for early-career Forward Deployed Engineer or Databricks-focused Solutions Architect tracks, or want to question any architectural trade-off in these cases, email me directly.',
      cta: 'Email allanfelipedk@gmail.com',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
    },
    footer: {
      note: 'Allan Felipe Malinoski · Mafra, SC, Brazil · Independent portfolio, not affiliated with Databricks.',
      top: 'Back to top',
    },
    casePage: {
      backToAll: 'All cases',
      roleLabel: 'Role',
      scopeLabel: 'Scope',
      resultLabel: 'Verified result',
      stackLabel: 'Stack',
      notesTitle: 'Technical notes',
      sectionsTitle: 'On this page',
      diagramTitle: 'Architecture diagram',
      diagramHint: 'Swipe horizontally to inspect the full diagram',
      prevCase: 'Previous case',
      nextCase: 'Next case',
      openRepo: 'Public repository',
    },
  },
  pt: {
    langAttr: 'pt-BR',
    homeHref: '/pt/',
    altLangHref: '/',
    nav: {
      cases: 'Cases',
      approach: 'Como trabalho',
      credentials: 'Credenciais',
      contact: 'Contato',
    },
    meta: {
      title: 'Allan Felipe Malinoski, Data Engineer em Databricks',
      description:
        'Data Engineer júnior na Hvar Consulting com cases reais em produção no Databricks: replicação SAP S/4HANA, falhas de MERGE em spot, validação, documentação de 282 entidades e avaliação de agentes Genie.',
    },
    hero: {
      headline: 'Pipelines SAP, merges em Delta e benchmarks de Genie em produção.',
      introStrong: 'Allan Felipe Malinoski,',
      introBody:
        'Data Engineer júnior na Hvar Consulting em Mafra, SC. Atuo alocado em clientes no Databricks rumo a vagas de AI FDE e Solutions Architect.',
      cta: 'Ler os 5 cases',
    },
    casesSection: {
      heading: 'Cases reais em produção',
      desc: 'Cinco entregas feitas em clientes corporativos (nomes omitidos). Cada página registra restrições, arquitetura, alternativas descartadas e o que eu faria diferente hoje.',
      readCasePrefix: 'Ler:',
      evidenceCaption: 'Três falhas reais encontradas e corrigidas nos benchmarks do Genie:',
      evidenceHeaders: ['Falha observada', 'Causa raiz', 'Correção aplicada'],
      evidenceRows: [
        [
          'Sigla de filial confundida com estado (UF)',
          'O modelo deduzia o estado pela sigla de 3 letras da filial',
          'Tabela de-para explícita e regra direta nas instruções',
        ],
        [
          'Respostas corretas marcadas como erro',
          'O avaliador comparava apenas o último SQL e caía em query de diagnóstico',
          'Revisão dos gabaritos e proibição de consulta diagnóstica ao final',
        ],
        [
          'Agente de linhagem achava 1 notebook onde havia 17',
          'A tabela de captura exigia origem e destino na mesma linha',
          'Tabela de linhagem por entidade e função SQL dedicada',
        ],
      ],
    },
    approachSection: {
      heading: 'Como trabalho com clientes',
      desc: 'Quatro hábitos que ganhei depurando cargas SAP, merges em Delta e espaços do Genie dentro de workspaces de clientes.',
      items: [
        {
          title: 'Começo pelo modo de falha e pelo custo',
          body: 'Antes de sugerir ferramenta ou reescrita, olho o que quebra de fato em produção, o que consome orçamento todo mês e o que o time do cliente vai precisar sustentar depois.',
        },
        {
          title: 'Isolo uma hipótese antes de mexer em produção',
          body: 'Quando um MERGE de 500 colunas cai em instâncias spot ou exclusões somem entre raw e réplica, chutar desperdiça hora de cluster. Reproduzo o problema no menor recorte possível, provo a causa e aplico correção reversível.',
        },
        {
          title: 'Transformo entrega repetitiva em código',
          body: 'Quando uma rotina se repete em 282 entidades SAP ou a cada rodada de validação, substituo conferência manual por notebooks parametrizados e verificações objetivas.',
        },
        {
          title: 'Registro trade-offs sem rodeio',
          body: 'Deixo claro o que foi escolhido, o que foi descartado e qual risco ficou aberto para que engenharia e liderança consigam questionar a decisão.',
        },
      ],
    },
    credentialsSection: {
      heading: 'Credenciais, stack e meta 2027',
      rows: [
        {
          key: 'Cargo atual',
          val: 'Data Engineer júnior na Hvar Consulting (alocado em clientes, Mafra, SC)',
        },
        {
          key: 'Stack principal',
          val: 'Databricks, PySpark, SQL, Delta Lake, Unity Catalog, dados SAP S/4HANA, Databricks Genie e Apps',
        },
        {
          key: 'Formação',
          val: 'Análise e Desenvolvimento de Sistemas (UNOPAR)',
        },
        {
          key: 'Nível de inglês',
          val: 'Inglês básico (leitura e escrita técnica; em evolução ativa na conversação)',
        },
        {
          key: 'Meta para 2027',
          val: 'Databricks Certified Generative AI Engineer Associate e Databricks Certified Data Engineer Professional',
        },
        {
          key: 'Nota de engenharia full-stack',
          val: 'No GitHub mantenho também o clone-tabnews-ia (Next.js, PostgreSQL, Docker, testes E2E em Vitest) construído com agentes de código. Deixo separado aqui como prática de engenharia de software, não como produto de GenAI em produção.',
          linkHref: SITE.cloneTabnewsRepo,
          linkLabel: 'Ver clone-tabnews-ia',
        },
      ],
      certHeading: 'Certificações verificáveis',
      verifyLabel: 'Verificar credencial',
    },
    contactSection: {
      heading: 'Contato',
      body: 'Se você está contratando para trilhas iniciais de Forward Deployed Engineer ou Solutions Architect com foco em Databricks, ou quiser discutir qualquer decisão técnica dos cases, fale comigo por e-mail.',
      cta: 'Enviar e-mail para allanfelipedk@gmail.com',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
    },
    footer: {
      note: 'Allan Felipe Malinoski · Mafra, SC · Portfólio independente, sem vínculo com a Databricks.',
      top: 'Voltar ao topo',
    },
    casePage: {
      backToAll: 'Todos os cases',
      roleLabel: 'Atuação',
      scopeLabel: 'Escopo',
      resultLabel: 'Resultado verificado',
      stackLabel: 'Stack',
      notesTitle: 'Notas técnicas',
      sectionsTitle: 'Nesta página',
      diagramTitle: 'Diagrama de arquitetura',
      diagramHint: 'Deslize na horizontal para ver o diagrama completo',
      prevCase: 'Case anterior',
      nextCase: 'Próximo case',
      openRepo: 'Repositório público',
    },
  },
} as const;
