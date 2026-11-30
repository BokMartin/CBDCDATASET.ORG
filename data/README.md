# Data

Every file here is a table or a record made by a script in [`scripts/`](../scripts/README.md) or returned by an author.
No file holds the text of a source document. The same lists can be browsed on the website:
[Documents](https://cbdcdataset.org/documents.html) and [Databases](https://cbdcdataset.org/data.html).

File names carry the date of the state they record. When a family has several dates, use the latest.
[`archive/INDEX.md`](../archive/INDEX.md) lists every such family and says why an earlier version is still here.

## Start here

| File | What it is |
|---|---|
| [`manifest/CORPUS_DOCUMENTS_2026-11-21.csv`](manifest/CORPUS_DOCUMENTS_2026-11-21.csv) | The measured documents: project, tier, year, title, issuer, kind, language route, pages, units. |
| [`manifest/TIERS_2026-11-21.csv`](manifest/TIERS_2026-11-21.csv) | All 776 documents with the decision on each and who made it. `KEEP` and `BORDERLINE` are evidence; the other values are `COMPANION`, `INCLINED`, `DROP` and `CANDIDATE`. |
| [`manifest/CORPUS_COVERAGE_2026-11-21.csv`](manifest/CORPUS_COVERAGE_2026-11-21.csv) | One row per project: evidence publications, documents read, years, language routes. |
| [`units/UNITS_MANIFEST_2026-11-23b.csv`](units/UNITS_MANIFEST_2026-11-23b.csv) | The 208 documents as the models read them, with the SHA-256 of the text and of the sentence units. Compare your own text against these. |
| [`frame/projects.csv`](frame/projects.csv) | The project frame, written by `scripts/frame/project_frame.py`. |

## Folders

| Folder | Content |
|---|---|
| `frame/`, `jurisdictions/` | The project frame and the status table of jurisdictions it starts from. |
| `registry/` | The first registry of 391 documents (frozen 18 Oct 2026), its dated amendments and the licence tables. |
| `manifest/` | The corpus. Gap check of 2 Nov 2026 and its model pre-screen (`GAP_CHECK_*`), downloads (`MANUAL_DOWNLOADS_*`, `evidence/`), the master list of files with SHA-256 (`MASTER_*`), author decisions (`AUTHOR_DECISIONS_*`, `AUTHOR_CONFIRMATIONS_*`), tiers, companion links, issuers and their machine check (`ISSUERS_*`), OCR records, and the two inputs of the extraction requests (`EXTRACTION_HEADER_EXTRA_*`, `EXCLUDED_FROM_STAGES_*`). |
| `translation/` | English editions of issuers, the queue and requests of the machine translation, one manifest and one run record per translation run, and the benchmark judged by both authors (`benchmark/`). |
| `units/` | Unit and candidate counts per document, the samples the authors coded blind (`AGREEMENT_SAMPLE_*`), their labels and agreement scores (`DEV_*`, `FACET80_*`, `AGREEMENT_*`), and the exposure registry (`EXPOSURE_REGISTRY_*`): which page and paragraph each author and each model has seen. |
| `index/` | Inputs of the privacy index (coder template, known cases, external measures) and the records of the verification workbooks of 24 and 26 Nov 2026 (`VERIFY_*`, `BLIND_CELL_*`, `SOURCE_URL_CHECK_*`). |
| `talk/runs/`, `extraction/runs/` | Run records of the development and pilot runs: model as returned, prompt, parameters, input hashes and a log of every call ([spec](../docs/RUN_RECORD_SPEC.md)). The records of the production runs hold source text and stay outside the repository. Their register is [`docs/provenance/PRODUCTION_RUNS_2026-11-24.csv`](../docs/provenance/PRODUCTION_RUNS_2026-11-24.csv). |
| `site/` | The list of machine translations that may be published ([ADR-008](../DECISIONS/ADR-008-website-documents-and-published-translations-2026-11-21.md)). |
| `EXPOSURE_ALLOWLIST.json` | The projects whose model output of the first screens was shown to the authors ([`EXPOSURE_LEDGER.md`](../EXPOSURE_LEDGER.md)). |

## Results

The cells of each model, the two-of-three reading, the index, the talk measures and the PET profile are in the files the
website reads: [`site/assets/results.json`](../site/assets/results.json),
[`cell_history.json`](../site/assets/cell_history.json), [`pets.json`](../site/assets/pets.json) and
[`paragraphs.json`](../site/assets/paragraphs.json). They are built by `scripts/site/build_results_site.py` from the
production runs. Quotations in them are limited to 300 characters
([ADR-019](../DECISIONS/ADR-019-website-results-and-short-quotations-2026-11-27.md)).
