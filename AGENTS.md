# ShopLedger demo contributor guide

Use Node.js 22.13 or later. Run `node --test`, `node scripts/build.mjs` and
`node --check dist/worker.mjs` before submitting. Start locally with
`node server.mjs`. Use the exact loopback address printed by the server.

## Boundaries

- Use invented records only. Never copy a shop database, credentials, exports,
  local paths, private identities, or environment files into this repository.
- Keep session reads and writes isolated. Reset and export must affect the
  active demo only. Use localApp() from scripts/local.mjs in integration tests.
- This edition uses a Worker adapter. The build assembles CommonJS modules from
  lib/ and routes/ inside each shop context. Register new modules explicitly in
  scripts/bundle.mjs. Edit the source, never the generated dist/ files.
- Keep test fixtures independent of deployment services. Use node:test and
  node:assert/strict. Never run automated mutations against real business data.

## Domain checks

- Use pricing.computeTotals for checkout and printing. Preserve the mapping
  from gross, gstPercent and tax to line, gstPercent and lineTax.
- Resolve rates through tax.getRateForItem and use coupons.js for eligibility,
  minimum spend and discount caps. Apply discounts before per-line GST.
- Preserve stock and Khata reversals on cancellation and numeric settlement
  amounts. Check that a second browser still sees its own sample store.
- Keep README.md and EVIDENCE.md aligned with verified behavior.
