---
title: "Accept payments with payment links"
description: "A payment link asks a payer for one amount. BITXpay hosts its payment page, so you do not build a checkout yourself."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Accept payments with payment links

A payment link asks a payer for one amount. BITXpay hosts its payment page, so you do not build a checkout yourself. The payer pays with a crypto asset they choose on the page, also when you price the link in a currency such as `usd`.

## Create a link for each order

A payment link is paid once, so create a new one for each order. [Create a payment link](/v2/reference/payment-links#create-a-payment-link) lists every parameter. These matter most:

| Parameter | Use it for |
|---|---|
| `amount`, `currency` | What the payer owes. `GET /currencies` lists the currencies. |
| `name`, `description` | What the payer sees on the payment page. |
| `reference` | Your order number. Use it to find the order when the payment arrives. |
| `customer` | The [customer](/v2/reference/customers) who pays. Optional. It lets you list all payment links of one customer. |
| `expires_at` | When the link stops taking payments. The default is 24 hours after it starts. |
| `metadata` | Any other data you want to get back with the link. |

Send the link's `url` to the payer by a redirect, an email or a message. BITXpay sends no email for payment links created with the API.

## Follow the status of a link

Two fields describe a link. `status` says whether it still takes payments, and `payment_status` says how much of the amount has arrived:

| `status` | `payment_status` | Meaning | Event you receive |
|---|---|---|---|
| `open` | `unpaid` | The link waits for the payer. | `payment_link.created` |
| `open` | `partially_paid` | Part of the amount has arrived. | `payment_link.partially_paid` |
| `complete` | `paid` | The amount has arrived. | `payment_link.completed` |
| `complete` | `overpaid` | More than the amount has arrived. | `payment_link.completed` |
| `expired` | `unpaid` | The link ended before a payment arrived. | `payment_link.expired` |
| `expired` | `partially_paid` | The link ended after only a part of the amount had arrived. | `payment_link.expired` |

## Fulfill an order

When you receive `payment_link.completed`:

1. [Verify the signature](/v2/webhooks#verify-the-signature) of the event.
2. Find your order by the link's `reference` or `id`.
3. Check that the link's `status` is `complete`, and that its `amount` and `currency` are the ones of your order.
4. Fulfill the order once. The same event can arrive twice, so skip an order you have already fulfilled.

## Partial payments and overpayments

**The payer sent too little.** The link stays `open` with `payment_status` `partially_paid`, and the payer can send the rest until `expires_at`. You receive `payment_link.partially_paid` once, when the first part arrives. If the rest does not arrive in time, the link becomes `expired`. [List the payments](/v2/reference/payments#list-payments-of-a-payment-link) of the link to see what arrived.

**The payer sent too much.** The link is `complete`, so fulfill the order as usual. The `overpayment` field shows whether the excess was returned to the payer. Refunds are not part of API v2.

## Change or close a link

| You want to | Request | Possible |
|---|---|---|
| Change the name, the description, the metadata or the URLs | `POST /payment_links/{id}` | At any time |
| Change the amount, the currency or the expiry time | `POST /payment_links/{id}` | While the link is `open` and `unpaid` |
| Stop payments for a while | `POST /payment_links/{id}` with `"active": false` | At any time. Undo it with `"active": true`. |
| End the link for good | `POST /payment_links/{id}/expire` | While the link is `open` and `unpaid` |
