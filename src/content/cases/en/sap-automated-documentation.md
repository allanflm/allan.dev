---
lang: en
slugKey: sap-automated-documentation
altSlug: documentacao-automatizada-sap
order: 5
title: "Automating technical documentation for ~282 SAP entities"
summary: "Replaced slow, inconsistent manual handoff sheets across a SAP S/4HANA to Databricks rollout with a Python notebook that parses metadata CSVs, applies ingestion-type rules, renders 10 standardized HTML sections per entity, and packages ~282 documents into a single downloadable ZIP."
seoDescription: "Python and Databricks notebook that automates standardized 10-section technical HTML documentation across ~282 SAP S/4HANA entities from a metadata CSV."
stack: "Python, Pandas, Databricks, Delta Lake, HTML/CSS, SAP S/4HANA"
role: "Junior Data Engineer (embedded)"
repoUrl: "https://github.com/allanflm/sap-databricks-doc-gen"
repoLabel: "github.com/allanflm/sap-databricks-doc-gen"
demand: "Document the SAP entities brought into Databricks"
scene: "documentacao"
sceneAlt: "An engine connected to two monitors: one program generates many documents."
plainTitle: "Documenting about 282 SAP entities without copy and paste"
problem: "Every SAP table or view brought into Databricks needed a document with its keys, paths and deadlines. Filling them in by hand was slow and led to copying mistakes."
did: "I wrote a Python notebook that reads a spreadsheet and generates a 10-section document for each one. If a row has a problem, it goes to an error list and the rest carries on."
outcome: "About 282 documents generated in a single run"
flows:
  - steps:
      - {"piece": "pc", "name": "CSV spreadsheet", "note": "about 282 entities"}
      - {"piece": "motor", "name": "Python notebook", "note": "applies the rule for each type"}
      - {"piece": "monitor", "name": "HTML documents", "note": "10 sections in each"}
      - {"piece": "tabela", "name": "ZIP file", "note": "ready to hand over"}
---

## Context

Onboarding SAP S/4HANA entities into Databricks does not end when the pipeline turns green. Operations and DataOps teams require standardized technical documentation for every table and CDS View: primary keys, row counts, byte size, raw and replica paths, workflow names, SLA expectations, runbook notes, and cluster tags.

Across roughly **282 SAP entities**, writing and updating those documents manually was slow, repetitive, and prone to copy-paste errors (wrong target paths, missing PKs, or inconsistent SLA blocks).

## Constraints

- **Must run inside Databricks with zero external infrastructure.** The delivery team needed to execute it directly in the workspace and download the output without provisioning a separate CI site or web server.
- **Messy spreadsheet exports.** Metadata sheets exported from tracking tools varied in delimiter (`,` vs. `;`), encoding (`UTF-8` vs. `Latin-1`), missing cells, and SAP entity names containing slashes (`/`).
- **Fixed operational template.** Downstream support teams expected an exact 10-section HTML document format ready to attach to delivery tickets.

## Architecture

I built a self-contained Python notebook in Databricks (`sap-databricks-doc-gen` is the sanitized public version) structured as four clean steps:

1. **Resilient CSV ingestion:** reads the metadata file with automatic separator sniffing and `UTF-8` to `Latin-1` fallback, trimming column headers and normalizing empty/null values to `N/A`.
2. **Path and ingestion-rule derivation:** sanitizes SAP names (`/` replaced with `_`), derives raw and replica Unity Catalog paths plus workspace explorer URLs, and maps `TABELA` to 12-hour CDC vs. `CDS VIEW` to 12-hour Delta pointer logic.
3. **Per-entity HTML generation with error isolation:** renders all 10 operational sections (request metadata, entity/PKs, solution design, ingestion technique, deployment, validation, evidence, monitoring/SLA/runbook, notes, and component tags) while collecting per-row exceptions so one malformed row never aborts the entire 282-entity batch.
4. **ZIP bundling and inline download:** compresses all generated HTML files into a single `.zip` and renders a direct download button inside the Databricks notebook output.

```python
def resolve_delta(objeto: str) -> str:
    tipo = str(objeto).strip().upper()
    if tipo == "CDS VIEW":
        return "CDS View Delta pointer (every 12 hours)"
    if tipo == "TABELA":
        return "CDC every 12 hours"
    return "N/A"
```

## Decisions and discarded options

- **Generate standalone HTML files instead of Word/Confluence manual edits.** Standalone HTML files render cleanly in any browser, attach directly to Jira/handoff tickets without formatting drift, and require zero third-party Word libraries inside Databricks.
- **CSV input instead of querying only `information_schema`.** Unity Catalog holds schema and storage paths, but business request IDs, ticket metadata, and deployment dates lived in the rollout tracking sheet. Using the tracking CSV as the source of truth bridged technical and operational fields in one pass.
- **Isolate errors per row instead of failing fast.** When generating hundreds of files from human-maintained spreadsheets, one broken row should be logged clearly at the end while still producing the remaining valid documents.

## Result

- Generated standardized 10-section technical documentation across **approximately 282 SAP entities** in a single reproducible run.
- Eliminated manual path typos and ensured uniform SLA, runbook, and cluster-tag metadata across the handoff package.
- Published a sanitized, reusable open-source version of the notebook at [github.com/allanflm/sap-databricks-doc-gen](https://github.com/allanflm/sap-databricks-doc-gen).

## What I would do differently

- **Pull live row counts, byte size, and primary keys directly from Unity Catalog `system.information_schema`.** Combining live catalog metadata with the rollout CSV would eliminate stale volume figures without manual spreadsheet updates.
- **Separate the HTML template into a Jinja2 template file with schema validation (`pydantic`).** Moving fixed fields (such as retention window, PII flag, and SLA) out of Python f-strings into explicit config fields would make the generator reusable across different clients without editing code.
- **Support Markdown output alongside HTML.** Modern engineering wikis and Git repositories diff Markdown cleanly, making documentation changes reviewable in pull requests.
