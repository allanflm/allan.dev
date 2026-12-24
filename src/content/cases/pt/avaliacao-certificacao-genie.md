---
lang: pt
slugKey: avaliacao-certificacao-genie
altSlug: genie-evaluation-certification
order: 1
title: "Avaliação e homologação de agentes Databricks Genie antes da produção"
summary: "Construí agentes Text-to-SQL no Databricks Genie, revisei 18 benchmarks de avaliação (corrigindo alucinação por sigla e falsos negativos no avaliador de SQL), estruturei um checklist de 24 itens e publiquei um portal interno de certificação em Databricks Apps."
seoDescription: "Case real de construção, avaliação por benchmarks e portal de homologação de agentes Databricks Genie em Databricks Apps."
stack: "Databricks Genie, Unity Catalog, SQL, Databricks Apps"
role: "Data Engineer júnior (alocado em cliente)"
demand: "Colocar agentes Genie no ar só depois de testados e aprovados"
scene: "genie"
sceneAlt: "Um computador e uma tabela tratada ligados ao mesmo motor: a pergunta e os dados chegam juntos ao agente."
plainTitle: "Testando um agente de IA antes de liberar para a empresa"
problem: "Times de negócio queriam fazer perguntas aos dados sem escrever SQL. O agente acertava as fáceis, mas errava as que dependiam de regra interna, e não avisava."
did: "Criei tabelas que tiram a dúvida do agente, revisei as perguntas de teste e publiquei um portal onde cada agente passa por um checklist de 24 itens antes de ser liberado."
outcome: "18 perguntas de teste revisadas, com 1 ponto em aberto que depende do negócio"
flows:
  - steps:
      - {"piece": "ouro", "name": "Tabelas tratadas", "note": "com de-para explícito para siglas"}
      - {"piece": "motor", "name": "Agente Genie", "note": "regras escritas e 10 ou mais SQLs de exemplo"}
      - {"piece": "pc", "name": "Testes", "note": "15 a 18 perguntas com resposta conferida"}
      - {"piece": "monitor", "name": "Portal", "note": "checklist de 24 itens antes de liberar"}
---

## Contexto

Times de negócio queriam fazer perguntas operacionais, de linhagem e de custo em linguagem natural direto sobre tabelas do Unity Catalog usando Databricks Genie. Nas primeiras provas de conceito, o agente respondia bem perguntas simples, mas falhava silenciosamente em regras do domínio: deduzia estado brasileiro a partir de uma sigla de filial de três letras, encontrava apenas 1 notebook onde a aba de Lineage mostrava 17 dependências ou levava nota ruim em benchmarks mesmo quando o número final estava certo.

Minha atuação cobriu tanto a base de dados que alimenta os agentes (tabelas analíticas, tabelas de-para, linhagem por entidade e metadados) quanto o processo para testar, avaliar e certificar novos agentes antes de liberar acesso ao negócio.

## Restrições

- **Zero alucinação silenciosa em regra de negócio.** Confundir uma sigla local de filial com UF distorce totais regionais e derruba a confiança de gestores na primeira apresentação.
- **Dependências de administrador.** Recursos como bots customizados e ajustes em nível de conta exigiam atuação de administradores centrais. A entrega precisava gerar valor em fases sem travar esperando chamados de acesso.
- **Custo controlado em apps internos.** Portais internos de governança não podiam manter compute ativo 24 horas quando ninguém estava usando.

## Arquitetura

Em vez de tentar resolver tudo alongando prompt, dividimos a confiabilidade em quatro camadas:

1. **Camada de dados no Unity Catalog:** tabelas analíticas curadas junto a tabelas explícitas de de-para (filial para regional comercial e agrupamento de modelos), além de uma tabela de linhagem por entidade e função SQL dedicada (`fn_linhagem_entidades`) para resolver inclusive escritas por caminho S3 e dependências que não apareciam na mesma linha origem-destino.
2. **Configuração do Genie Space:** regras de negócio explícitas (por exemplo: data de retorno nula significa locação ativa, nunca deduzir UF pela sigla da filial, usar `TRY_CAST` e `TRY_DIVIDE` para evitar erro de execução), acompanhadas de pelo menos 10 consultas SQL de exemplo validadas.
3. **Bateria de benchmarks:** 15 a 18 perguntas de avaliação por domínio conferidas contra gabaritos SQL atualizados.
4. **Portal de homologação em Databricks Apps:** aplicação interna apoiada em tabelas de governança para acompanhar o checklist de 24 critérios, disponibilizar guias aos autores e controlar a certificação antes da liberação via grupos do Entra ID com permissão `CAN RUN`.

```sql
-- Padrão adotado nas instruções SQL do Genie
-- Evita falha em campos sujos ou divisões por zero e elimina dedução de regional
SELECT
  b.regional_comercial,
  TRY_DIVIDE(
    SUM(CASE WHEN m.data_retorno IS NULL THEN 1 ELSE 0 END),
    COUNT(*)
  ) AS taxa_locacao_ativa
FROM ouro_movimentacao_equipamentos m
JOIN de_para_filial_regional b
  ON m.codigo_filial = b.codigo_filial
GROUP BY b.regional_comercial;
```

## Decisões e alternativas descartadas

- **Corrigir ambiguidade na tabela antes de ajustar prompt.** Adicionar avisos longos no prompt ainda deixava o modelo adivinhando siglas e escolhendo colunas erradas de status. Criar tabelas de-para explícitas e apontar a métrica canônica eliminou o erro na raiz.
- **Proibir consulta de diagnóstico ao final nos agentes avaliados.** Ao revisar 18 benchmarks, várias respostas corretas saíam marcadas como erro. A causa estava no avaliador: ele compara apenas a última consulta SQL gerada pelo Genie contra o gabarito, então uma query auxiliar no fim quebrava a comparação. Atualizar os gabaritos e proibir consulta diagnóstica final removeu os falsos negativos.
- **Publicar o portal em fases em vez de esperar escopo total de admin.** Colocamos o portal de certificação e o checklist no ar com os escopos já liberados para a engenharia, deixando apenas a automação final de compartilhamento para a etapa de admin e ativando desligamento automático por inatividade.
- **Descartar bot próprio no Teams no primeiro momento.** O bot customizado travou em pré-requisitos administrativos de login unificado; usar o aplicativo oficial do Databricks Genie no Teams destravou os testes muito mais rápido.

## Três falhas encontradas nos testes

| Falha observada | Causa raiz | Correção aplicada |
|---|---|---|
| Sigla de filial confundida com estado (UF) | O modelo deduzia o estado pela sigla de 3 letras da filial | Tabela de-para explícita e regra direta nas instruções |
| Respostas corretas marcadas como erro | O avaliador comparava apenas o último SQL e caía em query de diagnóstico | Revisão dos gabaritos e proibição de consulta diagnóstica ao final |
| Agente de linhagem achava 1 notebook onde havia 17 | A tabela de captura exigia origem e destino na mesma linha | Tabela de linhagem por entidade e função SQL dedicada |

## Resultado

- Revisei e estabilizei **18 benchmarks** da prova de conceito operacional (restou apenas 1 ponto em aberto porque a fórmula de valor médio por cliente ainda dependia de definição do próprio negócio).
- Corrigi a lacuna do agente de linhagem em que uma tabela retornava **1 notebook em vez de 17**, separando dependências confirmadas no catálogo de dependências prováveis via caminho S3.
- Entreguei o **checklist de certificação de 24 itens**, planilhas-modelo e o portal de homologação publicado em **Databricks Apps**.

## O que eu faria diferente

- **Fechar as fórmulas canônicas com o negócio antes de escrever benchmarks.** Deixar uma única métrica divergente entre painel de BI e tabela analítica gera retrabalho em cadeia na avaliação.
- **Versionar instruções do Genie, SQLs de exemplo e gabaritos no Git desde o primeiro dia.** Revisar mudanças de prompt junto com mudanças de DDL torna regressões visíveis no pull request.
- **Rodar os benchmarks automaticamente sempre que o schema mudar.** Hoje, uma alteração em coluna pode invalidar um SQL de exemplo silenciosamente até alguém rodar a bateria na mão.
