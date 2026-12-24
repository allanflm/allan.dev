---
lang: en
slugKey: origin-target-validation
altSlug: validacao-origem-destino
order: 4
title: "Source-to-replica validation without false delete positives"
summary: "Built a config-driven 7-point validation framework comparing SAP raw tables against Databricks replicas using a dynamic cutoff pointer to eliminate timing false positives. Used it to prove two real delete-propagation bugs (100% failure in batch mode and deleted rows leaking into initial loads)."
seoDescription: "Databricks data validation framework eliminating false delete positives with dynamic MAX(delta_col) cutoffs and uncovering real raw-to-replica delete bugs."
stack: "Databricks, PySpark, SQL, Delta Lake, Python"
role: "Junior Data Engineer (embedded)"
demand: "Validate the SAP replica in Databricks against its source"
scene: "validacao"
sceneAlt: "Two tables connected to the same monitor, which compares one against the other."
plainTitle: "Checking that nothing got lost in the copy"
problem: "Comparing the source with its copy in Databricks kept raising false alarms, because the source keeps receiving data after the copy finishes."
did: "I built a notebook with 7 checks that compares both up to the same instant. With it I proved two bugs that left records in the copy after they had been deleted at the source."
outcome: "More than 1.68 billion records checked across three tables, with no divergence"
flows:
  - steps:
      - {"piece": "tabela", "name": "Source", "note": "full history, deletes included"}
      - {"piece": "motor", "name": "Cutoff", "note": "reads only up to the last instant of the copy"}
      - {"piece": "motor", "name": "7 checks", "note": "counts, versions, deletes and duplicates"}
      - {"piece": "monitor", "name": "Verdict", "note": "OK, or where it failed"}
---

## Context

Validating a SAP raw-to-replica migration sounds simple until you compare two moving tables in production. Naive `COUNT(*)` checks constantly raise false alarms: raw keeps every historical change and `opflag = 'D'` delete tombstone, while the replica should hold only the latest active version per primary key. Even worse, if raw receives new records after the replica job finishes, a naive diff flags missing rows that are simply waiting for the next run.

At the same time, deletes were not disappearing reliably from replica tables, and the team needed hard, reproducible proof before changing the shared replication component.

## Constraints

- **Strictly read-only on production raw tables.** Validation could never mutate source or target data.
- **Must scale across dozens of SAP tables with different primary keys and delta columns.** Hardcoding column names per table would make every new batch slow and error-prone.
- **Zero false green verdicts.** If a Spark query failed mid-notebook, the summary table could never silently coerce a null into `0` and print an `OK` verdict.

## Architecture

I built a config-driven 7-point validation notebook in Databricks driven by a single `TABELAS` dictionary (`pks`, `delta_cols`, `raw`, `replica`, and optional manual cutoff).

The key design mechanism is the **dynamic cutoff pointer**: before comparing raw against replica, the framework reads `MAX(delta_col)` from the replica and bounds the raw table to records at or before that timestamp, then extracts the latest state per primary key using `ROW_NUMBER()`:

```sql
CREATE OR REPLACE TEMP VIEW raw_last AS
WITH ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (
           PARTITION BY mandt, vbeln, posnr
           ORDER BY aedattm DESC, aerecno DESC
         ) AS rn
  FROM raw_table
  WHERE aedattm <= (SELECT MAX(aedattm) FROM replica_table)
)
SELECT * FROM ranked WHERE rn = 1;
```

From `raw_last`, the framework runs seven sequential checks:

1. **Sanity check:** required control columns (`opflag`, `timestamp_ingestion`), primary keys, and cutoff pointer exist.
2. **Initial load check:** verifies zero `opflag = 'D'` rows leaked into the replica.
3. **Delete propagation, row count, and duplicates:** checks keys whose latest raw state is `'D'` (must not exist in replica), compares active key count against distinct replica keys, and detects duplicate primary keys.
4. **Version reconciliation:** joins active keys and verifies `delta_cols` match the latest raw version.
5. **Monotonicity by `timestamp_ingestion`:** uses `LAG()` to confirm the high-water mark never moves backward across runs.
6. **Run-to-run delta:** compares the latest execution against the previous one.
7. **Full vs. incremental isolation:** splits the first `timestamp_ingestion` (full load) from subsequent runs to pinpoint *where* a delete bug entered the table.

## Decisions and discarded options

- **Dynamic `MAX(delta_col)` cutoff instead of pausing ingestion.** Pausing production raw ingestion just to validate counts was unacceptable. Bounding raw reads to the replica's pointer removed timing false positives while still catching genuine gaps (even explaining a 2-row difference caused by a document created and deleted within six minutes between runs).
- **Compute pass/fail verdicts in pure Python dicts instead of pandas.** Early prototypes hit a subtle bug: in pandas, `pd.NA == 0` evaluates to `pd.NA`, and calling `fillna(0)` turned failed queries into `0` errors (a silent false pass). Keeping verdicts in plain Python dicts with explicit `None` checks prevented silent greens.
- **Isolate full load vs. incremental runs automatically.** This single check exposed two distinct bugs in the replication component:
  - **Batch delete bug:** `100%` of deletes failed to propagate in batch mode (`1,101/1,101` on one sales table and `8,988/8,988` on a delivery table) because the batch reader filtered out `'D'` records before the write step received delete instructions.
  - **Initial-load delete leak:** full/streaming loads inserted `opflag = 'D'` rows (`10,181`, `10,404`, and `226,602` rows across test tables) because `WHEN NOT MATCHED THEN INSERT` lacked the guard `AND source.opflag != 'D'`.

```sql
-- Guard proposed and applied to prevent deleted tombstones from entering replicas on load
WHEN NOT MATCHED AND source.opflag != 'D' THEN INSERT *
```

## Result

- Proved both delete bugs with reproducible row-level evidence, leading to fixes in the replication component.
- Revalidated tables after the fixes with **`qtd_D = 0`** and 100% delete propagation (`1,587/1,587` and `1,307/1,307` on post-fix checks).
- Validated multi-table runs cleanly without false delete alerts, including large-scale reconciliation across more than **1.68 billion rows** in three core SAP tables with zero divergence.

## What I would do differently

- **Package the validation logic as a versioned Python module with unit tests.** Keeping helpers inside a notebook worked fast during migration, but moving the SQL builders and verdict logic into a tested package (like my `rosetta` repo) would make changes safer across teams.
- **Handle timestamp tie-breaks explicitly on every SAP table.** On high-frequency financial tables, a cutoff falling in the middle of rows sharing the same timestamp can split a document; enforcing a secondary tie-breaker column (`aerecno`) by default avoids partial-document reads.
- **Persist validation results to a governance table automatically.** Turning ad-hoc notebook verdicts into a daily Delta log unlocks trend alerts before business users spot stale tables.
