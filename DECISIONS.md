# Method and decision log

This page states the rules of the study that are in force, when each was set and by whom, and whether it was set before
the production outputs of the models existed. The method in short is on the website:
[Method](https://cbdcdataset.org/method.html). The results are on [Results](https://cbdcdataset.org/results.html).

MB is Martin Bok, DS is Dominik Stroukal. "Freeze" is the commit of 23 Nov 2026, 20:43:23 UTC (`7f99c34`; no tag marks it), that fixed the
prompts, the inputs and the rules then in force before production; section 2 says which rules came later ([docs/FREEZE_2026-11-23.md](docs/FREEZE_2026-11-23.md)). The first production record
starts at 20:44:57 UTC. The outputs of the 14 core projects other than Norway and the United Kingdom were kept closed
until 24 Nov 2026, about 17:50 UTC.

Until 30 Nov 2026 each decision had its own record (ADR-001 to ADR-022). The records left the main branch on that day
(MB, 30 Nov 2026) and are kept unchanged in the history. [Section 5](#5-the-original-records) lists them with a link to
each. A new method decision is added to this page as a dated entry with who decided, when and on what basis.

## 1. Rules in force

"Before" in the fourth column means the rule was in the freeze. "After" means it was set when the authors had seen
production outputs.

| Rule | Set on | By | Before the outputs? | Record |
|---|---|---|---|---|
| **Frame.** 44 retail CBDC projects: 43 national projects and the digital euro. The ECCU and Brazil are outside. | 13 and 21 Nov | MB | Before | ADR-005, ADR-010 |
| **Evidence.** Only official documents of the body competent for the project, on its own channel ([SOURCE_RULE_D1](docs/SOURCE_RULE_D1.md)). A document issued after 18 Oct 2026 is not eligible. | 13 and 22 Nov | MB, DS | Before | ADR-005, ADR-012 D11 |
| **Joint and wholesale reports** (status INCLINED). A joint retail report attributable to the project can give a LEANING value, flagged and used in a sensitivity variant only. Wholesale material is context and a source of PET observations. Neither is ever a commitment. | 21 and 22 Nov | MB, DS | Before | ADR-010, ADR-012 D5 |
| **Core.** The 16 projects of tiers T1 and T2, with the tiers as frozen on 17 Nov. The other 26 measured projects (T3) are reported apart. Moving a document to INCLINED does not lower a tier. | 22 Nov | MB, DS | Before | ADR-012 D1, D13; ADR-010 |
| **Cells and status.** Ten design cells, F1 to F12 with F5 and F6 reserved. Each claim carries a decision status and an implementation status as two fields ([contract v12](docs/MEASUREMENT_CONTRACT_v12_DRAFT.md)). | 2 and 22 Nov | MB, DS | Before | ADR-001, ADR-012 D10 |
| **What counts as a commitment** (rule C). A cell is a commitment only if all hold: its value is yes or no (or a category of F3); every decisive qualifier is documented; the claim is endorsed by the competent decision authority, or is operational and described in an official document; no conflict is unresolved; the claim is not rejected or superseded. A "no" needs the same evidence as a "yes". A consultation paper, a draft, an option under study or an experiment report is "considered", not endorsed. One predicate, `committed()` in `scripts/derive_index.py`, serves every count. | 2 and 22 Nov | MB, DS | Before | ADR-001 (rules A and C), ADR-012 D10 |
| **Anonymity.** A rejection of full anonymity is a flag. F7 is "no" only where a document states that every route requires identification. Nothing is inferred from silence. | 22 Nov | MB, DS | Before | ADR-012 D9 |
| **Which claim sets a model's cell.** The claims of the highest status class win: endorsed or operational, then considered or tested, then unclear. Among them the newest document wins. A newer document replaces an older one only at the same weight of the claim, so a newer consideration does not override an older decision. Two claims of the same class and date with different values are a conflict and give no value. | 22 Nov; confirmed 30 Nov | MB, DS | Before | ADR-012 D4, ADR-021 D3 |
| **Index.** The mean of seven cells, F1, F2, F4, F7, F8, F9 and F10, as an interval: an undetermined cell counts 0 at the lower end and 1 at the upper end. Less access, less identification and no re-identification mean more privacy. Beside it, outside the mean: the four-cell index F1, F2, F4, F7; F3 as a category; the PET profile, with codes from Nijsse and Pinto (2026). Privacy talk never enters the index. | 21 and 22 Nov | MB, DS | Before | ADR-009, ADR-012 D4 |
| **Hypothesis "much talk, few commitments".** Much talk: own-voice privacy talk in at least two publications and at least 1 own-voice relevant unit per 100 eligible units. Few commitments: fewer than 2 of the 4 protective commitments F1, F2, F4, F7. Each project gets a lower and an upper reading; L and U count the projects that meet both conditions. The hypothesis holds if L is 9 or more of the 16 core projects, fails if U is 8 or less, and is inconclusive otherwise. No sign test. | 22 and 23 Nov | MB, DS (bounds: MB) | Before | ADR-012 D3; [Registration A draft §3](docs/REGISTRATION_A_DRAFT_2026-11-23.md) |
| **Machine translations.** Documents read in machine translation are in the main result. A variant without them is reported beside it. A translation differs from its source only where a word that sets the force of a statement changes (could, will) or a segment is mispaired. | 22 Nov | MB, DS | Before | ADR-012 D6, ADR-011 |
| **Privacy talk.** Measured on fixed sentence units made before any model run: a published dictionary, a relevance label, then facets. No count-based index and no ranking by amount of talk. | 12 and 13 Nov | MB | Before | ADR-004, ADR-005 |
| **Three models.** `claude-opus-5-5`, `gpt-6.2-sol` and `deepseek-v4-pro` read every measured document with the same request. | 17 and 23 Nov | MB | Before | ADR-006, ADR-014 |
| **Requests.** Extraction prompt v12.2. Requests of at most 60,000 characters. Relevance is asked page by page. General publications are sent as their CBDC pages and one page either side. A law can supply legal references but cannot originate a design cell. | 23 Nov | MB | Before | ADR-013, ADR-015 |
| **Freeze in place of a registration.** The study was not registered before production. The freeze commit and its list of SHA-256 take the place of a registration. | 23 Nov, 20:03 UTC | MB | Before | ADR-016 |
| **Combination of the three models: two of three.** A cell has the value that at least two of the three models give. It is a commitment only if at least two models give the protective value and their cells pass rule C. Relevance and voice of a talk unit follow the same rule. The website calls this soft agreement, and agreement of all three models hard agreement. | 30 Nov | MB, DS | **After** | ADR-021 D2 |
| **Status of the results: exploratory.** No result is called validated or confirmed. The authors did not check the cells against the sources. | 30 Nov | MB, DS | **After** | ADR-021 D1 |
| **Reported beside the headline:** agreement of all three models; two of three with a documented and located quotation in each agreeing model; two of three without machine translations; the rule of the freeze (next section). The per-model results stay in the data. | 30 Nov | MB, DS | **After** | ADR-021 D5 |
| **Website.** It shows results with quotations of at most 300 characters, the document, the page and a link to the issuer. Nine machine translations are published under the issuer's open licence. | 21 and 27 Nov | MB (DS confirmed the translations) | Translations before, results after | ADR-008, ADR-019 |
| **Repository.** The main branch holds what is needed to check and rerun the study. Everything else stays in the history ([archive/README.md](archive/README.md)). | 30 Nov | MB | After | ADR-022 |

## 2. What was fixed before the outputs and what was not

The frame, the corpus, the cells, the rule for a commitment, the index, the hypothesis with its thresholds and bounds,
the prompts and the three models were fixed in the freeze, before the first production call.

The rule that combines the three models was not. The freeze held a different rule: in the core, both authors code every
cell from the sources before any model output is opened, and the models are a comparison; outside the core a cell has a
value only if all three models agree with a located quotation and a source check (ADR-012 D2). The authors dropped the
blind coding on 24 Nov and did not run the verification that replaced it. They chose the two-of-three rule on 30 Nov
2026, after they had seen the preliminary results of 24 Nov and their audit of 26 Nov. It is not a pre-registered rule.
The headline results are therefore exploratory, and the article says so. The part of the frozen rule that can be computed
without the authors' coding (a value only where all three models agree with a located quotation) gives L = 0 and U = 14,
which is also inconclusive.

Three things were known to the authors before the freeze and are recorded in
[EXPOSURE_LEDGER.md](EXPOSURE_LEDGER.md). Norway and the United Kingdom, two of the 16 core projects, were the development
cases, so the authors had seen model output for them. A model-only screen of 2 Nov gave aggregate counts across the
projects. Both authors had read Table 2 of Nijsse and Pinto (2026), which covers 9 of the 16 core projects; no comparison
with that table is presented as validation.

## 3. Changes after the freeze

| Date (2026) | Change | By | Record |
|---|---|---|---|
| 23 Nov, about 21:10 UTC | Amendment 1 of the freeze: nine pages written in another script are left out of the extraction requests, because two models marked them unreadable. Ten requests change. No production extraction result had been used. | assistant, recorded in the freeze | [FREEZE](docs/FREEZE_2026-11-23.md) |
| 24 Nov | Blind coding of the 14 core projects by the authors is dropped. In its place: both authors verify every cell for which a model gives a value against the cited page. The outputs of the 14 projects are opened. | MB | ADR-017 |
| 26 Nov | Audit A5 of the results by a second model. The reduction of answers to cells is repaired where it did not follow the contract ([REDUCER_REPAIR](docs/REDUCER_REPAIR_2026-11-26.md)). The verification workbooks are rebuilt in two passes. | MB (choice of the repairs) | ADR-018, parts A and B |
| 27 Nov | Results go on the website, marked preliminary, with short quotations. The values of the 14 projects under verification are withheld. | MB | ADR-019 |
| 30 Nov | The verification is not run. Results are exploratory and rest on two of three models. The withheld values are shown again. | MB, DS | ADR-021, ADR-019 addendum |
| 30 Nov | The main branch is reduced; the full record and the decision records stay in the history. | MB | ADR-022 |
| 30 Nov | After audit A7b: the reading of 24 Nov ("one model, none contradicting", hypothesis 13 to 14) is no longer published; the website computes the vote, the commitment and the hypothesis with the functions of `scripts/exploratory_two_of_three.py` (no published number changes); the freeze is cited by its commit, and no tag is added. | MB | [provenance §4, §6](docs/provenance/README.md) |
| 30 Nov | The Norges Bank texts of the development runs (2 to 10 Nov) stay in the git history; the history is not rewritten, so the anchors `7f99c34`, `54a49b2` and `1f11794` remain valid (terms of reuse: [LICENSE](LICENSE)). The talk table, the PET observations, the own-voice paragraphs and the L1 list are written by committed scripts; the directional gap is computed under each reading the site shows. Exact official addresses were added for 17 measured documents; two have none. | MB | [provenance §6](docs/provenance/README.md), `data/registry/SOURCE_URL_EXACT_2026-11-30.csv` |
| 2 Dec | After audit A8 of the paper: seven evidence texts from staff research series, or with a disclaimer that gives the views to the authors, had been labelled as issuer evidence, against the source rule (contract §7.1: staff research corroborates, never establishes). Every agreed Canadian value rested on two of them. The results are computed both ways from the stored responses, without a model call, and the website offers a switch "Staff papers": corroborate only, or count as the issuer (the results of 30 Nov). Core cells with a value: 65 of 128 against 69; hypothesis L = 6, U = 13 against 14, inconclusive either way. The list, with four texts checked and not switched: `data/manifest/STAFF_RESEARCH_2026-12-02.csv`. | MB (the switch) | this entry |
| 2 Dec | The main reading counts the seven staff research texts as issuer evidence, with a note on the website and in the paper that this departs from the frozen rule; the frozen rule (corroborate only) is the second position of the switch and a robustness row in the paper. Headline: 69 of 128 core cells, L = 6, U = 14. | MB | this entry |
| 6 Dec | The raw model outputs of production are published unchanged as assets of the release v1.0.0 of this repository, with the checked answers that rebuild every published number without source text (`scripts/exploratory_two_of_three.py --checked`). Their quotations (up to 524 characters, about 13 % of the text of the measured documents) go beyond the 300-character rule of the website; they remain the issuers' material. The unit archive (document text) stays private. | MB (6 Dec, in the project thread: full answers unchanged; the release and its tag are created by MB) | [RELEASE_RAW_OUTPUTS](docs/provenance/RELEASE_RAW_OUTPUTS.md) |
| 6 Dec | The repository is renamed from `cbdc-dataset-v11` to `CBDCDATASET.ORG`, the name of the website. GitHub redirects the old addresses, so links in dated files, which keep the old name, still resolve. | MB | this entry |
| 2 Dec | After audit A9: staff research no longer closes the search from which the reducer infers F3 "none stated"; a project whose only text is staff research has an open search. The main reading does not change. Under the frozen rule Uruguay loses F3 (tier 3: 45 of 208 instead of 46; unanimity 18 instead of 19) and Claude alone gains an inferred F3 for Canada; no core number of the paper changes. | assistant (repair of an implementation error; no rule changes) | `scripts/extraction/reduce_v122.py` |

## 4. Open

- Whether the verification workbooks of 26 Nov are dropped or kept for a later revision (ADR-021 D1).
- The date of a claim: the document year or the event date it states. The reducer takes the later of the two (ADR-018 C15).
- The other open rows of audit A5: treatment of an unknown commitment status, the layer of about 17 documents of
  legislatures, governments and research, the mapping of PET names, a registration of the remaining steps (ADR-018 part C).
- DS has confirmed ADR-008 to ADR-012 (relayed by MB on 22 Nov) and decided ADR-011 and ADR-021 jointly with MB. The
  records ADR-004 to ADR-007, ADR-013 to ADR-020 and ADR-022 carry no confirmation by DS in his own words.
- Whether the World Bank and BIS publications reproduced in the Aruban conference summary (`AW_CAND-022`) leave the talk
  count: 12 of its 16 own-voice sentences come from them (audit A9 §1); today they are counted and disclosed in the paper.
- Whether the four texts with a partial disclaimer stay issuer evidence (`data/manifest/STAFF_RESEARCH_2026-12-02.csv`,
  switched = no).
- The study is not filed with a registry. A filing would state that the data were collected after the freeze and before
  the registration (ADR-016).

## 5. The original records

All 22 records, unchanged, are in the folder `DECISIONS/` of commit
[`1f11794`](https://github.com/BokMartin/CBDCDATASET.ORG/tree/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS). Each
row links to the record at that commit. Audit files and frozen documents that link to `DECISIONS/` resolve there too.

| Record | Date (2026) | Subject | Decided by |
|---|---|---|---|
| [ADR-001](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-001-consultation-2026-10-28-dispositions.md) | 2 Nov | Dispositions of the external consultation of 28 Oct: rules A to F of the contract | Proposal of the assistant; four rows initialled by MB on 30 Oct |
| [ADR-002](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-002-audit-2026-11-02.md) | 2 Nov | Dispositions of the audit of 2 Nov | Proposal of the assistant |
| [ADR-003](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-003-container-loss-and-restoration-2026-11-09.md) | 9 Nov | Loss of the working container and restoration of the repository | MB |
| [ADR-004](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-004-unit-based-privacy-talk-instrument-2026-11-12.md) | 12 and 13 Nov | Privacy talk measured on sentence units | MB |
| [ADR-005](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-005-audit-2026-11-13-dispositions.md) | 13 Nov | Audit A3; frame of 44 projects; evidence and companion documents | MB |
| [ADR-006](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-006-validation-by-verification-and-run-design-2026-11-17.md) | 17 Nov | Validation by verification; runs on three models | MB (part A); part B was a proposal |
| [ADR-007](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-007-audit-2026-11-17-dispositions.md) | 17 Nov | Audit A4, before the paid model runs | MB (six points); the rest a proposal |
| [ADR-008](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-008-website-documents-and-published-translations-2026-11-21.md) | 21 Nov | Website on the real corpus; machine translations published under open licences | MB; DS confirmed 22 Nov |
| [ADR-009](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-009-privacy-index-headline-2026-11-21.md) | 21 Nov | The privacy index as a headline result. Amended by ADR-012 | MB; DS confirmed 22 Nov |
| [ADR-010](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-010-inclined-status-DRAFT-2026-11-21.md) | 21 and 22 Nov | Status INCLINED; Brazil outside the frame; a tier is not lowered. Narrowed by ADR-012 D5 | MB; DS confirmed 22 Nov |
| [ADR-011](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-011-joint-adjudication-relevance-and-translation-2026-11-22.md) | 22 Nov | Joint adjudication of the authors' disagreements on relevance and translation | MB and DS |
| [ADR-012](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-012-audit-2026-11-22-A4b-dispositions.md) | 22 Nov | Audit A4b of 18 author decisions: core of 16 projects, index of seven cells, hypothesis | MB; DS confirmed 22 Nov |
| [ADR-013](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-013-audit-2026-11-23-A4c-extraction-prompt.md) | 23 Nov | Audit A4c of the extraction prompt; prompt v12.2 adopted | MB, written for both authors |
| [ADR-014](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-014-openai-model-gpt-6.2-sol-2026-11-23.md) | 23 Nov | The OpenAI model is `gpt-6.2-sol` | MB |
| [ADR-015](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-015-after-development-round-2026-11-23.md) | 23 Nov | Changes after the development round on Norway and the United Kingdom | MB |
| [ADR-016](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-016-production-before-registration-2026-11-23.md) | 23 Nov | Production before registration; a dated freeze takes its place | MB |
| [ADR-017](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-017-core-cells-by-verification-2026-11-24.md) | 24 Nov | Core cells by verification of model citations instead of blind coding. Replaced for the article by ADR-021 | MB |
| [ADR-018](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-018-audit-2026-11-26-A5-dispositions-DRAFT.md) | 26 Nov | Dispositions of audit A5 of the results. Draft; part C is open | MB (parts A and B) |
| [ADR-019](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-019-website-results-and-short-quotations-2026-11-27.md) | 27 and 30 Nov | Results on the website with quotations of up to 300 characters | MB |
| [ADR-020](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-020-repository-record-and-cleanup-2026-11-27.md) | 27 Nov | The repository as the record of the procedure, after audit A6. Its decision 1 is changed by ADR-022 | MB (decisions 1 to 3) |
| [ADR-021](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-021-exploratory-results-two-of-three-2026-11-30.md) | 30 Nov | Results are exploratory; a cell has a value where two of three models agree | MB and DS, as reported by MB |
| [ADR-022](https://github.com/BokMartin/CBDCDATASET.ORG/blob/1f1179405a2767df57f80df74753cf61549afe9c/DECISIONS/ADR-022-slim-main-and-full-record-2026-11-30.md) | 30 Nov | Main branch reduced; full record and decision records kept in the history | MB (wording by the assistant) |
