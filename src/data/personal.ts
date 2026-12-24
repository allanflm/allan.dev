import type { Lang } from './site';

// Projetos pessoais, na ordem em que aparecem. O primeiro é o destaque.
// `building` marca o que ainda não está pronto: o texto diz o que já funciona.
export interface PersonalProject {
  repo: string;
  name: string;
  image: string;
  stack: string;
  building?: boolean;
  text: Record<Lang, string>;
}

export const PERSONAL: PersonalProject[] = [
  {
    repo: 'CraqueView',
    name: 'CraqueView',
    image: 'craqueview',
    stack: 'HTML, CSS, JavaScript',
    text: {
      pt: 'Dashboard para explorar e comparar jogadores de futebol, com cara de jogo: carta que reage ao mouse, campo e gol em 3D.',
      en: 'A dashboard to explore and compare football players that looks like a game: a card that reacts to the mouse, a 3D pitch and a 3D goal.',
    },
  },
  {
    repo: 'cinestream-data-platform',
    name: 'CineStream',
    image: 'cinestream',
    stack: 'SQL Server, Databricks, Postgres',
    building: true,
    text: {
      pt: 'Dados de um streaming fictício, do banco de origem até o Postgres, com carga diária. Falta o dashboard.',
      en: 'Data for a fictional streaming service, from the source database to Postgres, loaded daily. The dashboard is next.',
    },
  },
  {
    repo: 'nexus-br',
    name: 'Nexus BR',
    image: 'nexus',
    stack: 'Riot API, Databricks, Next.js',
    building: true,
    text: {
      pt: 'Partidas de League of Legends do servidor brasileiro. A coleta pela Riot API funciona. Faltam as tabelas finais e o site.',
      en: 'League of Legends matches from the Brazilian server. Collection from the Riot API works. Final tables and the site are next.',
    },
  },
  {
    repo: 'rosetta',
    name: 'Rosetta',
    image: 'rosetta',
    stack: 'Python, SAP CDS, Databricks SQL',
    text: {
      pt: 'Traduz views do SAP S/4HANA para SQL do Databricks. Os testes rodam em segundos, sem precisar de cluster.',
      en: 'Translates SAP S/4HANA views into Databricks SQL. Tests run in seconds, with no cluster needed.',
    },
  },
  {
    repo: 'mlflow-als-serving',
    name: 'mlflow-als-serving',
    image: 'mlflow',
    stack: 'Spark, MLflow, Model Serving',
    text: {
      pt: 'Recomendação de filmes, do dado bruto até uma API que devolve as sugestões para cada pessoa.',
      en: 'Movie recommendations, from raw data to an API that returns suggestions for each person.',
    },
  },
  {
    repo: 'sap-databricks-doc-gen',
    name: 'sap-databricks-doc-gen',
    image: 'documentacao',
    stack: 'Python, Pandas, HTML',
    text: {
      pt: 'Lê uma planilha e gera um documento técnico para cada tabela do SAP. Versão pública do que fiz no trabalho.',
      en: 'Reads a spreadsheet and generates a technical document for each SAP table. Public version of something I built at work.',
    },
  },
];
