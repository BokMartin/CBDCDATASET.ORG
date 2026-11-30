# ADR-021: exploratory results on the two-of-three rule (30 Nov 2026)

Status: **decided by MB and DS**, as reported by MB in the project thread on 30 Nov 2026 (08:23 UTC: "S Dominikem jsem to
promysleli a shodli jsme se, že tlačit průchod nemá smysl a nebylo by to ani akademicky správné"). The rule on newer documents
(D3) was confirmed by MB at 08:25 UTC. **DS has not confirmed this record in writing himself.** This record is a proposal of
wording by the pipeline assistant until MB merges it.

MB's words (08:23 UTC), in full: "Zkrátka výsledky budeme prezentovat jako explorační - jako jasnou metodu s jasným postupem, na
open data setu dokumentů s výsledky na těchto modelech. - Web uzpůsobíme tomu aby kdokoliv mohl dokumenty na webu rozšířit, a
napojit si svůj model (y) a celý test zreplikovat. - článek zkrátka uděláme na základě exploratory výsledků - kde se shodli
alespon 2/3 modelů. Jinak pro potřeby Indexu a obecně metodologii, prioritu by vždy měl mít výsledek z novějšího dokumentu, je
tomu tak? pokud is dokument z 2018 protiřečí s tím z 2022 tak uvést pro potřeby indexu ten z 2022." And at 08:25 UTC, on the
assistant's caveat that a newer document wins only at the same weight of the claim: "ano to dává smysl".

## Why

The verification pass of ADR-017 and ADR-018 Part B (100 keys to read, 13 to search, two passes) has not started. The authors
judge that pushing it through would not make the results confirmatory: the combination rule was never fixed before the outputs
were seen (audit A5, finding on C1 and C2), and a verification by the two authors who also designed the instrument is not an
independent reference. They choose to state the results for what they are: the output of a fixed, published procedure on an
open corpus, run on three named models, with the agreement of the models as the only filter.

## Decision

**D1. Exploratory results.** Every result of the article and of the website is reported as exploratory: a fixed method and
procedure, an open dataset of documents, results on the three models of the production run (`claude-opus-5-5`, `gpt-6.2-sol`,
`deepseek-v4-pro`; docs/RUN_STATEMENT.md). No result is called validated or confirmed. Verification by the authors is not a
precondition of the article. Whether the verification workbooks of 26 Nov are dropped entirely or kept for a later revision is
**open** (asked on 30 Nov, not answered).

**D2. Combination of the three models: two of three.** Per project and cell, the combined cell takes the value that at least
two of the three models give (after each model's own reduction, D3); otherwise it is undetermined. The value `n.a.` of F4 (an
adopted exclusion of offline, reduce_v122 step 5) votes as a value of its own. A combined cell is a commitment (rule C,
`derive_index.committed()`) only if at least two models give the protective value and their cells pass `committed()`. Talk keeps
the rule it already had (relevance by two of three, then voice by two of three; `scripts/audit/recompute_results.py` step 5),
now as a decided rule. Implemented in `scripts/exploratory_two_of_three.py` (tests `tests/test_two_of_three.py`).

This replaces, for the article and the website:
- ADR-012 D2 (in the core the authors decide every cell, the models are a comparison; outside the core a value only on
  unanimity with a source check), and ADR-017 (core cells by source verification of model citations);
- the "strict" and "provisional" readings of the results package of 24 Nov, which were never decided;
- ADR-018 C1 (source of the headline: now the two-of-three cells, not verified cells) and C2 (talk combination: two of three,
  now decided). The other rows of ADR-018 Part C stay open.

**D3. Which claim of one model sets a cell.** Unchanged and confirmed: the claims of the highest status class win (endorsed or
operational, then considered or tested, then unclear), and only among them the claim from the newest document (ADR-012 D4,
contract v12 §7.2, reduce_v122 step 4). A newer document therefore replaces an older one only at the same weight of the claim:
an older decision is not overridden by a newer consideration. Rejected or superseded claims never set a value. Two claims of the
same class and date with different values are a conflict, and that model gives no value. The date of a claim is the later of the
document year and the event date it states (ADR-018 C15, still an open author choice).

**D4. Replication.** The website is to let anyone extend the document set, connect their own model or models, and rerun the whole
procedure. This is a work item, not done in this record.

**D5. Reported beside the headline** (sensitivity, never deciding): unanimity of the three models; two of three with a documented
and located quote in every agreeing model; two of three without machine-translated documents (route D, the variant of ADR-012);
the frozen ADR-012 D2 rule. The per-model results stay in the data.

**What does not change.** The index (mean of the seven cells F1, F2, F4, F7, F8, F9, F10 as an interval; F3 a category beside
it; the four-cell variant F1, F2, F4, F7 beside it; ADR-012 D4), the hypothesis and its bounds (Registration A §3: holds if
L ≥ 9 of 16, fails if U ≤ 8, inconclusive otherwise), the core of 16 projects and T3 apart, the frame and the full scope.

## Disclosure that the article must carry

The two-of-three rule was chosen on 30 Nov 2026, after the authors had seen the preliminary results of 24 Nov under the strict
and provisional readings and their audit by a second model (A5, 26 Nov). It is therefore not a
pre-registered rule, and the results resting on it are exploratory in the strict sense. The registration (OSF) states this.

## Result (aggregates; per-project values stay outside the repository)

`python3 scripts/exploratory_two_of_three.py` on the production archive `PROD_RUNS_FINAL_2026-11-24c.zip` (SHA-256 `c23bb74d…`)
and units v13e, with the reducer as repaired after audit A5; the requests rebuild byte-identical to the freeze and the cells of
each model are identical to those of 26 Nov (`audit-2026-11-26/cells-2026-11-26/`).

| reading | core keys with a value (of 128) | core protective commitments in F1, F2, F4, F7 | hypothesis, core (16) |
|---|---|---|---|
| **two of three (headline)** | **69** | **0** | **L = 6, U = 14: inconclusive** |
| two of three, documented and located | 21 | 0 | L = 0, U = 14: inconclusive |
| three of three | 38 | 0 | L = 0, U = 14: inconclusive |
| two of three, without machine translation | 63 | 0 | L = 5, U = 14: inconclusive |

T3 (26 projects measured): 49 of 208 keys with a value under two of three. In the whole core one combined cell passes rule C,
and it is not one of the four cells of the hypothesis. Two core projects fail the talk condition in every reading. The lower
reading counts every undetermined cell as a commitment (Registration A §3), so the gap between L and U is the undetermined cells,
not commitments that were found.

## Consequences

- The paper draft is rewritten as exploratory, with the numbers of this record; the sentence above goes into its method section.
- Exposure: the article shows the authors the combined values of the 14 core projects that were held back for verification. If
  verification is resumed later, its pass 1 is no longer blind to the model values. Logged in EXPOSURE_LEDGER.md.
- The website results page (PR 7) is to move to the two-of-three cells and drop the withholding of the 14 projects; ADR-008
  (website shows no results) needs an author decision first (ADR-018 C12).
