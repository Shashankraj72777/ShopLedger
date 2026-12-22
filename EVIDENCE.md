# Codex evidence pack · ShopLedger

[Live demo](https://shopledger-kirana-demo.companionablecarol64.chatgpt.site/) · [Setup and walkthrough](README.md) · [Commit history](https://github.com/Shashankraj72777/ShopLedger/commits/main/)

## Scope and model

Codex (GPT-6) assisted with code reading, test design, debugging, adapting the existing ShopLedger application for a public sandbox, browser testing and publication. No additional model or subagent was used for these steps. This repository starts at the sanitized demo edition. Earlier invoice investigation happened before this repository existed.

## Lifecycle

| Stage | Work and evidence |
| --- | --- |
| Trace | Followed [checkout](routes/orders.js) and [invoice rendering](lib/invoice.js). The earlier invoice path defaulted to 18% on ordinary lines and calculated percentage discounts on tax-inclusive amounts. |
| Characterize | Four synthetic examples covered mixed 5% and 12% slabs, SAVE10 at 5%, the ₹150 cap and an unchanged 18% basket. The first four checks recorded the earlier results. |
| Reproduce | In the earlier workshop run, adding four checkout comparisons produced five passes and three failures. The first differing values were ₹162 vs ₹87 GST, ₹120.36 vs ₹102 discount and ₹264.32 vs ₹150 discount. These are historical observations, not a failing commit in this repository. |
| Fix | Reused [computeTotals](lib/pricing.js) in computeInvoiceFigures. Updated the three obsolete expected results and kept the unaffected 18% case. [Eight invoice checks](test/invoice.test.js) cover numeric expectations and checkout parity including per-line rates and tax. |
| Adapt | Commit 51b4735 introduced the public edition. [Synthetic fixtures](seed.js) populate the shop. Browser sessions have isolated records. Demo export replaces privileged database export. |
| Verify | Commit 9369606 added [an integration test](test/demo.test.mjs) and [CI](.github/workflows/test.yml). Nine checks passed locally. The simulated order exercises sale, stock deduction, invoice, settlement, cancellation, browser isolation, export and reset. |
| Deploy | Codex published a server-backed demo through Sites. In signed-out Chrome the seed showed four orders. Seven units of rice with SAVE10 produced ₹2,194.50 on both checkout and invoice and all five active orders reconciled. [Screenshot of the initial store](docs/demo.png). |

## Reproduce the checks

Run `node --test` for the nine current tests. Follow the README walkthrough for the hosted UI. The ₹2,240 invoice unit fixture uses an 18% sample product, while the live rice example uses 5%. Both enforce the same ₹150 cap. CI checks the local implementation and bundle syntax. Browser checks were separate.
