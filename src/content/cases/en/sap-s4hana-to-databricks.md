---
lang: en
slugKey: sap-s4hana-to-databricks
altSlug: sap-s4hana-para-databricks
order: 2
title: "Replacing a paid SAP S/4HANA replication tool with an internal Databricks component"
summary: "Validated and compared the move from a commercial SAP S/4HANA replication tool to an internal hybrid component in Databricks. Checked an initial load above 22 million rows on one delivery table and confirmed ~US$ 1,412/year in savings across two heavy tables, while documenting real driver-memory limits under parallelism."
seoDescription: "Production case study replacing a commercial SAP S/4HANA to Databricks replication tool with an internal component, 22M+ initial rows, and confirmed cost savings."
stack: "Databricks, PySpark, SQL, Delta Lake, Unity Catalog, SAP S/4HANA"
role: "Junior Data Engineer (embedded)"
demand: "Replace the paid tool that replicated SAP S/4HANA"
scene: "replicacao"
relatedUrl: "https://github.com/allanflm/cdc-lakehouse"
relatedLabel: "cdc-lakehouse"
sceneAlt: "A computer, an engine and a table in sequence: data leaves SAP, goes through the component and lands in the replica."
plainTitle: "Replacing a paid tool with one built in-house"
problem: "A client was paying for a commercial tool to copy SAP tables into Databricks, and every failure was hard to investigate. The team built its own component."
did: "My part was comparing the two. I checked that the data matched, measured runtime and cost, and recorded how many tables can run at once before the process breaks."
outcome: "More than 22 million rows checked on one table, with no divergence"
flows:
  - steps:
      - {"piece": "pc", "name": "SAP S/4HANA", "note": "tables and CDS Views"}
      - {"piece": "tabela", "name": "Raw layer", "note": "keeps every change"}
      - {"piece": "motor", "name": "Internal component", "note": "full and incremental loads, 15 tables at a time"}
      - {"piece": "tabela", "name": "Replica", "note": "latest version of each record"}
---

## Context

An enterprise client was replicating SAP S/4HANA tables into Databricks using a paid third-party tool. Beyond recurring licensing and compute costs, every troubleshooting request or behavior change depended on a black-box vendor layer between raw ingestion and Delta replica tables.

The engineering team built an internal hybrid replication component on Databricks to take over the raw-to-replica layer. My responsibility was to run controlled side-by-side validations against production raw tables, measure full and incremental runtime, compare cloud cost honestly, and expose edge cases before cutover.

## Constraints

- **Zero tolerance for silent data loss.** Financial and logistics SAP tables feed downstream reporting; every primary key and latest change timestamp had to match the raw source.
- **No inflated FinOps numbers.** Separate comparisons existed across different periods and cluster setups. Numbers from different studies could never be combined to manufacture a bigger headline.
- **Shared production environment.** Validation notebooks had to run strictly read-only against production raw tables so benchmark runs never disrupted active jobs.

## Architecture

The internal component reads SAP change records from the raw Delta layer (preserving change flags and ordering timestamps) and applies full or incremental `MERGE` updates into Unity Catalog replica tables.

Instead of switching every table at once, we evaluated the component in three modes (batch, streaming, and hybrid) across heavy financial/pricing tables and medium operational tables, comparing runtime, data integrity, and annual compute cost against the incumbent workflow.

## Decisions and discarded options

- **Keep the scope incremental rather than big-bang cutover.** The largest gains appeared on heavy high-churn tables, while smaller tables showed modest improvements. Presenting that split honestly to leadership avoided overpromising savings across the entire catalog.
- **Reject statistically invalid parallel benchmarks.** During a 22M+ row benchmark on a major delivery-item table, running legacy and new jobs concurrently caused CPU contention on shared resources. I flagged that comparison as statistically invalid instead of reporting skewed speedups.
- **Throttle parallel execution to batches of 15 tables.** When 30 tables ran concurrently in one workflow, 17 of 30 failed with `DriverError` due to driver memory exhaustion. Rather than masking the failure with retries, we documented the ceiling and split execution into batches of 15 while driver sizing was investigated.

## Result

- Validated an initial load of **more than 22 million rows** on one core SAP delivery table with zero row divergence against the raw source.
- Confirmed **approximately US$ 1,412/year in savings** across two heavy SAP tables in the direct FinOps comparison between the commercial setup and the internal streaming/hybrid component.
- Delivered an executive one-page summary and technical test log separating large gains on heavy tables from modest gains on small tables and explicitly flagging the 30-table parallelism limit.

## What I would do differently

- **Measure cluster right-sizing before comparing tools.** Oversized clusters distort both baseline and candidate cost; locking down node types and policies first produces cleaner FinOps comparisons.
- **Isolate benchmark windows from day one.** Schedule legacy and candidate jobs on dedicated windows or identical isolated compute so CPU contention never invalidates a multi-hour test.
- **Instrument driver memory metrics automatically per batch size.** Testing concurrency curves (5, 10, 15, 20 tables) upfront would have surfaced the `DriverError` cliff before running all 30 tables together.
