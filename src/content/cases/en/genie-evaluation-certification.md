---
lang: en
slugKey: genie-evaluation-certification
altSlug: avaliacao-certificacao-genie
order: 1
title: "Evaluating and certifying Databricks Genie agents before production"
summary: "Built natural-language SQL agents in Databricks Genie, debugged 18 evaluation benchmarks (fixing acronym hallucinations and false-negative SQL grading), defined a 24-item certification checklist, and published an internal certification portal with Databricks Apps."
seoDescription: "Production case study on building, benchmarking, and certifying Databricks Genie agents with lookup tables, SQL ground truth, and a Databricks Apps portal."
stack: "Databricks Genie, Unity Catalog, SQL, Databricks Apps"
role: "Junior Data Engineer (embedded)"
demand: "Put Genie agents live only after they are tested and approved"
scene: "genie"
sceneAlt: "A computer and a curated table connected to the same engine: the question and the data reach the agent together."
plainTitle: "Testing an AI agent before the company relies on it"
problem: "Business teams wanted to ask questions about their data without writing SQL. The agent got the easy ones right, but got the ones that depend on internal rules wrong, and gave no warning."
did: "I built tables that remove the ambiguity, reviewed the test questions, and published a portal where every agent goes through a 24-item checklist before release."
outcome: "18 test questions reviewed, with 1 open point that depends on a business decision"
flows:
  - steps:
      - {"piece": "ouro", "name": "Curated tables", "note": "with explicit lookups for acronyms"}
      - {"piece": "motor", "name": "Genie agent", "note": "written rules and 10 or more example queries"}
      - {"piece": "pc", "name": "Tests", "note": "15 to 18 questions with a checked answer"}
      - {"piece": "monitor", "name": "Portal", "note": "24-item checklist before release"}
---

## Context

Business teams wanted to ask operational, lineage, and cost questions in plain language directly on top of Unity Catalog tables using Databricks Genie. In early demos, Genie answered simple prompts well, then silently broke on domain edge cases: guessing a Brazilian state from a three-letter branch acronym, returning only one notebook where the Lineage UI showed seventeen dependent rows, or failing benchmark suites even when the underlying numbers were right.

My work covered both the data foundation behind the agents (analytical tables, lookup tables, entity-level lineage, and metadata tables) and the process to evaluate and certify agents before rolling them out to business users.

## Constraints

- **No silent hallucinations on business rules.** A branch acronym such as a three-letter local code cannot be inferred as a state abbreviation. Wrong regional totals break stakeholder trust immediately.
- **Admin-gated permissions.** Some workspace controls (custom bot integrations and account-level Genie toggles) depended on central administrators. The rollout had to deliver value in phases without blocking on admin tickets.
- **Cost awareness on internal apps.** Internal governance apps could not leave compute running continuously while idle.

## Architecture

Instead of treating prompt text as the whole solution, we split reliability across four layers:

1. **Data layer in Unity Catalog:** curated analytical tables paired with explicit lookup tables (branch-to-region and equipment-group mappings) plus an entity-level lineage table and dedicated SQL function (`fn_linhagem_entidades`) so the agent did not miss dependencies stored across separate source/target rows or S3 path writes.
2. **Genie Space configuration:** explicit business rules (for example, a null return date means an active rental, never infer state from branch code, use `TRY_CAST` and `TRY_DIVIDE` to prevent runtime failures), paired with at least 10 verified example SQL queries.
3. **Benchmark evaluation suite:** 15 to 18 benchmark questions per domain checked against verified SQL ground truth.
4. **Certification portal on Databricks Apps:** an internal app backed by governance tables to inspect checklist compliance (24 criteria), guide authors, and track homologation before sharing spaces via Entra ID groups with `CAN RUN` permissions.

```sql
-- Example pattern enforced in Genie SQL instructions
-- Avoid runtime failures on dirty string fields or zero denominators
SELECT
  b.commercial_region,
  TRY_DIVIDE(
    SUM(CASE WHEN m.return_date IS NULL THEN 1 ELSE 0 END),
    COUNT(*)
  ) AS active_ratio
FROM gold_equipment_movement m
JOIN lookup_branch_region b
  ON m.branch_code = b.branch_code
GROUP BY b.commercial_region;
```

## Decisions and discarded options

- **Fix ambiguity in tables before tuning prompts.** Early on, adding longer prompt warnings still left the model guessing branch acronyms and picking the wrong status column. Adding explicit lookup tables and naming the canonical metric column resolved the errors reliably.
- **Ban trailing diagnostic queries in benchmarked spaces.** While reviewing 18 benchmarks, several correct answers were scored as bad. The root cause was how the evaluator worked: it compared only the final SQL query executed by Genie against the ground truth, so a trailing sanity query broke the match. Updating stale ground truths and banning trailing diagnostic queries removed the false negatives.
- **Phased certification portal instead of waiting for full admin scope.** We shipped the portal and checklist workflow first on scopes already available to the engineering team, leaving final share-automation hooks for the admin phase, and configured the app to stop automatically when idle.
- **Discarded a custom Teams bot early.** A custom bot stalled on unified-login admin prerequisites; using the official Databricks Genie integration for Teams unblocked testing much faster.

## Three failures the tests caught

| Failure observed | Root cause | Applied fix |
|---|---|---|
| State code confused with branch code | Model guessed state from a 3-letter branch acronym | Explicit lookup table and domain rule |
| Valid answers scored as wrong | Evaluator checked only the final SQL query, hitting a diagnostic tail query | Updated ground truth and banned trailing diagnostic queries |
| Lineage agent returned 1 notebook instead of 17 | Capture table required both source and target present on the same row | Entity-level lineage table and dedicated SQL function |

## Result

- Audited and stabilized **18 benchmarks** for the operational movement POC (only one item remained open because the business itself had not yet defined the average-value-per-client formula).
- Resolved the lineage agent gap where an entity previously returned **1 notebook instead of 17**, and separated confirmed table dependencies from probable S3-path dependencies.
- Published a **24-item certification checklist**, authoring templates, and a **Databricks Apps** homologation portal to standardize how new Genie spaces move toward production.

## What I would do differently

- **Define canonical business formulas before writing benchmarks.** Leaving even one metric ambiguous between BI dashboards and raw tables creates endless benchmark rework.
- **Version Genie instructions, example SQL, and benchmark JSON in Git from day one.** Tracking prompt and ground-truth diffs alongside table DDL changes makes regressions immediately visible in code review.
- **Automate benchmark regression runs on schema changes.** Today, table changes can silently invalidate example SQL until someone runs the benchmark suite manually.
