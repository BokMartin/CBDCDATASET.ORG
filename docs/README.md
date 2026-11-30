# Method documents

The method in short is on the website: [Method](https://cbdcdataset.org/method.html). This folder holds the documents the
method rests on. A file with `DRAFT` in its name is the version that was frozen before production on 23 Nov 2026
([FREEZE_2026-11-23.md](FREEZE_2026-11-23.md)); the name was kept so that the recorded SHA-256 stays valid.

## What is measured, and how

| Document | Content |
|---|---|
| [SOURCE_RULE_D1.md](SOURCE_RULE_D1.md) | Which documents count as evidence: official documents of the competent body on its own channel. |
| [MEASUREMENT_CONTRACT_v12_DRAFT.md](MEASUREMENT_CONTRACT_v12_DRAFT.md) | The design cells F1 to F12, their values, the two status axes and the rules A to C that make a claim a commitment. |
| [PRIVACY_INDEX_SPEC_DRAFT_2026-11-21.md](PRIVACY_INDEX_SPEC_DRAFT_2026-11-21.md) | The privacy index: construct, cells, scoring, interval. |
| [REGISTRATION_A_DRAFT_2026-11-23.md](REGISTRATION_A_DRAFT_2026-11-23.md) | Index, hypothesis and its bounds as fixed before production. It has not been filed with a registry. |
| [PRIVACY_TALK_INSTRUMENT_PROPOSAL_2026-11-12.md](PRIVACY_TALK_INSTRUMENT_PROPOSAL_2026-11-12.md), [TALK_CODEBOOK_cs.tsv](TALK_CODEBOOK_cs.tsv) | The privacy talk layer: sentence units, candidates, relevance and facets, and the codebook the coders and the prompts use. |
| [TRANSLATION_PROCEDURE.md](TRANSLATION_PROCEDURE.md), [LANGUAGE_LEDGER.md](LANGUAGE_LEDGER.md) | Language routes (English original, issuer's English edition, machine translation), the translation runs and their benchmark. |

## Freeze, runs and results

| Document | Content |
|---|---|
| [FREEZE_2026-11-23.md](FREEZE_2026-11-23.md) | SHA-256 of every prompt, schema, input and script fixed before the first production call. |
| [RUNNER.md](RUNNER.md), [RUN_RECORD_SPEC.md](RUN_RECORD_SPEC.md) | How a run is planned, capped, sent and recorded. |
| [RUN_STATEMENT.md](RUN_STATEMENT.md) | Generated: model, prompt, parameters and inputs of every run whose record is in the repository. |
| [provenance/](provenance/README.md) | Commits behind each result, the register of the production runs, the register of files kept outside the repository. |
| [REDUCER_REPAIR_2026-11-26.md](REDUCER_REPAIR_2026-11-26.md), [RUN_INCIDENTS_2026-11-26.md](RUN_INCIDENTS_2026-11-26.md) | What was repaired in the reduction of answers to cells after audit A5, and what went wrong during the runs. |

## Reports of single steps

| Document | Step |
|---|---|
| [TALK_AGREEMENT_PROTOCOL_v2_2026-11-13.md](TALK_AGREEMENT_PROTOCOL_v2_2026-11-13.md), [FACET80_AGREEMENT_2026-11-23.md](FACET80_AGREEMENT_2026-11-23.md) | Blind coding by the two authors: protocol, and agreement on 80 sentences. |
| [EXTRACTION_AGREEMENT_2026-11-24.md](EXTRACTION_AGREEMENT_2026-11-24.md) | Agreement of the three models on the cells. |
| [PILOT_API_2026-11-23.md](PILOT_API_2026-11-23.md), [DEV_ROUND_2026-11-23.md](DEV_ROUND_2026-11-23.md) | Paid pilot and development round on Norway and the United Kingdom before production. |
| [OCR_2026-11-23.md](OCR_2026-11-23.md), [ISSUER_CHECK_2026-11-23.md](ISSUER_CHECK_2026-11-23.md) | Pages without a text layer, and the machine check of issuer metadata. |
| [LITERATURE_CHECK_NIJSSE_PINTO_2026-11-21.md](LITERATURE_CHECK_NIJSSE_PINTO_2026-11-21.md) | Documents cited by Nijsse and Pinto (2026) checked against the corpus. |

## Decisions and audits

The rules in force, who set each and when are in [`DECISIONS.md`](../DECISIONS.md). The prompts, briefs and reports of the audits by a second
model are in [`audits/`](audits/README.md).
