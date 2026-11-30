# ADR-022: main branch reduced to what is needed to check and rerun the study; the full record stays in the history (30 Nov 2026)

Status: **proposal of wording by the pipeline assistant on MB's instruction of 30 Nov 2026 (09:53 UTC)**. It is in force when
MB merges it. DS has not confirmed it.

MB's words, in full: "Zároven chci abys v novém subchatu který bude fable 5.2 ne opus připravil deslopizaci githubu. Chci aby
tam bylo jen to podstatné a akademicky nutné. zároven chci aby bylo vše jasně stručně popsáno a odkázáno cross na web. Je
klíčové se ale ujsitit, že se nesmaže nic důležitého."

## Context

On 27 Nov 2026 a clean-up was proposed, audited by a second model (A6) and found unsafe as proposed. ADR-020 decision 1
then kept every file in place and added an index of superseded files. On 30 Nov the authors decided that the results are
reported as exploratory and that anyone should be able to extend the documents, connect a model and rerun the test
(ADR-021 D1 and D4). The repository is now the public base of that replication. A reader of the main branch met the
development line of October, working papers in Czech, a handoff note of 21 Nov and several earlier versions of the same
table, and a README that described the state of 3 Nov.

## Decision

1. **Two states, one history.** The main branch holds what a reader needs to check and rerun the study. The full record is
   commit `54a49b2f4681831acac82e00c3da69686288630e`: the main branch of 24 Nov 2026 (`e61a562`) with the pull requests 6,
   7, 28, 29, 30 and 31 merged and no file removed (where two of them changed `HANDOFF.md` or `PROJECT_BRIEF.md`, the
   text of PR 31 was taken; the other versions are parents of the merge). History is not rewritten, so every earlier commit, including the freeze
   `7f99c34`, stays reachable. This changes ADR-020 decision 1 ("nothing is deleted to make the repository clean"): a file
   may leave the main branch when the conditions of point 2 hold. It returns to AGENTS.md rule 5 as written ("superseded
   files leave through git, with the reason in the commit").
2. **A file leaves the main branch only if all of these hold.** (a) No remaining script, test, CI step or website page
   reads it. (b) The freeze record does not list it. (c) It is not a decision record, an audit prompt, brief or report, a
   run record, the exposure ledger or the exposure registry. (d) The tests and every check of the `verify` workflow pass
   without it.
3. **What left: 132 files in five groups.** The development line v11 with its Norway and UK runs; the sealed model screens
   of 2 Nov; the committed synthetic index data; nine working papers; twenty earlier versions of dated data files and
   working lists. The groups and the reason for each are in [`archive/README.md`](../archive/README.md).
4. **What did not leave, although A6 or the first proposal named it.** `data/manifest/ISSUERS_PROPOSED_2026-11-13.csv`
   (read by `scripts/review/record_issuers.py`), `GAP_CHECK_PRESCREEN_2026-11-03.json`, `TIERS_2026-11-17.csv` (in the
   freeze), `MASTER_MANIFEST_2026-11-10.csv`, `CORPUS_DOCUMENTS_2026-11-17.csv`, `ISSUERS_2026-11-13.csv` and
   `MANUAL_DOWNLOADS_2026-11-09.csv` (each named by a script), every unit manifest of 23 Nov, both exposure
   registries, and all verification material of 24 and 26 Nov, because whether verification is dropped is an open author
   decision (ADR-021 D1).
5. **Records are not edited.** Decision records, audit files, the exposure ledger, the freeze record, the contract and the
   other frozen documents are byte-identical to the full record. They name files as they were on their date. Such a path
   resolves in the full record. `DECISIONS/README.md` and `docs/audits/README.md` point there.
6. **New front pages.** `README.md`, `data/README.md`, `docs/README.md`, `scripts/README.md`, `pipeline/README.md`,
   `DECISIONS/README.md` and `archive/README.md` say in a few lines what each part is and link to the matching page of
   cbdcdataset.org. `PROJECT_BRIEF.md` and `HANDOFF.md` are rewritten to the state of 30 Nov. A new test
   (`tests/test_repository_links.py`) fails when a link from the website into the repository, a path named on the Replicate
   page or a link of these front pages no longer resolves, and when a production prompt differs from the freeze record.
7. **Norges Bank texts.** The full texts sent to the model in the development runs (ADR-020 decision 2) left the main
   branch with `data/worked_profiles/`. They remain in the history under the same terms. `LICENSE` says so.
8. **Run statement.** `docs/RUN_STATEMENT.md` is generated from the run records in the tree and no longer lists the three
   development runs of 2 to 10 Nov under contract v1.1. No result of the article rests on them.

## Checked before the change

- A git bundle of every branch and every pull request head (216 commits, 46 refs) was made from a complete clone, restored
  into an empty repository and checked with `git fsck`; the freeze commit and the heads of all open pull requests are in
  it. SHA-256 `f8087962fd04bad778fb6300b13ac95ef896efe4bc9f27972161c6ddde30c856`. The authors keep it outside GitHub.
- For every tracked file, the scripts, tests, CI steps, website pages, decision records and audit files that name it were
  listed. The table is kept by the authors with the bundle.
- The tests and the checks of the `verify` workflow were run before and after. The numbers block of `PROJECT_BRIEF.md` and
  the website data rebuild to the same values.
- Every hash in the freeze record that matched its file before the change matches it after.

## Not decided here

- Renaming the repository to `cbdc-dataset` (ADR-020 decision 6), still proposed.
- A tag on the full record and on the freeze commit. Cloud sessions cannot push tags; an author can add them. The commits
  identify the same states without a tag.
- Whether the results tables of ADR-021 are committed as CSV files. Today they are in the website data only.
- Whether the verification workbooks and their scripts leave as well, once the authors decide ADR-021 D1.

## Amendment, 30 Nov 2026 (MB, 11:22 UTC): the decision records leave as well

MB, in the project chat, 11:22:05 UTC: "jinak je nutné aby decisions byli na githubu? to mi příjde zbytečné." The coordinating
assistant proposed one short page "Method and decision log", linked to the website, that states which rules are in force
and when each was set, and to keep the original records in the history. MB, 11:22:39 UTC: "ano to by šlo". DS has not
confirmed.

1. The 22 records of `DECISIONS/` leave the main branch. Their last state is the commit that adds this amendment; the page
   `DECISIONS.md` and `archive/README.md` name it. No record is edited on the way out.
2. `DECISIONS.md` on the main branch takes their place. It states each rule in force, the date it was set, who set it,
   whether it was set before the production outputs existed, and what changed after the freeze. Its last table lists all
   22 records with a link to each original at that commit.
3. A new method decision is recorded as a dated entry of `DECISIONS.md`, with who decided, when and on what basis. This
   replaces "an ADR" in AGENTS.md rule 4; the three sentences of AGENTS.md that name `DECISIONS/` are changed to name the
   page, and nothing else in AGENTS.md changes. The change of AGENTS.md is in force only with MB's merge.
4. This narrows point 2 (c) and point 5 above: decision records may leave the main branch; audit files, run records, the
   exposure ledger and the exposure registry may not.
5. Audit files and frozen documents that link to a record keep their text. Such a link resolves at the commit of point 1.
