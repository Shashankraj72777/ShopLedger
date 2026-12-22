# ShopLedger

[Open the live ShopLedger demo](https://shopledger-kirana-demo.companionablecarol64.chatgpt.site/) · [Codex evidence](EVIDENCE.md) · [Tests](test/) · [Agent instructions](AGENTS.md)

ShopLedger is a practice point of sale for a kirana shop. Ring up a sale, apply a coupon, charge it to a Khata credit account, and compare the printed GST invoice with the order register.

![ShopLedger showing the synthetic store and its stock and billing panels](docs/demo.png)

## Try a sale in two minutes

1. Open **New Order (POS)**. Set **Everyday rice** to 7 units at ₹320 each.
2. Apply **SAVE10**. The ₹2,240 subtotal qualifies for a ₹150 capped discount. GST at 5% on ₹2,090 is ₹104.50. The bill should be **₹2,194.50**.
3. Place the order. Open the GST invoice and compare it with **Order History**. In **Inventory & GST Audit**, all five active orders should match if you started with the sample store.
4. To explore credit, select a sample account and Khata as the payment mode on another sale. Record a payment in **Customer Khata (Credit)** or cancel a sale from the register to check the stock reversal.

Use only fictional details. [The seed](seed.js) creates 12 products, three sample accounts, four orders and one settlement. No payment is processed. Each browser gets a separate demo via a session cookie. Hosted changes expire after 24 hours without a write. **Export demo JSON** downloads your demo records. **Reset demo** discards changes for that browser. The rates and invoices are illustrative only.

## Run locally

Use Node.js 22.13 or later with the built-in SQLite module. No dependency installation, account, environment file or external database is required.

```sh
git clone https://github.com/Shashankraj72777/ShopLedger.git
cd ShopLedger
node --test
node server.mjs
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Use the printed address if you set PORT. Stop with Ctrl+C. Restarting clears the local in-memory database. Node 22 may show an experimental SQLite warning.

## How it works

- The browser in [public](public/) calls the order, customer, product and reporting handlers in [routes](routes/).
- [Pricing](lib/pricing.js) allocates discounts proportionally and calculates GST by HSN. [Invoices](lib/invoice.js) use those same calculations. Reprints use current demo rules.
- [The Worker adapter](worker.template.mjs) provides the route interface and isolates each browser's data. The hosted version uses D1. [The local adapter](scripts/local.mjs) runs the same handlers against SQLite in memory.
- Run `node scripts/build.mjs` to assemble the Worker in `dist/worker.mjs`. Hosting requires a DB binding and the [schema](drizzle/0000_shops.sql). The live demo was deployed separately. Pushing to this repository runs [checks](.github/workflows/test.yml) without redeploying it.

This is a public demo edition adapted from an existing ShopLedger application. It has no staff login or production accounting controls. Keep real business records out of it.
