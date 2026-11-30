# Handoff: where the work stands (30 Nov 2026)

For an assistant that opens this repository in a new conversation. Read [`AGENTS.md`](AGENTS.md) first (rules that do not
change), then [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) (question, steps, numbers, audits, open items), then this file. The
handoff of 21 Nov with its later notes is in the full record ([`archive/README.md`](archive/README.md)).

## 1. State

1. Production ran on 23 and 24 Nov 2026 on three models (`claude-opus-5-5`, `gpt-6.2-sol`, `deepseek-v4-pro`): talk L1 by
   page, talk L2 facets, extraction with prompt v12.2. Freeze: [`docs/FREEZE_2026-11-23.md`](docs/FREEZE_2026-11-23.md).
2. Audit A5 of the results (26 Nov) led to repairs of the reducer
   ([`docs/REDUCER_REPAIR_2026-11-26.md`](docs/REDUCER_REPAIR_2026-11-26.md)) and to the draft
   [ADR-018](DECISIONS.md).
3. On 30 Nov MB and DS decided that the results are exploratory and that a cell has a value where two of the three models
   agree ([ADR-021](DECISIONS.md)). The verification workbooks of
   26 Nov are not being filled; whether they are dropped is open.
4. On 30 Nov the main branch was reduced to what a reader needs to check and rerun the study
   ([ADR-022](DECISIONS.md)). The single decision records ADR-001 to ADR-022 were replaced by one page,
   [`DECISIONS.md`](DECISIONS.md); a new method decision is a dated entry there.
5. The website cbdcdataset.org is built from `site/` and deployed by MB from his computer.
6. Audit A7b of the website and repository (30 Nov, [`docs/provenance/README.md`](docs/provenance/README.md) §6): the
   headline numbers reproduce. Fixed after it: the replication scripts read the reducer's file, the site builder uses the
   combination of `scripts/exploratory_two_of_three.py`, the rule of 24 Nov is no longer published, labels and links.
   Then (MB, 30 Nov): the research script also writes the talk table and the PET observations that the site reads
   (`build_results_site.py --exploratory <its --out folder>`; `--pack` is gone), `scripts/site/export_own_talk.py` writes
   the paragraphs and `scripts/talk/l1_union.py` the L1 list; 17 measured documents got an exact official address
   (`data/registry/SOURCE_URL_AMENDMENT_2026-11-30.csv`, two have none); the Norges Bank texts stay in the history. Still
   open: a worked replication example and the decision log points that MB and DS have to settle (A7b dispositions in the
   project folder).

## 2. Waiting for the authors

The list is section 4 of [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md). Nothing paid runs without MB's consent, and a merge into
`main` needs his explicit yes.

## 3. Data that is not in the repository and where it is

Source documents, translations and unit texts are under the issuers' copyright and never enter the repository. A new conversation starts with an empty workspace; restore from the authors' Dropbox folder `Dizertace all the PDFs` (reachable only when the conversation is linked to MB's computer `desktop-cl6vbje`; otherwise ask MB to attach the zip files).

| What | Where in Dropbox | SHA-256 |
|---|---|---|
| Unit and candidate files of the 207 documents (with text), plus the dropped duplicate | `CBDC_WORKDATA_2026-11-21/CBDC_UNITS_v13_2026-11-21.zip` | `4bb200226e06de34f49c2a8d23dd8da69dddd5feb795680f819159e13683122a` |
| Reading-order text of every PDF by file hash, and `master_local.json` (file hash → path) | `CBDC_WORKDATA_2026-11-21/CBDC_TEXTCACHE_reading_order_2026-11-21.zip` | `c477821a8f4a6521b5ef3e6344cf4f8ef75453f1a965dbfb4cd820ecb8e4ee7c` |
| Layout text of every PDF by file hash | `CBDC_WORKDATA_2026-11-21/CBDC_TEXTCACHE_layout_2026-11-21.zip` | `ccf3ff4ffcf0f57eaaafa4ee4155f5a7d026e5f45549b6fb8b96321516c28ad0` |
| Translations of the three runs, manifests, benchmark workbooks | `CBDC_TRANSLATION_v12/` | in `data/translation/TRANSLATION_MANIFEST_*.csv` |
| Source PDFs by project; document list by country | `CBDC_MASTER_v12/`, `CBDC_corpus_v2/`; `CBDC_MASTER_v12/CBDC_CORPUS_DOCUMENTS_2026-11-17.xlsx` | in `data/manifest/MASTER_MANIFEST_2026-11-10.csv` |
| Audit packs as sent | `CBDC_AUDIT_2026-11-13/`, `CBDC_AUDIT_2026-11-17/` | |
| Returned workbooks of the authors, unchanged | `_ARCHIV_vyplnene_vstupy/` | hashes in the label files and ADRs |

The paths inside `master_local.json` point to the workspace of the conversation that wrote it and must be re-based.

The production run archive and every other file kept in the authors' project folder are registered with their SHA-256 in
[`docs/provenance/`](docs/provenance/README.md).

## 4. Things that have gone wrong before (do not repeat)

1. Saying a check "enforces" something it only looked at. A4 found the translation ingest and the run-record check passing fictitious inputs. Describe a check by what it verifies, and add a negative test.
2. Reporting a human-coded figure before the second coder: MB's "31 % of translation pairs differ in meaning" became 4 % for DS.
3. Row order differs between the two authors' workbooks; always join on `unit_id` or the pair number, never on row position.
4. A returned workbook can have an emptied cell (row 42 of MB's development sample). Compare the returned file with the generated one before interpreting a blank.
5. Never overwrite a workbook an author may be filling in; never delete on the authors' computer without an exact list and a yes.
6. `device_bash` on MB's computer does not work (no hypervisor); file moves and deletions go through the Dropbox connector; files above about 27 MB go through the file-send route.
7. A chat or agent product is not an admissible interface for a production run (hidden system prompt, model not fixed); it is also not a way around API billing.
8. The per-project results of the sealed model screens of 2 Nov stay sealed; only Norway and the UK are exposed to the authors (`EXPOSURE_LEDGER.md`).
9. The workspace of a conversation is not durable. Anything not pushed or not in Dropbox is lost (ADR-003 records one such loss).
