---
title: "Payments"
description: "A payment is one transfer that a payer made to a payment link. A link can receive more than one, for example when the payer sends the amount in two parts."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Payments

A payment is one transfer that a payer made to a payment link. A link can receive more than one, for example when the payer sends the amount in two parts.

## The payment object

```json
{
  "id": "py_2Gm8VbQ4tNx6RkLw9PzC1f",
  "object": "payment",
  "livemode": true,
  "created": 1797166790,
  "payment_link": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "status": "succeeded",
  "amount": "49.000000",
  "asset": "usdc",
  "transaction": {
    "network": "base",
    "hash": "0x8f3c9d2a71e45b06c3d8f19a2e7b54c0d61f83a9b2c4e57d08f6a1b3c9e2d4f7",
    "block_number": 24811902,
    "from": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd",
    "to": "0x1f9e3b7c5a2d8e4f6b0c9a1d3e5f7b2c4d6e7a40"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the payment. |
| `object` | string | Always `payment`. |
| `livemode` | boolean | `true` for a live object, `false` for a test object. |
| `created` | timestamp | When BITXpay detected the payment. |
| `payment_link` | string | The id of the payment link. |
| `status` | string | `pending` until the transaction is part of a block, then `succeeded`. |
| `amount` | decimal string | The amount that arrived, in `asset`. |
| `asset` | string | The code of the asset the payer sent, such as `usdc`. |
| `transaction` | object or null | The on-chain transaction. `null` for a simulated payment. |
| `transaction.network` | string | The id of the [network](/v2/reference/networks). |
| `transaction.hash` | string | The hash of the transaction. |
| `transaction.block_number` | integer or null | The number of the block with the transaction. `null` while the payment is `pending`. |
| `transaction.from` | string or null | The address the payment came from, if it is known. |
| `transaction.to` | string or null | The deposit address the payment went to. |

## List payments of a payment link

```http
GET /api/v2/payment_links/{id}/payments
```

Returns the payments that one payment link received, newest first.

- **Scope:** `payment_link:read`
- **Path parameter:** `id`, the id of the payment link

This list accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const payments = await bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments');
```

```python [Python]
payments = bitxpay("GET", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments")
```

```php [PHP]
$payments = bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [payments](#the-payment-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |
