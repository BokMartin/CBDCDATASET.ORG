# CBDC privacy dataset

An open dataset of what the official documents of retail central bank digital currency (CBDC) projects say about user
privacy and which privacy design they state. It is built only from documents of the body responsible for each project.
Every value a model states leads to a document, a page and a quotation (an access route of "none stated" is inferred from a search of all documents and has none).

Authors: Martin Bok (Prague University of Economics and Business) and Dominik Stroukal (Metropolitan University Prague).
Paper: *Measuring privacy in retail CBDCs with large language models: an open dataset and index from official documents*
(manuscript, 2026). To cite the data, cite the paper; see [`CITATION.cff`](CITATION.cff).
Results, documents and data to browse: **[cbdcdataset.org](https://cbdcdataset.org)**.

## Status: exploratory

Three language models read every measured document on 23 and 24 Nov 2026: `claude-opus-5-5`, `gpt-6.2-sol` and
`deepseek-v4-pro`. A design cell has a value where at least two of the three models give the same value
([ADR-021](DECISIONS.md)). The authors have not checked the cells
against the sources. The two-of-three rule was chosen on 30 Nov 2026, after the authors had seen preliminary results, so it
is not a pre-registered rule.

## What was measured

| | |
|---|---|
| Frame | 44 retail CBDC projects: 43 national projects and the digital euro. 42 have a measured document. |
| Corpus | 776 official documents screened (703 for the 44 projects of the frame), each listed with its role. 218 are evidence publications. 208 documents were measured in English: 163 English originals, 15 English editions of the issuer and 30 machine translations. |
| Design cells | Eight privacy design features per project in the paper and on the website (F1 to F4, F7 to F10; seven scored and the lawful access route F3). The instrument also records objectives and ledger technology (F11, F12), which the results do not use. Example: can the central bank link a payment to a person? Each claim carries a verbatim quotation and a page. |
| Privacy index | The mean of the seven cells F1, F2, F4, F7, F8, F9 and F10, reported as an interval. An undetermined cell counts 0 at the lower end and 1 at the upper end. |
| Privacy talk | Sentences about users' privacy in the project's own documents: 172,078 sentence units, of which 19,574 were selected as candidates for classification. |
| PETs | Privacy-enhancing technologies named in the documents, with the status the document gives each one. |

Result on the core of 16 projects (tiers T1 and T2 as frozen on 17 Nov 2026: five or more evidence publications then;
Canada has four today)
([ADR-021](DECISIONS.md)): 69 of 128 cells have a value under the
two-of-three rule. No core project has a protective commitment in the cells F1, F2, F4 or F7. The hypothesis "much talk,
few commitments" needs 9 of the 16 projects at its lower bound. It reaches 6 at the lower bound and 14 at the upper bound,
so it is inconclusive.

## Where to find what

| You want | In this repository | On the website |
|---|---|---|
| The documents and the role of each | [data/manifest/CORPUS_DOCUMENTS_2026-11-21.csv](data/manifest/CORPUS_DOCUMENTS_2026-11-21.csv), [data/](data/README.md) | [Documents](https://cbdcdataset.org/documents.html) |
| The data files | [data/](data/README.md) | [Databases](https://cbdcdataset.org/data.html) |
| The method | [docs/](docs/README.md) | [Method](https://cbdcdataset.org/method.html) |
| To rerun the test or connect your own model | [scripts/](scripts/README.md), [docs/RUNNER.md](docs/RUNNER.md), [pipeline/](pipeline/README.md) | [Replicate](https://cbdcdataset.org/replicate.html) |
| The results per project and per model | [site/assets/results.json](site/assets/results.json) | [Results](https://cbdcdataset.org/index.html), [PETs](https://cbdcdataset.org/pets.html) |
| The rules in force, who set them and when | [DECISIONS.md](DECISIONS.md) | [Method](https://cbdcdataset.org/method.html) |
| The audits by a second model | [docs/audits/](docs/audits/README.md) | |
| Who has seen which model output | [EXPOSURE_LEDGER.md](EXPOSURE_LEDGER.md) | |
| The commits, runs and files behind each result | [docs/provenance/](docs/provenance/README.md) | |
| The state of each step and what is open | [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | |

## Replicate

```
pip install pytest pycountry openpyxl
python -m pytest -q tests                # no API key needed
```

To run your own model on the documents, follow the four steps on the
[Replicate](https://cbdcdataset.org/replicate.html) page. `scripts/pipeline/replicate.py` prints the commands by default. The
paid run starts only with `--execute` and a spending cap, `--max-usd`.

## What is not in this repository

- **The text of the documents.** It belongs to the issuers. The repository keeps each document's address, page count and
  SHA-256, so that you can check that you hold the same text. The exception is nine machine translations published under
  the issuer's open licence ([ADR-008](DECISIONS.md)).
- **The raw answers of the models in production.** They quote the documents, so they are attached to the release
  [v1.0.0](https://github.com/BokMartin/CBDCDATASET.ORG/releases/tag/v1.0.0) of this repository and not committed. With them every
  published number is rebuilt without a model call and without the documents
  ([RELEASE_RAW_OUTPUTS.md](docs/provenance/RELEASE_RAW_OUTPUTS.md)).
- **The earlier development line, the working papers and the single decision records.** They left the main branch on
  30 Nov 2026 and are kept whole in the history. [archive/README.md](archive/README.md) says what left and where it is.
  [DECISIONS.md](DECISIONS.md) states the rules in force and links to each record.

## Licence and citation

Data and documentation: CC BY 4.0. Code: MIT. Third-party material is excluded ([LICENSE](LICENSE)). Cite with
[CITATION.cff](CITATION.cff). Corrections and missing documents: open an
[issue](https://github.com/BokMartin/CBDCDATASET.ORG/issues).

Assistants working on this repository read [AGENTS.md](AGENTS.md) and [HANDOFF.md](HANDOFF.md) first.
