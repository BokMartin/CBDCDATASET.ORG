# CBDC privacy dataset: project brief

**One page to read first.** What the project is for, how it works, what is done, and which parts a second model has audited. Kept current: the numbers below are generated from the data files and checked in CI; the rest is updated at the end of every working session. Working rules for any assistant are in [`AGENTS.md`](AGENTS.md).

Authors: Martin Bok (MB), Dominik Stroukal (DS), Prague University of Economics and Business. Target: a measurement-and-data paper in *Data & Policy*. Technical collaborator: an LLM (Claude), supervised by the authors.

> **State on 26 Nov 2026 (this block supersedes the sections below where they differ; they were written on 21 Nov).**
> Production ran on 23 and 24 Nov (talk L1 by page, L2 facets, extraction EX2 on three models; freeze
> `docs/FREEZE_2026-11-23.md` with amendment 1; ADR-016). Outputs were opened under ADR-017 (MB, 24 Nov): blind coding of
> the core cells is replaced by verification of model citations. Audit A5 of the results (26 Nov) returned NO-GO for
> verification with the workbooks of 24 Nov, for the index and hypothesis in the article, for results on the website and for
> submission, and GO with conditions for a preview to the supervisor; dispositions in the
> [ADR-018 draft](DECISIONS/ADR-018-audit-2026-11-26-A5-dispositions-DRAFT.md), report registered in
> [`docs/audits/README.md`](docs/audits/README.md) §4. Done on MB's choice of 26 Nov: reducer repairs
> ([`docs/REDUCER_REPAIR_2026-11-26.md`](docs/REDUCER_REPAIR_2026-11-26.md)), the replay script
> (`scripts/audit/recompute_results.py`), the incident ledger ([`docs/RUN_INCIDENTS_2026-11-26.md`](docs/RUN_INCIDENTS_2026-11-26.md)),
> the exposure registry with the verification pages, and two-pass verification workbooks
> (`scripts/review/build_verification_workbook_v2.py`). **Next:** both authors fill pass 1, lock it, then pass 2; the
> authors decide Part C of ADR-018 (DS has confirmed nothing since ADR-013). Per-project values stay out of the repository
> until verification is locked.

## 1. Goal

**Question.** When the makers of a retail central bank digital currency say it will respect privacy, what exactly do they say, and what have they committed to?

**Product.** An open, auditable dataset built only from official documents, in which every value leads to a document, a page and a sentence, with two layers that are never mixed:

- **Talk**: every statement about users' privacy, identifiability or data access in the project's own documents, labelled by who speaks, which aspect of privacy it concerns, and (if human coders can agree on them) stance, basis, decision status and implementation.
- **Commitment**: ten design features (cells F1 to F12; F5 and F6 are reserved; e.g. *can the central bank link a payment to a person?*), counted only when the competent body has decided them or the system runs them ([measurement contract](docs/MEASUREMENT_CONTRACT_v12_DRAFT.md), rules A to C).

**What the paper will report.** Per aspect, which projects talk about it in their own voice and which have an admissible commitment (a 2 × 2 table of named projects); the highest rung each project has reached per aspect (declaration, policy, legal or technical basis, decided, operational); an event history per project (the year each rung was first reached); corpus-level series by year; coverage and missingness.

**What it will not claim.** No ranking of projects by amount of privacy talk, no difference of a talk and a commitment index, no "silent" projects, no yearly share per project, no causal language. Whose voice: the executive side of the project, usually led by the central bank. Acts of a legislature are companions: cited, linked, never measured as talk.

## 2. Pipeline

```mermaid
flowchart TD
  A["Frame: 44 projects"] --> B["Official documents<br/>registry + gap check"]
  B --> C{"Authors decide<br/>each document"}
  C -->|evidence| D["English text<br/>A original / B issuer edition / D machine translation"]
  C -->|companion| K["Cited for status and legal state<br/>linked to evidence of the same or nearest year"]
  D --> E["Sentence units<br/>split before any model sees them"]
  E --> F["Candidates:<br/>dictionary + neighbours + 5 % random control"]
  F --> G{"Two authors code<br/>a development sample"}
  G -->|facets that pass| H["Codebook and prompts frozen<br/>registration"]
  H --> I["Reference sample (400) by authors<br/>+ model labels all candidates"]
  I --> J["TALK tables"]
  D --> L["F-cell claims with quote and page<br/>citation check, rules A to C"]
  K --> L
  L --> M["COMMITMENT matrix"]
  J --> N["Talk against commitment<br/>event history · open data · website"]
  M --> N
  classDef done fill:#d9ead3,stroke:#6aa84f,color:#000
  classDef now fill:#fff2cc,stroke:#bf9000,color:#000
  classDef todo fill:#eeeeee,stroke:#999999,color:#000
  class A,B,C,D,E,F,K done
  class G now
  class H,I,J,L,M,N todo
```

Green: done. Yellow: in progress (waiting for the authors' coding). Grey: not started. The colours are set by hand in this file when a step changes.

## 3. Where things stand

<!-- NUMBERS:BEGIN (generated by scripts/pipeline/update_brief.py; do not edit by hand) -->
State of the data files as of **2026-11-23** (dates are those of the files, not of the day you read this).

| | |
|---|---|
| Analytic frame | **44 projects** = 43 national retail candidates + the digital euro |
| Official documents collected | 783 files in the master folder; 776 document rows, each with an author or model decision or, for 3 candidates, awaiting one |
| Evidence documents (in the frame) | **218 publications** (223 rows); 223 of 223 decided or confirmed by an author |
| Companion documents (in the frame) | 283, cited for status and timeline; linked to evidence of the same year 194, of the nearest year 87, no link 2; 64 reviewed by an author |
| Tiers by number of evidence publications | T1 (8+): 8 · EU, IL, JM, JP, KZ, SE, TW, UK<br>T2 (5 to 7): 8 · AU, BS, CA, HK, IN, NO, NZ, RU<br>T3 (4 or fewer): 28 |
| English text for measurement | 208 documents of 42 projects (197 evidence publications and 11 INCLINED documents, ADR-010): 163 English originals, 15 issuer English editions, 30 machine translations; 21 evidence documents still without English text |
| Machine translation | 3 API runs, 199 calls, 43 documents translated (benchmark translations excluded) |
| Sentence units | 172 078 units; 19 574 candidates for classification (dictionary hits 7 882, neighbours 5 991, random control 5 701) |
| Human coding | development sample: drawn, 120 units; relevance coded blind by MB and DS (118 units both coded): agreement 67%, Krippendorff's alpha 0.46 (below the 0.667 of the protocol); without the pairs that hold a U: 88 units, agreement 83%, alpha 0.64; facets not coded · reference sample (400): not drawn |
| Human judgement of translation | matched pairs, weighted to 163 matched sentences, judgeable pairs only · DS: same meaning and strength 87%, weaker 3%, stronger 6%, meaning differs 4% · MB: same meaning and strength 59%, weaker 5%, stronger 6%, meaning differs 30% · **the two judges agree on 59% of the 86 pairs (Cohen's kappa 0.38); not adjudicated** |
| Model classification of units | **not started** (no unit has been labelled by a model) |
| Tests in CI | 168 |
<!-- NUMBERS:END -->

## 4. Checklist, with what a second model has audited

Purpose, rules and register of the audits: [docs/audits/README.md](docs/audits/README.md). Audits so far: **A1** external consultation, 28 Oct 2026 ([ADR-001](DECISIONS/ADR-001-consultation-2026-10-28-dispositions.md)) · **A2** independent audit, 2 Nov ([report](docs/audits/INDEPENDENT_AUDIT_OPENAI_2026-11-02.md), [ADR-002](DECISIONS/ADR-002-audit-2026-11-02.md)) · **A4** independent audit before the paid runs, 17 Nov ([report](docs/audits/INDEPENDENT_AUDIT_2026-11-17.md), [ADR-007](DECISIONS/ADR-007-audit-2026-11-17-dispositions.md)) · **A3** independent audit, 13 Nov, of the work of 3 to 13 Nov up to commit `4d4f142` ([report](docs/audits/INDEPENDENT_AUDIT_2026-11-13.md), [ADR-005](DECISIONS/ADR-005-audit-2026-11-13-dispositions.md)). An auditor never sees source documents, translations or sealed results, so document content and search completeness are outside every audit.

| # | Step | Status | Audited by a second model | Checked by the authors |
|---|---|---|---|---|
| 1 | Project frame | done: 44 projects | A2, A3 (43 national); the inclusion of the euro area came after A3 | MB decision 13 Nov |
| 2 | Source rule and gap check (378 candidates found) | done | A3 recounted; completeness of the search **not auditable** | n/a |
| 3 | Download, hashes, master manifest | done; 13 candidates could not be fetched | A3 recounted the manifest (files not re-hashed) | n/a |
| 4 | Decision on every document (evidence / companion / drop) | done for evidence; most companions still rest on the model (see the numbers) | **not audited** (made after A3) | MB: all evidence rows; DS to confirm |
| 5 | Companion rule, legal texts, links by year | done | **not audited** | MB 13 Nov; DS to confirm |
| 6 | Tiers | done | logic A3; current values changed since | follow from step 4 |
| 7 | Language detection, issuer English editions | done | A3 | n/a |
| 8 | Machine translation (3 runs) | done; 1 re-translation waits for API credit | hash chain on 2 examples A3; run 3, reading-order rule and page spans **not audited** | no author reads the source languages |
| 9 | Translation quality: benchmark on 5 documents | automatic part done; human judgement of the 86 matched pairs returned by both authors on 17 Nov: the judges agree on 59 % of the pairs (Cohen's kappa 0.38); "meaning differs" 30 % for MB and 4 % for DS (numbers above); not adjudicated | A3: not sufficient for decision status and modality; the human result **not audited** | MB and DS judged 86 pairs; joint adjudication of the pairs on which they differ and MB's 30 unmatched sentences **pending** (HANDOFF §4) |
| 10 | Measurement contract (F1 to F12, rules A to C) | draft v12, not frozen; posture layer retired 13 Nov | A1, A2; A3 compared it with the talk facets | to adopt before the freeze |
| 11 | Extraction pipeline for F-cells (prompts, citation check, derivation) | built; development runs for Norway and the UK only | A2 | NO and UK cells reviewed as development |
| 12 | Sealed model screens of 2 Nov (census, statement survey) | done on the old core; superseded as measurement | A2 (aggregates) | aggregates only |
| 13 | Dictionary pilot of privacy talk | done | A3 | n/a |
| 14 | Sentence units and candidate selection | done, version 2 | version 1 A3 (found too rough); version 2 **not re-audited** | n/a |
| 15 | Talk codebook, schema, prompts | draft v0.3 | v0.2 A3 (found inconsistent with the contract); v0.3 **not re-audited** | to be tested in step 17 |
| 16 | Issuer and voice of each document | pre-filled by the model | counts A3 | **pending** |
| 17 | Development sample of 120 units | relevance coded blind by MB (118 valid) and DS (120) on 17 Nov: alpha 0.46, below the threshold; the disagreement sits in "U" (ADR-007 §6). Facets not coded by decision of MB (ADR-006) | first design and scorer A3; A4: inputs not reconciled, "U" ambiguous (F03, F11) | codebook for humans to repair; MB fix file `TALK_DEV_FIX_MB_2026-11-17.xlsx` |
| 18 | Freeze codebook and document set; register (OSF, Zenodo) | not started | — | — |
| 19 | Reference sample of 400 units | not drawn | — | — |
| 20 | Model labels all candidate units | not started | — | — |
| 21 | Talk tables, event history, yearly series | designed, not built | design A3 (funnel rejected, replaced) | — |
| 22 | F-cell extraction on the v12 corpus, blind human reference | not started | — | — |
| 23 | Talk against commitment, analysis, paper | not started | — | — |
| 24 | Website | rebuilt 21 Nov on the real corpus: map of the 44 projects and a database of all 776 documents with decisions and links; no results shown; 9 Taiwanese machine translations published under the issuer's open licence ([ADR-008](DECISIONS/ADR-008-website-documents-and-published-translations-2026-11-21.md)) | not audited | MB decided on translations 21 Nov; DS to confirm |

**Not covered by any audit and worth one before the freeze (step 18):** steps 4, 5, 8 (run 3), 14 (version 2), 15 (v0.3) and 17, i.e. everything changed after commit `4d4f142`.

## 5. Next, in order

**30 Nov 2026 (ADR-021, MB and DS):** results are exploratory, on the cells where at least two of the three models agree; verification by the authors is no longer a precondition of the article. The items below are kept as the record of the earlier plan.

1. **Audit A4 (17 Nov) returned NO-GO for calibration and for production** ([report](docs/audits/INDEPENDENT_AUDIT_2026-11-17.md), 18 findings, 8 blockers; dispositions and MB's decisions of 17 Nov in [ADR-007](DECISIONS/ADR-007-audit-2026-11-17-dispositions.md); state of each finding in [docs/audits/README.md](docs/audits/README.md), section 5). No paid call before the repairs.
2. **What waits for whom is listed in [HANDOFF.md](HANDOFF.md)**, sections 4 and 5. In short: the authors adjudicate their disagreements on relevance and on the translation benchmark (the codebook is repaired from that), decide on blank coding of voice and aspect, adopt contract v12 and review issuer metadata; the pipeline author builds the runner, the exposure registry and the v12 extraction instrument. Then a capability probe, development rounds, a confirmation set and audit A5.
3. Facets: relevance validated independently; the others verified with planted errors (ADR-006 A, replacing the blind facet coding of [protocol v2](docs/TALK_AGREEMENT_PROTOCOL_v2_2026-11-13.md)).
4. Audit A5 of everything changed since A4; freeze; register.
5. Reference sample and model classification; double coding of the five benchmark documents (issuer English against machine translation), which decides how far translated text may be used; talk tables.
6. F-cell extraction and blind reference on the v12 corpus; talk against commitment; paper.

**Scope.** The authors keep the full scope they defined: all talk facets, all F-cells of the index and all projects of the frame. No reduction of scope is planned, and the full scope is what will be registered (MB, 22 Nov 2026).

## 6. Where to look

| For | File |
|---|---|
| Decisions and why | `DECISIONS/ADR-001` to `ADR-010` (ADR-008 to ADR-010: decided by MB on 21 Nov, DS to confirm) |
| Which document is evidence | `data/manifest/TIERS_<date>.csv`, `AUTHOR_DECISIONS_*.csv`, [source rule](docs/SOURCE_RULE_D1.md) |
| Where the last session stopped; what waits for the authors; data outside the repository | [HANDOFF.md](HANDOFF.md) |
| What the audits are for, their rules, register and open findings | [docs/audits/README.md](docs/audits/README.md) |
| Translation procedure and benchmark | [docs/TRANSLATION_PROCEDURE.md](docs/TRANSLATION_PROCEDURE.md) |
| Which documents are read, by project (207 documents, 42 of 44 projects) | [data/manifest/CORPUS_COVERAGE_2026-11-21.csv](data/manifest/CORPUS_COVERAGE_2026-11-21.csv), [CORPUS_DOCUMENTS_2026-11-21.csv](data/manifest/CORPUS_DOCUMENTS_2026-11-21.csv) |
| Models, prompts, inputs and settings of every run (what the paper states) | [docs/RUN_STATEMENT.md](docs/RUN_STATEMENT.md), rules in [docs/RUN_RECORD_SPEC.md](docs/RUN_RECORD_SPEC.md) |
| Talk instrument | [ADR-004](DECISIONS/ADR-004-unit-based-privacy-talk-instrument-2026-11-12.md), `schema/talk_units_v13_DRAFT.json`, [codebook](docs/TALK_CODEBOOK_cs.tsv), `pipeline/prompts/talk_*.md` |
| Who has seen which model output | [EXPOSURE_LEDGER.md](EXPOSURE_LEDGER.md) |
| History before 3 Nov | `METHOD.md`, `docs/PROCESS_v12.md`, `PROGRESS_cs.md` (not updated since) |

Source documents, translations and unit texts are not in this repository (issuers' copyright); it holds their hashes and locations.
