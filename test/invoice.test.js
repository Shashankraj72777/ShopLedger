// test/invoice.test.js
// Ticket: Invoice total and GST breakdown do not match what the customer was billed.
//
// Fixed expectations complement the checkout comparison tests below.
const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// In-memory orders modelled on the GST-audit samples (#1001–#1008).
// Line items carry { price, qty, hsn } exactly as routes/orders.js stores them.
// NOTE: none of them carry a `gstRate` field.
function order(items, coupon) {
  return { items: items, coupon: coupon || '' };
}

// #1001 — 5% + 12% items, no coupon (HSN 0713 = 5%, HSN 0405 = 12%)
const O1001 = order([
  { id: 1, sku: 'DAL-001', name: 'Toor Dal 1kg', hsn: '0713', price: 150, qty: 2 },
  { id: 2, sku: 'GHE-002', name: 'A2 Gir Cow Ghee 500ml', hsn: '0405', price: 600, qty: 1 }
]);

// #1002 — SAVE10, all 5% items (HSN 1006 = 5%, HSN 1512 = 5%), subtotal ₹1,020
const O1002 = order([
  { id: 3, sku: 'RIC-001', name: 'Basmati Rice 5kg', hsn: '1006', price: 340, qty: 2 },
  { id: 4, sku: 'OIL-001', name: 'Sunflower Oil 1L', hsn: '1512', price: 170, qty: 2 }
], 'SAVE10');

// #1004 — SAVE10 on ₹2,240 (HSN 0902 = 18%), so the ₹150 cap applies
const O1004 = order([
  { id: 5, sku: 'TEA-001', name: 'Packaged Tea 1kg', hsn: '0902', price: 560, qty: 4 }
], 'SAVE10');

// #1008 — all 18% items, no coupon (HSN 0901 = 18%)
const O1008 = order([
  { id: 6, sku: 'COF-001', name: 'Coffee Blend 500g', hsn: '0901', price: 450, qty: 2 }
]);

// ---------------------------------------------------------------------------
// Phase 1 — CHARACTERIZATION
// ---------------------------------------------------------------------------

test('CURRENT BEHAVIOUR: #1002 invoice applies SAVE10 before 5% GST', function () {
  const inv = invoice.computeInvoiceFigures(O1002);
  const billed = pricing.computeTotals(O1002.items, O1002.coupon);

  assert.deepEqual(inv.rows.map(function (r) { return r.gstPercent; }), [5, 5]);
  assert.equal(inv.discount, 102);
  assert.equal(billed.discount, 102);
  assert.equal(inv.tax, 45.9);
  assert.equal(inv.total, 963.9);

  assert.equal(billed.tax, 45.9);
  assert.equal(billed.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1001 invoice uses separate 5% and 12% slabs', function () {
  const inv = invoice.computeInvoiceFigures(O1001);
  const billed = pricing.computeTotals(O1001.items, O1001.coupon);

  assert.deepEqual(inv.rows.map(function (r) { return r.gstPercent; }), [5, 12]);
  assert.equal(inv.tax, 87);
  assert.equal(inv.total, 987);

  // checkout used the real per-line slabs
  assert.equal(billed.tax, 87);
  assert.equal(billed.total, 987);
});

test('CURRENT BEHAVIOUR: #1004 invoice caps SAVE10 at ₹150 before GST', function () {
  const inv = invoice.computeInvoiceFigures(O1004);
  const billed = pricing.computeTotals(O1004.items, O1004.coupon);

  assert.equal(inv.subtotal, 2240);
  assert.equal(inv.discount, 150);
  assert.equal(inv.tax, 376.2);
  assert.equal(inv.total, 2466.2);

  // checkout capped the discount at ₹150 before tax
  assert.equal(billed.discount, 150);
  assert.equal(billed.total, 2466.2);
});

test('CURRENT BEHAVIOUR: #1008 invoice already matches checkout (all lines 18%, no coupon)', function () {
  const inv = invoice.computeInvoiceFigures(O1008);
  const billed = pricing.computeTotals(O1008.items, O1008.coupon);

  assert.deepEqual(inv.rows.map(function (r) { return r.gstPercent; }), [18]);
  assert.equal(inv.tax, 162);
  assert.equal(inv.total, 1062);
  assert.equal(inv.tax, billed.tax);
  assert.equal(inv.total, billed.total);
});

// Phase 2 — regression tests compare each invoice with checkout.
function assertInvoiceMatchesCheckout(name, ord) {
  test(name, function () {
    const inv = invoice.computeInvoiceFigures(ord);
    const billed = pricing.computeTotals(ord.items, ord.coupon);

    assert.equal(inv.subtotal, billed.subtotal, 'subtotal');
    assert.equal(inv.discount, billed.discount, 'discount');
    assert.equal(inv.tax, billed.tax, 'GST');
    assert.equal(inv.total, billed.total, 'total');
    assert.deepEqual(
      inv.rows.map(function (r) { return r.gstPercent; }),
      billed.lines.map(function (l) { return l.gstPercent; }),
      'per-line GST slab'
    );
    assert.deepEqual(
      inv.rows.map(function (r) { return r.lineTax; }),
      billed.lines.map(function (l) { return l.tax; }),
      'per-line GST amount'
    );
  });
}

assertInvoiceMatchesCheckout('#1002 invoice equals what checkout billed (5% slab + SAVE10)', O1002);
assertInvoiceMatchesCheckout('#1001 invoice equals what checkout billed (5% + 12% slabs)', O1001);
assertInvoiceMatchesCheckout('#1004 invoice equals what checkout billed (₹150 cap applied before tax)', O1004);
assertInvoiceMatchesCheckout('#1008 invoice equals what checkout billed (all 18%)', O1008);
