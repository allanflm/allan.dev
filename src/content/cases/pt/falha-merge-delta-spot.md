---
lang: pt
slugKey: falha-merge-delta-spot
altSlug: delta-merge-spot-failure
order: 3
title: "Investigação de falhas de MERGE em Delta numa tabela de 500+ colunas em instâncias spot"
summary: "Investiguei falhas intermitentes de MERGE com CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND numa tabela financeira SAP de mais de 500 colunas rodando em instâncias AWS spot. Isolei a perda de blocos materializados quando executores spot eram encerrados e estabilizei o fluxo com materializeSource."
seoDescription: "Postmortem real em produção no Databricks: correção de CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND em MERGE Delta de 500+ colunas usando materializeSource."
stack: "Databricks, Delta Lake, PySpark, AWS Spot Instances"
role: "Data Engineer júnior (alocado em cliente)"
demand: "Estabilizar a carga incremental de uma tabela financeira do SAP"
scene: "spot"
sceneAlt: "Dois servidores e um motor ao lado de uma base vazia, onde havia um servidor que foi retirado."
plainTitle: "Uma carga que caía no meio do caminho"
problem: "A carga de uma tabela financeira com mais de 500 colunas falhava de vez em quando, sem padrão aparente. Cada queda queimava horas de cluster e atrasava as tabelas seguintes."
did: "Descobri que a AWS retirava máquinas spot, que são mais baratas, enquanto a carga ainda precisava dos dados guardados nelas. Mudei uma configuração do Spark e a carga parou de depender dessas cópias."
outcome: "Erro eliminado com uma única configuração, mantendo as máquinas mais baratas"
flows:
  - steps:
      - {"piece": "tabela", "name": "Tabela de origem", "note": "mais de 500 colunas"}
      - {"piece": "banco", "name": "Máquina spot", "gone": true, "note": "guarda uma cópia temporária e é retirada", "state": "err"}
      - {"piece": "motor", "name": "MERGE", "note": "procura a cópia, não acha e aborta", "state": "err"}
    label: "Antes"
  - steps:
      - {"piece": "tabela", "name": "Tabela de origem", "note": "a mesma tabela"}
      - {"piece": "motor", "name": "MERGE", "note": "relê direto da origem", "state": "ok"}
      - {"piece": "tabela", "name": "Tabela atualizada", "note": "sem mudar o SQL", "state": "ok"}
    label: "Depois"
---

## Contexto

Uma tabela Delta financeira vinda do SAP com mais de 500 colunas executava `MERGE` incremental em clusters Databricks com workers em instâncias AWS spot. O pipeline não falhava de forma determinística em uma linha específica nem após mudança de schema. Em vez disso, rodava por um longo período e abortava no meio do caminho lançando `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND`.

Como tabelas muito largas custam caro para reprocessar, cada `MERGE` interrompido queimava horas de cluster e atrasava tabelas dependentes.

## Restrições

- **O schema largo não podia ser reduzido.** Os consumidores downstream dependiam da réplica fiel com todas as mais de 500 colunas da estrutura financeira SAP.
- **Sem migração generalizada para on-demand.** Instâncias spot existiam para conter o orçamento de nuvem; sugerir troca total para on-demand sem provar a causa raiz seria descartado.
- **Raio de impacto mínimo.** A correção precisava ser configurável e reversível, sem reescrever o componente compartilhado de replicação para o restante das tabelas.

## Arquitetura

Durante um `MERGE` no Delta Lake, o Databricks pode ler o DataFrame de origem mais de uma vez (por exemplo, primeiro para identificar os arquivos afetados e depois para executar a escrita). Para garantir consistência entre passadas quando a fonte pode ser não determinística ou cara de recomputar, o motor materializa a origem em blocos RDD distribuídos nos executores.

Numa tabela de 500+ colunas rodando em workers AWS spot, essa otimização vira um ponto frágil:

1. **Sintoma:** `MERGE` em produção aborta no meio da execução com `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND`.
2. **Hipóteses iniciais descartadas:** corrupção no transaction log do Delta, chave primária incorreta ou erro de SQL no componente. A integridade da tabela destino estava íntegra e execuções menores passavam sem mudar uma linha de código.
3. **Causa raiz:** a AWS encerrava um ou mais executores spot enquanto o `MERGE` ainda dependia de blocos RDD materializados naqueles nós. Quando o Spark tentava reler o bloco perdido, a recuperação falhava e derrubava o job.

```python
# Configuração Spark aplicada para evitar perda de blocos RDD voláteis em nós spot
spark.conf.set("spark.databricks.delta.merge.materializeSource", "none")

# Alternativa quando reler a origem custa mais que persistir em disco local:
# configurar o armazenamento da materialização do MERGE como DISK_ONLY
```

## Decisões e alternativas descartadas

- **Configurar `spark.databricks.delta.merge.materializeSource = none` (com `DISK_ONLY` como alternativa).** Como nossa origem já é uma tabela Delta determinística lida num snapshot fixo, desativar a materialização volátil removeu a dependência de blocos em executores spot sem alterar a lógica do `MERGE`.
- **Descartar a troca do cluster inteiro para on-demand.** Migrar todos os workers para on-demand esconderia o problema elevando a fatura mensal. Ajustar a materialização preservou a economia das instâncias spot removendo o gatilho do erro.
- **Descartar particionamento vertical da tabela de 500 colunas.** Quebrar a tabela em vários blocos de colunas violaria contratos SQL downstream e adicionaria joins em todos os consumidores.

## Resultado

- Eliminei os aborts por `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND` no `MERGE` da tabela de 500+ colunas com uma única configuração Spark reversível.
- Mantive o perfil de custo com instâncias spot e o código compartilhado de replicação intacto.

## O que eu faria diferente

- **Correlacionar logs do driver com eventos de interrupção spot automaticamente.** No mesmo ambiente, retiradas em massa de spot pela AWS também causaram filas de 25 minutos na subida de cluster (`ADD_NODES_FAILED`). Mostrar eventos de preemption junto aos alertas de falha corta o tempo de triagem pela metade.
- **Manter o driver em on-demand e workers em spot com fallback.** Combinar driver on-demand com o ajuste de `materializeSource` em merges largos entrega uma linha de base muito mais previsível.
- **Medir `materializeSource = none` contra `DISK_ONLY` em cargas full.** Quando há transformações caras antes do `MERGE`, `none` relê a fonte duas vezes; comparar os dois tempos explicitamente evita trocar estabilidade por I/O desnecessário.
