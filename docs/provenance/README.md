# Provenance: where every result comes from

This folder lets a reader find, for the results of 24 Nov 2026, their repair of 26 Nov and the exploratory results of
30 Nov (two of three models, [`DECISIONS.md`](../../DECISIONS.md)), the exact code, inputs and runs, and where the material
that is not in this public repository is kept. Policy: [ADR-020](../../DECISIONS.md).
The dated files of the repository are listed in [`archive/INDEX.md`](../../archive/INDEX.md). What left the main branch on
30 Nov 2026 and the commit that holds it are in [`archive/README.md`](../../archive/README.md) ([ADR-022](../../DECISIONS.md)).

## 1. Anchors (full commit SHAs)

| Anchor | Commit | What it fixes |
|---|---|---|
| v12 start | `8cdf5add98568467baf1c3615d3578863222b903` (3 Nov 2026) | first commit of the v12 line; the v11 line before it is in `archive/v11/` of the full record. The tag `v11-dev-final` is not on GitHub (see section 4) |
| Freeze | `7f99c3420dc8cbb07eb99eee71d6c265152de477` (merge of PR 25, 23 Nov 2026 20:43:23 UTC) | every frozen input and prompt of production ([`docs/FREEZE_2026-11-23.md`](../FREEZE_2026-11-23.md)); the first production record starts at 20:44:57 UTC |
| Extraction code EX2 | `1ff1369c192aec3c8e6fda6c9e9f6f9b82279d60` (23 Nov 2026 21:20 UTC) | freeze amendment 1: pages in another script left out; code of the extraction runs PROD_EX2 |
| L2 run records | `d7573a4df4a5b2cd07251a0dfaabbb96f4832dd7` (merge of PR 26, 24 Nov 2026) | code of the facet runs PROD_L2 |
| Original results | `e61a5629ebf0d9e82cf34ba9e93f09140d73716b` (merge of PR 27, 24 Nov 2026) | reducer and derivation that produced the preliminary results package of 24 Nov |
| Repaired reducer | `e69b4b4778644e4096506b9920817ac3eb5fd9d4` (head of PR 29, 27 Nov 2026) | reducer after audit A5 ([`docs/REDUCER_REPAIR_2026-11-26.md`](../REDUCER_REPAIR_2026-11-26.md) in PR 29); the website data of 27 Nov name this commit |
| Full record | `54a49b2f4681831acac82e00c3da69686288630e` (30 Nov 2026) | `e61a562` with the pull requests 6, 7, 28, 29, 30 and 31 merged, before 153 files left the main branch: 132 dated or development files and the 21 decision records then in `DECISIONS/` (ADR-022 existed only in PR 32) |
| Decision records | `1f1179405a2767df57f80df74753cf61549afe9c` (30 Nov 2026) | last commit with the 22 records ADR-001 to ADR-022 in `DECISIONS/`; on the main branch [`DECISIONS.md`](../../DECISIONS.md) takes their place |

The original and the repaired results are two versions and are never mixed in one table without saying so.
History, 26 and 27 Nov: in the core of 16 projects the repair moved the interval of the hypothesis under the rule of
24 Nov ("one model, none contradicting") from [10, 14] to [13, 14]; all three models and the frozen rule ADR-012 D2 gave
[0, 14] in both versions (audit A6, replay with the stored responses). On 30 Nov 2026 MB and DS chose two of three models
as the reading of the exploratory results, after they had seen these numbers: L = 6, U = 14, inconclusive
([`DECISIONS.md`](../../DECISIONS.md), ADR-021). The rule of 24 Nov is no longer published (audit A7b, 30 Nov).

## 2. Production runs

[`PRODUCTION_RUNS_2026-11-24.csv`](PRODUCTION_RUNS_2026-11-24.csv): the twelve production run folders of 23 and 24 Nov 2026,
nine used for the results and three stopped streams of stage EX that preceded the freeze amendment. Metadata only: model
requested and returned, prompt and its SHA-256, code commit, times, calls, tokens, input hashes, and the SHA-256 of each run
record. The responses are in the archive `PROD_RUNS_FINAL_2026-11-24c.zip`, SHA-256
`c23bb74da5c152ebf3872c9655973f34f2f2f194335240a55ac090ec4a5ef0e1`. Until 30 Nov 2026 they also carried the answers on the
14 projects then under verification (ADR-016 point 4; the verification was not run, ADR-021). Since 6 Dec 2026 the archive
is public, unchanged, as an asset of the release [v1.0.0](https://github.com/BokMartin/cbdc-dataset-v11/releases/tag/v1.0.0),
with the checked answers that rebuild the results without source text: [`RELEASE_RAW_OUTPUTS.md`](RELEASE_RAW_OUTPUTS.md). Development, pilot and translation runs, whose records are
in this repository, are in [`docs/RUN_STATEMENT.md`](../RUN_STATEMENT.md).

## 3. Material outside the repository

[`OUTSIDE_GIT_2026-11-27.csv`](OUTSIDE_GIT_2026-11-27.csv): every file kept in the authors' private project folder (161
files on 27 Nov 2026), with its size, SHA-256 and what it is. Uploads by the authors are not listed. It holds what may not be
public (source texts and units, model responses, author workbooks, private document links) and what is not yet published
(the audit A5 and A6 reports, which were to be committed when the verification was locked, and the paper draft). Files
whose bytes are also in the repository are listed too, so that a copy can be matched to its original. Whether the A5 and
A6 reports are now committed, and a public deposit of the cleared parts, are open decisions of the authors.

## 4. Tags

The cloud sessions cannot push tags. The tags cited in older files, `v11-dev-final` and `freeze-2026-11-23`, are therefore
not on GitHub. The commits above identify the same states; a tag added later is a locator with its own date, not evidence
of when the freeze happened (the merge time is). MB, 30 Nov 2026 (audit A7b): no tag is added; the website, the
Replicate page and new files cite the freeze commit `7f99c34` and the amendment commit `1ff1369`.

## 5. Audit A6 (repository), 27 Nov 2026

Registered by SHA-256; held in the project folder `audit-2026-11-27-repo/` and committed unchanged when verification is
locked, like A5 (the report discusses the exposure of the projects under verification).

| File | SHA-256 |
|---|---|
| prompt `00_PROMPT_A6_2026-11-27.md` | `195f3ee1dd091cf47873ff7bc8d8e358b35d2e33d41128e5f22446a32798ff97` |
| brief `01_AUDIT_BRIEF_A6_2026-11-27.md` | `9a79c41b4dfa2551e2d7425271fc7cae189390f74d6bc9113831b855800ecf7f` |
| pack `CBDC_REPO_AUDIT_PACK_2026-11-27.zip` | `40f5d370572b9871cdd60ef1beb93082115a5d94bcf8120cca498ba1907d5087` |
| report `INDEPENDENT_AUDIT_A6_2026-11-27.md` | `424ac4c7caaf3c9f88fb653c90caa91d5ad2212f7e30485575beec60a0832725` |

Verdict: the clean-up as proposed (merge PRs 29, 7, 6, remove 25 dated files, delete branches, rename) **BLOCKER**; a
staged clean-up with changes may proceed. Dispositions: ADR-020.

## 6. Audit A7b (website and repository), 30 Nov 2026

Of main `2351d23` and the site deployed from it. Held in the project folder `audit-2026-11-30-web-repo/` with the
proposed dispositions; MB chose part A and items B2 and B3 on 30 Nov 2026 (this pull request).

| File | SHA-256 |
|---|---|
| prompt `00_PROMPT_A7b_2026-11-30.md` | `11da150958446b9a40bbfe23862698a8dee0d703e4f750a894540510992dd7fe` |
| brief `01_AUDIT_BRIEF_A7b_2026-11-30.md` | `fe8b3d959ac794f6032ce9763605e61bd29ae5b87413920e09b11b02b1fd35bf` |
| pack `CBDC_WEB_REPO_AUDIT_PACK_2026-11-30b.zip` | `369fe0a5b32578051ebb2e96774a331ebb2f9be03924c734c6589242392de8b8` |
| report `INDEPENDENT_AUDIT_A7b_2026-11-30.json` | `5efa08de271c0d6811e262fb2c2a978841d354181ab15d55c6cb635bf11ccfc7` |

Verdict: the headline numbers reproduce; fix before showing to a referee (replication instructions BLOCKER).

Later the same day MB confirmed that the Norges Bank texts stay in the history (item B1) and asked for the remaining items
to be fixed. The talk table and the PET observations that the site reads are now written by
`scripts/exploratory_two_of_three.py` from the production archive: `TALK_two_of_three.csv` (`2d5dc9b2cb2a6214d12f5b9fac91790fd17e7cecf514be7ccba517d06f6c2651`) and
`PET_OBSERVATIONS_two_of_three.csv` (`d084f16fb6ba03ef445ec17ab76af9a88811ee9f9fae39188c3ec299046798e8`). Its other outputs are byte-identical to those of 30 Nov; in
`SUMMARY_two_of_three.txt` only the order of PET codes with equal counts was fixed. The talk counts and the mechanism and
decision shares equal the table of 24 Nov for all 42 projects. The directional gap is computed under 2 of 3 and 3 of 3
instead of the reading of 24 Nov, so its values on the site change. PET pages are taken per observation, which changes the
page shown for 206 of 867 observations. `scripts/site/export_own_talk.py` reproduces `OWN_TALK_UNITS_2026-11-27.csv`
(`7c3e19ed1b71ca3eb8cd7148f4b3836964c9e9ea89886082d63f8568992bd6aa`) byte for byte, and `scripts/talk/l1_union.py`
gives the 4,769 units of `PROD_L2`.
