# Prompts

Every system prompt sent to a model is a plain file in [`prompts/`](prompts/). The three production prompts were fixed
before the first production call. Their SHA-256 is in the freeze record
([`docs/FREEZE_2026-11-23.md`](../docs/FREEZE_2026-11-23.md)), and `tests/test_repository_links.py` fails if a file no
longer matches it.

| Prompt | Stage | SHA-256 |
|---|---|---|
| [`talk_L1_relevance.system.md`](prompts/talk_L1_relevance.system.md) | Is a sentence about users' privacy? | `009fe469b711e27e63bdbd3c53bc608ce64ab6195ad5590e7f860b700f14bff6` |
| [`talk_L2_facets.system.md`](prompts/talk_L2_facets.system.md) | Voice, aspect, mechanism and decision of each relevant sentence | `534960e84a0d6bb898e30a9b86a2f1e4d68c71d1bfede317c90bb5c8603ecfe5` |
| [`extraction_v12.2.system.md`](prompts/extraction_v12.2.system.md) | Design cells with a verbatim quotation and a page for every claim | `7a97c8dd9059d7a8039c27fb06be2cae4697d04d2f4688671f0a1b4df5879263` |
| [`translation.system.md`](prompts/translation.system.md) | Machine translation into English (runs of 10 to 13 Nov 2026) | `5c054f82c7d9991d2b505de0ee2a54adc40aee03657537073013ba062b670716` |

The same prompt goes unchanged to every model. [`PRICES.json`](PRICES.json) holds the list prices the runner uses for its
cost estimate. How to send the requests: [`docs/RUNNER.md`](../docs/RUNNER.md) and
[Replicate](https://cbdcdataset.org/replicate.html).

The prompts of the earlier development line (two-stage extraction, endorsement census, posture survey) are in the full
record ([`archive/README.md`](../archive/README.md)).
