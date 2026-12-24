---
lang: pt
slugKey: validacao-origem-destino
altSlug: origin-target-validation
order: 4
title: "Validação entre origem e réplica sem falsos positivos de exclusão"
summary: "Criei um framework de validação de 7 pontos orientado a configuração que compara raw SAP e réplica Databricks usando um ponteiro dinâmico de corte para zerar falsos positivos de janela. Com ele, provei dois bugs reais de propagação de exclusões (100% de falha no batch e registros D gravados na carga inicial)."
seoDescription: "Framework de validação no Databricks que elimina falsos positivos de exclusão com ponteiro MAX(delta_col) e comprova bugs reais de propagação de deletes."
stack: "Databricks, PySpark, SQL, Delta Lake, Python"
role: "Data Engineer júnior (alocado em cliente)"
demand: "Validar a réplica do SAP no Databricks contra a origem"
scene: "validacao"
sceneAlt: "Duas tabelas ligadas ao mesmo monitor, que compara uma com a outra."
plainTitle: "Conferindo se nada se perdeu na cópia"
problem: "Comparar a origem com a cópia no Databricks dava alarme falso o tempo todo, porque a origem continua recebendo dados depois que a cópia termina."
did: "Criei um notebook com 7 verificações que compara as duas até o mesmo instante. Com ele provei dois bugs que deixavam na cópia registros já excluídos na origem."
outcome: "Mais de 1,68 bilhão de registros conferidos em três tabelas, sem divergência"
flows:
  - steps:
      - {"piece": "tabela", "name": "Origem", "note": "histórico completo, com as exclusões"}
      - {"piece": "motor", "name": "Corte", "note": "lê só até o último instante da cópia"}
      - {"piece": "motor", "name": "7 verificações", "note": "contagem, versões, exclusões e duplicados"}
      - {"piece": "monitor", "name": "Veredito", "note": "OK, ou onde está a falha"}
---

## Contexto

Validar uma migração de raw SAP para réplica no Databricks parece trivial até comparar duas tabelas vivas em produção. Um `COUNT(*)` simples gera falsos alarmes o tempo todo: a raw guarda todo o histórico e os marcadores `opflag = 'D'`, enquanto a réplica deve manter apenas a última versão ativa por chave primária. Pior: se a raw receber registros novos depois que o job da réplica terminou, uma comparação ingênua acusa perda onde existe apenas defasagem normal entre execuções.

Ao mesmo tempo, exclusões não estavam saindo de forma confiável das réplicas, e o time precisava de evidência reproduzível antes de mexer no componente compartilhado.

## Restrições

- **Estritamente somente-leitura na raw de produção.** A validação nunca podia alterar dados de origem nem de destino.
- **Reutilizável em dezenas de tabelas SAP com PKs e colunas de delta diferentes.** Hardcodar nomes de coluna por tabela tornaria cada lote lento e frágil.
- **Zero veredito verde falso.** Se uma query Spark falhasse no meio do notebook, o resumo jamais podia transformar nulo em `0` e imprimir `OK`.

## Arquitetura

Construí um notebook de validação de 7 pontos orientado por um dicionário único `TABELAS` (`pks`, `delta_cols`, `raw`, `replica` e corte manual opcional).

O mecanismo central é o **ponteiro dinâmico de corte**: antes de comparar origem e destino, o framework lê `MAX(delta_col)` da réplica, limita a leitura da raw até esse instante e extrai a última versão vigente por chave primária com `ROW_NUMBER()`:

```sql
CREATE OR REPLACE TEMP VIEW raw_last AS
WITH ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (
           PARTITION BY mandt, vbeln, posnr
           ORDER BY aedattm DESC, aerecno DESC
         ) AS rn
  FROM tabela_raw
  WHERE aedattm <= (SELECT MAX(aedattm) FROM tabela_replica)
)
SELECT * FROM ranked WHERE rn = 1;
```

A partir de `raw_last`, o framework executa sete verificações em sequência:

1. **Sanity check:** existência das colunas de controle (`opflag`, `timestamp_ingestion`), chaves primárias e ponteiro.
2. **Carga inicial:** confere se restou qualquer linha `opflag = 'D'` gravada indevidamente na réplica.
3. **Deleções propagadas, volumetria e duplicidade:** verifica chaves cuja última versão na raw é `'D'` (não podem existir na réplica), compara total esperado de chaves ativas contra chaves distintas na réplica e checa duplicação de PK.
4. **Conciliação de versão:** compara `delta_cols` entre origem e réplica para chaves ativas.
5. **Monotonicidade por `timestamp_ingestion`:** usa `LAG()` para garantir que o ponteiro nunca retrocede entre execuções.
6. **Delta entre execuções:** compara a última execução contra a anterior.
7. **Separação full × incrementais:** separa o primeiro `timestamp_ingestion` (carga full) das rodadas seguintes para isolar exatamente *em qual etapa* um `D` entrou na réplica.

## Decisões e alternativas descartadas

- **Ponteiro dinâmico `MAX(delta_col)` em vez de pausar a ingestão.** Parar a raw de produção para conferir contagem era inviável. Limitar a leitura pelo ponteiro da réplica eliminou falsos positivos de janela sem esconder divergências reais (chegou a explicar uma diferença pontual de 2 linhas causada por um documento criado e excluído em seis minutos entre duas rodadas).
- **Calcular vereditos em dicts Python puros em vez de pandas.** Nos primeiros testes, apareceu uma armadilha sutil: em pandas, `pd.NA == 0` retorna `pd.NA`, e um `fillna(0)` esconderia uma query com falha como se tivesse `0` divergências. Manter os resultados em dicionários Python com checagem explícita de `None` impediu falsos positivos de sucesso.
- **Separar automaticamente carga full e incrementais.** Essa verificação isolou dois bugs distintos no componente:
  - **Bug de delete no modo batch:** `100%` de falha na propagação de exclusões em duas tabelas testadas (`1.101/1.101` e `8.988/8.988`) porque o leitor batch descartava linhas `'D'` na leitura e o writer não recebia o comando de delete.
  - **Vazamento de `'D'` na carga inicial:** cargas full/streaming inseriam registros `opflag = 'D'` (`10.181`, `10.404` e `226.602` linhas em tabelas de teste) porque o `WHEN NOT MATCHED THEN INSERT` não filtrava `AND source.opflag != 'D'`.

```sql
-- Guarda sugerida e aplicada para impedir inserção de registros já excluídos na carga inicial
WHEN NOT MATCHED AND source.opflag != 'D' THEN INSERT *
```

## Resultado

- Comprovei os dois bugs de exclusão com evidência reproduzível linha a linha, destravando a correção no componente de replicação.
- Revalidei as tabelas após a correção com **`qtd_D = 0`** e 100% de propagação de exclusões (`1.587/1.587` e `1.307/1.307` nas rodadas pós-correção).
- Validei múltiplas tabelas sem falsos alertas de exclusão, incluindo reconciliação em larga escala somando mais de **1,68 bilhão de registros** em três grandes tabelas SAP com zero divergência.

## O que eu faria diferente

- **Empacotar a lógica de validação em um módulo Python versionado com testes unitários.** Manter helpers dentro do notebook agilizou a migração, mas extrair os construtores de SQL e o cálculo de veredito para um pacote testado (como fiz no repositório `rosetta`) dá mais segurança para outros engenheiros evoluírem o código.
- **Exigir coluna de desempate temporal por padrão em tabelas SAP de alta frequência.** Em tabelas financeiras, um corte no meio de linhas com o mesmo timestamp pode replicar um documento pela metade; impor desempate secundário (`aerecno`) reduz esse risco.
- **Persistir o histórico das validações em uma tabela Delta de governança.** Transformar o veredito do notebook em log diário permite disparar alertas antes que o negócio perceba uma tabela atrasada.
