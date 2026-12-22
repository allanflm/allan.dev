---
lang: en
slugKey: delta-merge-spot-failure
altSlug: falha-merge-delta-spot
order: 3
featured: false
diagramId: delta-merge-spot
title: "Debugging Delta MERGE failures on a 500+ column table on spot instances"
shortTitle: "Delta MERGE spot failure (500+ cols)"
summary: "Investigated intermittent Delta MERGE crashes throwing CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND on a wide SAP financial table (500+ columns) running on AWS spot instances. Traced the failure to materialized source blocks lost during executor preemption and stabilized runs with materializeSource."
seoDescription: "Production incident postmortem: fixing CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND during Delta MERGE on a 500+ column table using spark.databricks.delta.merge.materializeSource."
metricHighlight: "500+ columns · Spot MERGE crash fixed (materializeSource)"
stack: "Databricks, Delta Lake, PySpark, AWS Spot Instances"
role: "Junior Data Engineer (embedded)"
scope: "Production incident debugging, Spark/Delta tuning"
diagramCaption: "Incident mechanism vs. fix: multi-pass Delta MERGE held materialized source blocks on volatile AWS spot executors; disabling in-memory source materialization (or persisting DISK_ONLY) removed the single point of failure."
sidenotes:
  - label: "Exact error"
    value: "CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND during Delta MERGE on a 500+ column SAP table."
  - label: "Infrastructure factor"
    value: "Cluster ran on AWS spot workers; spot reclamation also caused ADD_NODES_FAILED delays."
  - label: "Applied config"
    value: "spark.databricks.delta.merge.materializeSource = none (or DISK_ONLY storage)."
---

## Context

A wide SAP financial Delta table with more than 500 columns ran incremental `MERGE` jobs on Databricks clusters backed by AWS spot instances. The pipeline did not fail deterministically on a specific row or schema change. Instead, jobs would run for a long window and abort partway through with `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND`.

Because wide tables are expensive to reprocess, every failed `MERGE` burned cluster time and delayed downstream tables waiting on the replica.

## Constraints

- **Wide schema could not be narrowed.** Downstream consumers relied on the full 500+ column SAP financial structure as a faithful replica.
- **No sudden jump to all on-demand compute.** Spot instances existed to keep cloud spend controlled; proposing a blanket switch to on-demand clusters without proving the failure mechanism would have been rejected.
- **Minimal blast radius.** Any fix needed to be configuration-driven and reversible without rewriting the shared replication component for all other tables.

## Architecture

During a Delta `MERGE`, Databricks may read the source DataFrame more than once (for example, to locate matching target files and then execute the actual write). To keep those passes consistent when the source could be non-deterministic or expensive to recompute, Delta materializes the source into cached/checkpointed RDD blocks distributed across executors.

On a 500+ column table running across AWS spot workers, that internal optimization becomes fragile:

1. **Symptom:** production `MERGE` aborts mid-run with `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND`.
2. **Initial hypotheses ruled out:** corrupt Delta transaction log, bad primary key definition, or malformed SQL in the replication component. Schema and target table integrity checked out clean, and smaller runs succeeded without code changes.
3. **Root cause:** AWS reclaimed one or more spot executors while the `MERGE` still depended on materialized RDD blocks stored on those executors. When Spark tried to read the missing checkpoint block, recovery failed and aborted the job.

```python
# Spark configuration applied to eliminate volatile RDD block loss on spot nodes
spark.conf.set("spark.databricks.delta.merge.materializeSource", "none")

# Alternative when source re-reading is more expensive than local disk persistence:
# configure merge source materialization storage level to DISK_ONLY
```

## Decisions and discarded options

- **Configure `spark.databricks.delta.merge.materializeSource = none` (with `DISK_ONLY` as fallback).** Because our raw Delta source table is already deterministic and immutable at a Delta snapshot version during the read, disabling volatile source materialization avoided holding fragile RDD blocks on spot workers without changing the `MERGE` logic.
- **Discarded switching the entire workload to on-demand instances.** Moving every worker to on-demand would have hidden the issue at a much higher compute bill. Fixing the materialization setting kept spot cost efficiency while removing the crash trigger.
- **Discarded splitting the 500-column table vertically.** Splitting columns across multiple Delta tables would have broken downstream SQL contracts and complicated primary-key joins across every consumer.

## Result

- Eliminated `CHECKPOINT_RDD_BLOCK_ID_NOT_FOUND` aborts on the 500+ column `MERGE` workload using a single reversible Spark configuration change.
- Preserved the spot-instance cost profile and kept the shared replication codebase untouched.
- [PREENCHER: exact before/after failure rate over 30 days once tracked in production monitoring.]

## What I would do differently

- **Correlate Spark driver logs with cloud spot-interruption events automatically.** In the same environment, AWS spot withdrawals also caused 25-minute cluster startup delays (`ADD_NODES_FAILED`). Surfacing spot preemption events directly alongside job failure alerts cuts root-cause triage time in half.
- **Use on-demand for the driver and spot with fallback for workers.** Keeping the driver on-demand while tuning `materializeSource` for wide Delta merges gives a much more predictable reliability baseline.
- **Benchmark `materializeSource = none` vs. `DISK_ONLY` on full loads.** For very expensive upstream transformations, `none` re-reads the source twice; verifying the runtime trade-off explicitly ensures stability does not quietly add unnecessary I/O cost.
