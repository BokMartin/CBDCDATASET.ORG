# Archive: what left the main branch and where it is

On 30 Nov 2026 the main branch was reduced to what a reader needs to check and rerun the study
([ADR-022](../DECISIONS.md)). Nothing was removed from the history.

## The full record

Commit `54a49b2f4681831acac82e00c3da69686288630e` holds every file as it was before the reduction:
<https://github.com/BokMartin/cbdc-dataset-v11/tree/54a49b2f4681831acac82e00c3da69686288630e>

Audit reports and frozen documents name files as they were on their date. A path that is no longer on
the main branch resolves at that commit. To get the tree locally:

```
git checkout 54a49b2f4681831acac82e00c3da69686288630e
```

A second copy is a git bundle of all branches and pull requests, kept by the authors outside GitHub (SHA-256
`f8087962fd04bad778fb6300b13ac95ef896efe4bc9f27972161c6ddde30c856`).

## What left (132 files)

| Group | Files | Why it is not needed to check or rerun the study |
|---|---|---|
| Development line v11: `archive/v11/`, `archive/run_scripts/`, `data/worked_profiles/`, `data/statements/`, the five prompts of that line, `pipeline/PROMPTS.json`, `scripts/pipeline/run_all.py`, `scripts/pipeline/export_prompts.py`, three scripts in `scripts/extraction/` and three tests | 75 | Contract v1.1 and its Norway and UK development runs of 2 to 10 Nov 2026. Production of 23 and 24 Nov used contract v12, prompt v12.2 and the runner. |
| Sealed model screens of 2 Nov 2026: `data/census/`, `scripts/census/` | 9 | Run on the earlier core of documents and replaced as a measurement. [EXPOSURE_LEDGER.md](../EXPOSURE_LEDGER.md) still records who saw what. |
| Synthetic index data: `data/index/mock/` | 19 | Invented projects for a dry run. `scripts/index_mock.py` stays and the tests generate the same data when they run. |
| Working papers: `METHOD.md`, `PROGRESS_cs.md` and seven files in `docs/` (plan of 3 Nov, consultation brief, elicitation form, calibration drafts, protocol v1, posture layer design) | 9 | Each was replaced by a decision record or a later document. |
| Earlier versions of dated data files and working lists in `data/manifest/`, `data/units/` and `data/translation/` | 20 | A later dated version exists, or the file was a working list of a finished step. No script, test or page reads it. |

The exact list is the diff between the full record and the commit that follows it:

```
git diff --name-status 54a49b2f4681831acac82e00c3da69686288630e HEAD -- . | grep '^D'
```

## The decision records (23 files)

Until 30 Nov 2026 every method decision had its own record, `DECISIONS/ADR-001` to `ADR-022`, with an index. One page took
their place on the main branch: [DECISIONS.md](../DECISIONS.md) states the rules in force, when each was set and by
whom, and links to every record. The records are unchanged in commit `1f1179405a2767df57f80df74753cf61549afe9c`:
<https://github.com/BokMartin/cbdc-dataset-v11/tree/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS>

Audit files and frozen documents that link to `DECISIONS/` resolve at that commit.

## What stayed although it is old

[INDEX.md](INDEX.md) lists every dated file with more than one version and says which is current. An earlier version stays
on the main branch when a script, the freeze record or the website reads it by name, or when it is a record of its date
(author decisions, verification material, exposure registry).
