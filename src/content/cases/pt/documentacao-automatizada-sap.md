---
lang: pt
slugKey: documentacao-automatizada-sap
altSlug: sap-automated-documentation
order: 5
title: "Documentação técnica automatizada para cerca de 282 entidades SAP"
summary: "Substituí preenchimento manual lento e inconsistente por um notebook Python no Databricks que lê metadados em CSV, aplica regras por tipo de objeto SAP, gera 10 seções HTML padronizadas por entidade e empacota cerca de 282 documentos num único arquivo ZIP."
seoDescription: "Notebook Python no Databricks que automatiza a documentação técnica HTML em 10 seções para cerca de 282 entidades SAP S/4HANA a partir de metadados em CSV."
stack: "Python, Pandas, Databricks, Delta Lake, HTML/CSS, SAP S/4HANA"
role: "Data Engineer júnior (alocado em cliente)"
repoUrl: "https://github.com/allanflm/sap-databricks-doc-gen"
repoLabel: "github.com/allanflm/sap-databricks-doc-gen"
demand: "Documentar as entidades do SAP levadas ao Databricks"
scene: "documentacao"
sceneAlt: "Um motor ligado a dois monitores: um único programa gera vários documentos."
plainTitle: "Documentando cerca de 282 entidades do SAP sem copiar e colar"
problem: "Cada tabela ou view do SAP levada ao Databricks precisava de um documento com chaves, caminhos e prazos. Preencher à mão era lento e gerava erro de cópia."
did: "Escrevi um notebook em Python que lê uma planilha e gera um documento de 10 seções para cada uma. Se uma linha tem problema, ela vai para a lista de erros e o resto continua."
outcome: "Cerca de 282 documentos gerados em uma única execução"
flows:
  - steps:
      - {"piece": "pc", "name": "Planilha CSV", "note": "cerca de 282 entidades"}
      - {"piece": "motor", "name": "Notebook Python", "note": "aplica a regra de cada tipo"}
      - {"piece": "monitor", "name": "Documentos HTML", "note": "10 seções em cada um"}
      - {"piece": "tabela", "name": "Arquivo ZIP", "note": "pronto para entregar"}
---

## Contexto

Subir entidades do SAP S/4HANA para o Databricks não acaba quando o job fica verde. Times de operação e DataOps exigem documentação técnica padronizada para cada tabela e CDS View: chaves primárias, volume de registros, tamanho em bytes, caminhos de raw e réplica, workflows, SLA, runbook e tags de cluster.

Em um escopo de cerca de **282 entidades SAP**, preencher e revisar esses documentos manualmente era lento, repetitivo e sujeito a erros de copiar e colar (caminhos trocados, PKs faltando ou blocos de SLA divergentes).

## Restrições

- **Rodar dentro do próprio Databricks sem infraestrutura extra.** O time precisava executar o gerador direto no workspace e baixar o pacote pronto, sem subir servidor web nem pipeline de docs separado.
- **Planilhas heterogêneas.** Exportações em CSV variavam em separador (`,` ou `;`), encoding (`UTF-8` ou `Latin-1`), células vazias e nomes de entidades SAP contendo barras (`/`).
- **Formato rígido de entrega.** A sustentação esperava um documento HTML com exatamente 10 seções técnicas pronto para anexar nos cards de entrega.

## Arquitetura

Construí um notebook Python autossuficiente no Databricks (cuja versão sanitizada está publicada em `sap-databricks-doc-gen`) em quatro etapas:

1. **Leitura resiliente do CSV:** detecta separador automaticamente com fallback de `UTF-8` para `Latin-1`, limpa espaços nos cabeçalhos e padroniza nulos para `N/A`.
2. **Derivação de caminhos e regra de Delta:** sanitiza nomes SAP (`/` vira `_`), monta os caminhos de raw e réplica no Unity Catalog e diferencia automaticamente `TABELA` (CDC a cada 12h) de `CDS VIEW` (ponteiro Delta a cada 12h).
3. **Renderização com isolamento de erro por linha:** gera as 10 seções técnicas (identificação da demanda, entidade/PKs, desenho, técnica de ingestão, implantação, validação, evidências, sustentação/SLA/runbook, observações e componente/tags) registrando qualquer exceção por entidade sem abortar o lote inteiro.
4. **Empacotamento em ZIP com download direto:** compacta todos os HTMLs gerados num único `.zip` e renderiza o botão de download direto na saída do notebook.

```python
def resolve_delta(objeto: str) -> str:
    tipo = str(objeto).strip().upper()
    if tipo == "CDS VIEW":
        return "Ponteiro Delta de CDS View (a cada 12 horas)"
    if tipo == "TABELA":
        return "CDC a cada 12 horas"
    return "N/A"
```

## Decisões e alternativas descartadas

- **Gerar HTML autossuficiente em vez de editar Word ou Confluence na mão.** Arquivos HTML abrem em qualquer navegador, são anexados direto nos cards sem perder formatação e dispensam bibliotecas externas pesadas no cluster.
- **Usar CSV de acompanhamento em vez de ler apenas `information_schema`.** O Unity Catalog conhece schemas e caminhos, mas dados de demanda, tarefas e datas de deploy viviam na planilha de rollout. Cruzar a planilha como entrada única resolveu tudo em uma passada.
- **Isolar falhas por linha em vez de interromper o lote no primeiro erro.** Em planilhas mantidas por pessoas, uma linha mal preenchida deve aparecer no relatório final de erros sem bloquear a geração dos outros 281 arquivos.

## Resultado

- Gerei documentação técnica padronizada em 10 seções para **cerca de 282 entidades SAP** em uma única execução reproduzível.
- Eliminei erros manuais de caminho e garanti consistência de SLA, runbook e tags em todo o pacote de passagem de bastão.
- Publiquei a versão sanitizada e reutilizável em [github.com/allanflm/sap-databricks-doc-gen](https://github.com/allanflm/sap-databricks-doc-gen).

## O que eu faria diferente

- **Buscar contagem de linhas, tamanho e chaves primárias direto de `system.information_schema`.** Combinar metadados vivos do Unity Catalog com o CSV de rollout elimina números desatualizados sem depender de preenchimento manual na planilha.
- **Separar o template HTML em Jinja2 com validação de schema (`pydantic`).** Tirar campos fixos (janela de retenção, PII, SLA) de dentro de f-strings Python para um arquivo de configuração explícito torna o gerador reaproveitável em outros clientes sem mexer no código.
- **Gerar Markdown em paralelo ao HTML.** Wikis modernos e repositórios Git fazem diff limpo em Markdown, permitindo revisar atualizações de documentação em pull request.
