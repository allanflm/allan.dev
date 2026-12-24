---
lang: pt
slugKey: sap-s4hana-para-databricks
altSlug: sap-s4hana-to-databricks
order: 2
title: "Troca de ferramenta paga por componente interno na replicação SAP S/4HANA para Databricks"
summary: "Atuei na validação e comparação da troca de uma ferramenta comercial por um componente interno híbrido no Databricks. Carga inicial confirmada acima de 22 milhões de linhas em uma tabela central e economia confirmada de cerca de US$ 1.412/ano em duas tabelas, registrando com transparência o limite real de paralelismo no driver."
seoDescription: "Case real de migração de replicação SAP S/4HANA para Databricks trocando ferramenta comercial por componente interno, com 22M+ linhas e economia confirmada."
stack: "Databricks, PySpark, SQL, Delta Lake, Unity Catalog, SAP S/4HANA"
role: "Data Engineer júnior (alocado em cliente)"
demand: "Substituir a ferramenta paga que replicava o SAP S/4HANA"
scene: "replicacao"
relatedUrl: "https://github.com/allanflm/cdc-lakehouse"
relatedLabel: "cdc-lakehouse"
sceneAlt: "Um computador, um motor e uma tabela em sequência: os dados saem do SAP, passam pelo componente e chegam à réplica."
plainTitle: "Trocando uma ferramenta paga por uma feita em casa"
problem: "Um cliente pagava uma ferramenta de mercado para copiar tabelas do SAP para o Databricks, e cada falha era difícil de investigar. O time criou um componente próprio."
did: "Meu papel foi comparar os dois. Conferi se os dados batiam, medi tempo e custo e registrei quantas tabelas dá para rodar ao mesmo tempo sem derrubar o processo."
outcome: "Mais de 22 milhões de linhas conferidas em uma tabela, sem divergência"
flows:
  - steps:
      - {"piece": "pc", "name": "SAP S/4HANA", "note": "tabelas e CDS Views"}
      - {"piece": "tabela", "name": "Camada raw", "note": "guarda todas as mudanças"}
      - {"piece": "motor", "name": "Componente interno", "note": "carga completa e incremental, 15 tabelas por vez"}
      - {"piece": "tabela", "name": "Réplica", "note": "última versão de cada registro"}
---

## Contexto

Um cliente corporativo replicava tabelas do SAP S/4HANA para o Databricks usando uma ferramenta comercial de mercado. Além do custo recorrente de operação, qualquer ajuste fino ou investigação de falha esbarrava numa camada proprietária difícil de depurar entre a camada raw e as réplicas Delta.

O time de engenharia desenvolveu um componente interno híbrido no Databricks para assumir essa replicação. Minha responsabilidade foi conduzir validações controladas contra a raw de produção, medir tempo de carga full e incremental, comparar custos de forma honesta e expor limites operacionais antes da virada definitiva.

## Restrições

- **Zero tolerância a perda silenciosa.** Tabelas financeiras e logísticas do SAP abastecem relatórios críticos; chaves primárias e versões mais recentes precisavam bater 100% com a origem raw.
- **Sem inflar números de FinOps.** Havia comparativos feitos em janelas e configurações de cluster distintas. Números de estudos diferentes nunca podiam ser somados para criar uma economia artificial maior.
- **Ambiente de produção compartilhado.** Todos os notebooks de conferência precisavam rodar estritamente em modo somente-leitura na raw de produção para nunca impactar jobs ativos.

## Arquitetura

O componente interno lê os registros de mudança da camada raw Delta (preservando flags de operação e colunas de ordenação temporal) e aplica cargas full ou `MERGE` incremental nas réplicas governadas no Unity Catalog.

Em vez de virar o catálogo inteiro de uma vez, avaliamos o componente nos modos batch, streaming e híbrido em tabelas financeiras e de pricing pesadas e em tabelas operacionais menores, comparando tempo de execução, integridade e custo anual contra o fluxo anterior.

## Decisões e alternativas descartadas

- **Adotar virada incremental em vez de big-bang.** O ganho foi expressivo nas tabelas pesadas e discreto nas menores. Mostrar essa diferença com clareza à liderança evitou prometer redução uniforme em todo o catálogo.
- **Descartar benchmarks paralelos sem validade estatística.** Durante o teste da carga inicial acima de 22 milhões de linhas, rodar o processo antigo e o novo ao mesmo tempo gerou disputa de CPU. Sinalizei a comparação de tempo como estatisticamente inválida em vez de reportar um ganho distorcido.
- **Reduzir o paralelismo para lotes de 15 tabelas.** Quando 30 tabelas rodaram juntas no mesmo workflow, 17 falharam com `DriverError` por falta de memória no driver. Em vez de mascarar com retries, documentamos o teto e dividimos a execução em lotes de 15 enquanto o dimensionamento do driver era revisado.

## Resultado

- Validei uma carga inicial acima de **22 milhões de linhas** em uma tabela central de itens SAP com zero divergência contra a raw.
- Confirmei uma economia aproximada de **US$ 1.412/ano** em duas tabelas pesadas no comparativo FinOps direto entre a ferramenta comercial e o componente interno.
- Entreguei um resumo executivo de uma página e o registro técnico separando ganhos grandes em cargas pesadas, ganhos modestos em cargas pequenas e o limite aberto de paralelismo.

## O que eu faria diferente

- **Padronizar o dimensionamento de cluster antes de comparar ferramentas.** Clusters superdimensionados distorcem o custo tanto da linha de base quanto do candidato; travar políticas e famílias de máquina primeiro deixa o estudo FinOps mais limpo.
- **Isolar janelas de benchmark desde o primeiro teste.** Agendar o fluxo antigo e o novo em janelas separadas ou compute isolado evita perder horas de teste por disputa de CPU.
- **Testar curva de paralelismo progressiva (5, 10, 15, 20 tabelas).** Medir a memória do driver em degraus teria revelado o limite antes de subir as 30 tabelas de uma vez.
