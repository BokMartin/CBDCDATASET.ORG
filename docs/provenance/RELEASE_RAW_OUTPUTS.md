# Raw model outputs of the production run

Release: [v1.0.0](https://github.com/BokMartin/cbdc-dataset-v11/releases/tag/v1.0.0). Its tag marks the commit that the published numbers were rebuilt with; it is not the freeze (`7f99c34`). To cite the data, cite the article.

This release holds every answer the three models gave in the production run of 23 and 24 Nov 2026, with the run records,
and a second archive that lets a reader rebuild every published number without the text of the source documents.

## Files

| File | What it is | SHA-256 |
|---|---|---|
| `PROD_RUNS_FINAL_2026-11-24c.zip` | The production run archive, unchanged since 24 Nov 2026: `runs/` (each run's `ATTEMPTS.jsonl` with the full text of every answer, `STATE.json`, the system prompt) and `records/` (run record v1: `RUN_META.json`, `CALLS.csv`, `RESPONSES.jsonl`) | `c23bb74da5c152ebf3872c9655973f34f2f2f194335240a55ac090ec4a5ef0e1` |
| `CBDC_CHECKED_ANSWERS_2026-11-24c.zip` | Each model's extraction answers as checked against the requests, and the eligible and candidate flag of every talk unit, written by `scripts/release/build_replication_inputs.py` | see `SHA256SUMS` |

The SHA-256 of the run archive was cited in [`README.md`](README.md) of this folder before the release, so a reader can
confirm that the published file is the one the results were computed from.

## What the runs are

Twelve run folders: nine used for the results and three stopped streams of the extraction stage that preceded freeze
amendment 1 ([`PRODUCTION_RUNS_2026-11-24.csv`](PRODUCTION_RUNS_2026-11-24.csv)).

| Stage | Prompt | Requests | Completed: Claude, GPT, DeepSeek |
|---|---|---|---|
| Talk L1, relevance by page | `pipeline/prompts/talk_L1_relevance.system.md` | 5,461 | 5,460, 5,461, 5,419 |
| Talk L2, facets of relevant units | `pipeline/prompts/talk_L2_facets.system.md` | 4,769 | 4,769, 4,763, 4,766 |
| Extraction of the design cells | `pipeline/prompts/extraction_v12.2.system.md` | 376 | 339, 318, 372 |

Models as returned by the providers: `claude-opus-5-5`, `gpt-6.2-sol` (folder suffix `sol62`), `deepseek-v4-pro`.

## Rebuild the results

```
git clone https://github.com/BokMartin/cbdc-dataset-v11 && cd cbdc-dataset-v11
unzip PROD_RUNS_FINAL_2026-11-24c.zip -d ../runs
unzip CBDC_CHECKED_ANSWERS_2026-11-24c.zip -d ..
python3 scripts/exploratory_two_of_three.py --runs ../runs --checked ../CBDC_CHECKED_ANSWERS_2026-11-24c --out ../results
python3 scripts/exploratory_two_of_three.py --runs ../runs --checked ../CBDC_CHECKED_ANSWERS_2026-11-24c --out ../results_corroborate \
    --staff-papers data/manifest/STAFF_RESEARCH_2026-12-02.csv
python3 scripts/site/build_cell_history.py --runs ../runs --checked ../CBDC_CHECKED_ANSWERS_2026-11-24c --out ../history
```

The first command prints the headline: in the core of 16 projects, 69 of 128 cells have a value under the two-of-three
rule, and the hypothesis reads L = 6, U = 14. The second gives the reading in which staff papers only corroborate. Both
need no model call, no network and no source text, and give the same files as a run with the unit archive.

## What needs the documents

Two steps read the source text and cannot run from this release alone:

1. Rebuilding the extraction requests and checking that their SHA-256 equals the freeze (`5590a8da…`,
   [`docs/FREEZE_2026-11-23.md`](../FREEZE_2026-11-23.md), amendment 1).
2. Checking each quotation against the page it names.

The checked answers record the result of both steps as the authors ran them. To repeat them, download the documents from
their issuers ([`site/documents.html`](../../site/documents.html)), make the units (Replicate page, step 2) and run the script
with `--units` in place of `--checked`. The unit manifest gives the SHA-256 of each document's text and units, so a reader
sees which documents match ours. The unit archive itself is not published: it is the full text of the documents.

## Source text in the answers

The talk answers (L1, L2) hold unit identifiers and labels only. The extraction answers quote the documents: 45,421
quotations, median 143 characters, the longest 524; 2,898 are longer than 300 characters. Together they cover about 13 %
of the text of the 207 measured documents. 30 documents were read in an English machine translation, so their
quotations are machine-translated. The quotations remain the issuers' material; the licence of this repository does not
extend to them. An issuer who wants a passage removed can open an issue in the repository.

## Checks before publication (6 Dec 2026)

- No API key, password, account or organisation identifier. The files hold provider batch and response identifiers, which
  give no access without the account's key, the container path `/root/work`, and the operator initials `MB`.
- E-mail addresses in the answers are public contact addresses quoted from the documents.
- The answers on the 14 projects once planned for blind verification were kept from the authors until 30 Nov 2026
  (ADR-016 point 4). That verification was not run (ADR-021), so nothing in the archive is sealed any more. The sealed
  screens of 2 Nov 2026 ([`EXPOSURE_LEDGER.md`](../../EXPOSURE_LEDGER.md)) are development runs and not in this archive.
- Both archives rebuild the published files byte for byte (except the first line of `SUMMARY_two_of_three.txt`, which names
  the input).
