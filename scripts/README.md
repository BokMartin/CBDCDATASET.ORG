# Scripts

The pipeline in the order it runs. The commands with their arguments are on the website,
[Replicate](https://cbdcdataset.org/replicate.html), and in [`docs/RUNNER.md`](../docs/RUNNER.md). No script needs an API key
except those that call a model, and those send nothing without a spending cap.

| Step | Scripts | Output |
|---|---|---|
| 1. Frame and sources | `frame/project_frame.py`, `frame/registry.py`, `frame/source_manifest.py`, `frame/consolidate_gap_check.py`, `frame/prescreen_gap_check.py` | `data/frame/`, `data/manifest/GAP_CHECK_*` |
| 2. Author decisions on documents | `review/` (workbooks for the authors and readers of what they returned), `review/check_issuers.py`, `review/link_companions.py` | `data/manifest/AUTHOR_DECISIONS_*`, `TIERS_*`, `ISSUERS_*`, `COMPANION_LINKS_*` |
| 3. Text per page | `frame/pdf_to_pages.py`, `frame/ocr_pdf.py`, `frame/detect_master_language.py` | text outside the repository; `data/manifest/MASTER_LANGUAGE_*`, `OCR_*` |
| 4. Machine translation | `translation/` | `data/translation/` |
| 5. Sentence units and candidates | `units/unitise.py`, `units/join_page_breaks.py`, `units/add_ocr_units.py`, `units/add_image_text.py`, `units/select_candidates.py` | `data/units/UNITS_MANIFEST_*`, `CANDIDATES_*` |
| 6. Blind coding by the authors | `units/draw_agreement_sample.py`, `units/draw_facet_sample.py`, `units/score_agreement.py`, `units/exposure_registry.py` | `data/units/AGREEMENT_*`, `DEV_*`, `FACET80_*`, `EXPOSURE_REGISTRY_*` |
| 7. Requests and model runs | `pipeline/build_jobs.py`, `units/build_requests.py`, `pipeline/runner.py`, `pipeline/replicate.py`, `talk/parse_output.py`, `talk/l1_union.py`, `extraction/v122.py`, `extraction/cbdc_span.py` | run records (`data/*/runs/`, [`docs/RUN_RECORD_SPEC.md`](../docs/RUN_RECORD_SPEC.md)) |
| 8. From answers to cells | `extraction/reduce_v122.py`, `derive.py` | cells of each model |
| 9. Two of three, index, hypothesis | `exploratory_two_of_three.py`, `derive_index.py`, `talk_commitment.py`, `index_reliability.py`, `index_validity.py`, `index_report.py` | the tables of [ADR-021](../DECISIONS.md) |
| 10. Website | `site/build_site_data.py`, `site/build_results_site.py`, `site/build_cell_history.py`, `site/export_own_talk.py`, `site/compare_cells.py`, `site/model_agreement.py` (agreement of the three models, figures for the paper) | `site/assets/*.json`, `site/data/`, PNG figures |
| Records and checks | `pipeline/run_statement.py`, `pipeline/update_brief.py`, `provenance/build_archive_index.py`, `audit/` | `docs/RUN_STATEMENT.md`, numbers in `PROJECT_BRIEF.md`, `archive/INDEX.md`, audit packs |

`review/build_blind_cell_workbook.py`, `review/lock_blind_cell_workbook.py` and `review/build_verification_workbook*.py`
built the verification workbooks of 24 and 26 Nov 2026
([ADR-017](../DECISIONS.md)). The exploratory results do not use them.
`extraction/extract_api.py` belongs to the earlier development line; `frame/prescreen_gap_check.py` still uses its API
client. `index_mock.py` generates invented projects for the tests.

Tests: `python -m pytest -q tests`. The workflow [`verify`](../.github/workflows/verify.yml) runs them on every push with
the consistency checks of the generated files.
