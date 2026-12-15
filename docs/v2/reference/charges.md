---
title: "Charges"
description: "A charge is one attempt to collect the payment of a subscription from the wallet of the customer. If a charge fails, BITXpay tries again later with a new charge."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Charges

A charge is one attempt to collect the payment of a subscription from the wallet of the customer. If a charge fails, BITXpay tries again later with a new charge.

Charges work with live keys only. A test key gets `testmode_unsupported`.

## The charge object

This charge succeeded:

```json
{
  "id": "ch_3Vq7NzT1xLk9WmRp5BdH2j",
  "object": "charge",
  "livemode": true,
  "created": 1798373760,
  "subscription": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "status": "succeeded",
  "amount": "29.00",
  "currency": "usd",
  "period": {
    "start": 1798373700,
    "end": 1800965700
  },
  "collected": {
    "amount": "29.004100",
    "asset": "usdc"
  },
  "transaction": {
    "network": "arbitrum",
    "hash": "0x1b7e9c2d4f6a8b0c3e5d7f9a1b2c4d6e8f0a2b4c6d8e0f1a3b5c7d9e1f3a4c90",
    "block_number": 412093311,
    "from": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd"
  },
  "failure_code": null,
  "failure_message": null
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the charge. |
| `object` | string | Always `charge`. |
| `livemode` | boolean | Always `true`. Charges have no test mode. |
| `created` | timestamp | When the charge was made. |
| `subscription` | string or null | The id of the subscription, or the subscription itself if you [expand](/v2/making-requests#expand-related-objects) it. |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](/v2/making-requests#expand-related-objects) it. |
| `status` | string | `succeeded` or `failed`. |
| `amount` | decimal string or null | The amount due, in `currency`. `null` for a charge that was stored without it. |
| `currency` | string or null | The currency of the plan. |
| `period` | object or null | The billing periods the charge pays for. `null` for a charge that was stored without them. |
| `period.start` | timestamp | The start of the first period. |
| `period.end` | timestamp | The end of the last period. |
| `collected` | object or null | What BITXpay took from the wallet. `null` if the charge failed. |
| `collected.amount` | decimal string | The amount, in `collected.asset`. |
| `collected.asset` | string or null | The code of the token, such as `usdc`. `null` if BITXpay does not list the token. |
| `transaction` | object or null | The on-chain transaction. `null` if the charge failed. |
| `transaction.network` | string or null | The id of the [network](/v2/reference/networks). |
| `transaction.hash` | string | The hash of the transaction. |
| `transaction.block_number` | integer or null | The number of the block with the transaction. |
| `transaction.from` | string | The address of the wallet that was charged. |
| `failure_code` | string or null | Why the charge failed: `insufficient_balance`, `insufficient_allowance`, `quote_unavailable` or `processing_error`. See [When a charge fails](/v2/subscriptions#when-a-charge-fails). |
| `failure_message` | string or null | An explanation of the failure. Its text can change, so do not read it in your code. |

## List charges

```http
GET /api/v2/charges
```

Returns the charges of your subscriptions, newest first. Failed charges are in the list too.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `subscription` | string | Only charges of the subscription with this id. |
| `customer` | string | Only charges of the customer with this id. |
| `status` | string | Only charges with this status: `succeeded` or `failed`. |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`, `data.subscription`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const charges = await bitxpay('GET', '/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3');
```

```python [Python]
charges = bitxpay("GET", "/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3")
```

```php [PHP]
$charges = bitxpay('GET', '/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [charges](#the-charge-object).

## Retrieve a charge

```http
GET /api/v2/charges/{id}
```

Returns one charge.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the charge

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`, `subscription`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const charge = await bitxpay('GET', '/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j');
```

```python [Python]
charge = bitxpay("GET", "/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j")
```

```php [PHP]
$charge = bitxpay('GET', '/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j');
```

:::

**Response:** the [charge](#the-charge-object). A failed charge looks like this:

```json
{
  "id": "ch_2Hn6QwX8mTz3KpLr7VcB4d",
  "object": "charge",
  "livemode": true,
  "created": 1800965760,
  "subscription": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "status": "failed",
  "amount": "29.00",
  "currency": "usd",
  "period": {
    "start": 1800965700,
    "end": 1803557700
  },
  "collected": null,
  "transaction": null,
  "failure_code": "insufficient_balance",
  "failure_message": "The wallet does not hold enough of any approved token to pay the 29.00 USD due."
}
```
