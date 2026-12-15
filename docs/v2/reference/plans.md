---
title: "Plans"
description: "A plan says what a subscription charges, and how often. You create plans in the dashboard, where your wallet signs them. The API only reads them."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Plans

A plan says what a subscription charges, and how often. You create plans in the dashboard, where your wallet signs them. The API only reads them.

A plan with a price in a currency such as `usd` is charged in a token the customer authorized, at the price of the token at that moment. A plan with a price in a token such as `usdc` is charged in that token.

Plans work with live keys only. A test key gets `testmode_unsupported`.

## The plan object

```json
{
  "id": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "object": "plan",
  "livemode": true,
  "created": 1796000000,
  "active": true,
  "name": "Pro",
  "description": "Pro tier, billed monthly",
  "amount": "29.00",
  "currency": "usd",
  "interval": "month",
  "interval_count": 1,
  "trial_period_days": 14,
  "billing_cycles": null,
  "onchain": {
    "network": "arbitrum",
    "plan_id": "0x4c1d8e2f6a9b3c5d7e0f1a2b4c6d8e0f2a4b6c8d0e1f3a5b7c9d1e3f5a7b9c1d",
    "merchant_address": "0x7a2b9c4d6e8f0a1b3c5d7e9f1a2b4c6d8e0f2a4b",
    "destination_address": "0x91c03e5f7a9b1c3d5e7f9a0b2c4d6e8f0a1b3c5d",
    "period_seconds": 2592000,
    "trial_period_seconds": 1209600,
    "max_arrears": 1,
    "cancel_after_missed": 3
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the plan. |
| `object` | string | Always `plan`. |
| `livemode` | boolean | Always `true`. Plans have no test mode. |
| `created` | timestamp | When the plan was created. |
| `active` | boolean | Whether you can create new subscriptions to the plan. Existing subscriptions continue when a plan becomes inactive. |
| `name` | string | The name of the plan. The customer sees it at checkout. |
| `description` | string or null | A longer description of the plan. |
| `amount` | decimal string or null | The price of one billing period, in `currency`. `null` if BITXpay no longer lists the currency. |
| `currency` | string or null | The currency of the price: a currency such as `usd`, or a token such as `usdc`. |
| `interval` | string or null | The unit of the billing period: `day`, `week`, `month` (30 days) or `year` (365 days). `null` if the period is not a whole number of days. Then use `onchain.period_seconds`. |
| `interval_count` | integer or null | How many of these units one billing period has. With `month` and `3`, the customer pays every 90 days. |
| `trial_period_days` | integer or null | The length of the free trial in days. `null` if there is no trial, or if the trial is not a whole number of days. Then use `onchain.trial_period_seconds`. |
| `billing_cycles` | integer or null | How many billing periods the customer pays for before the subscription ends. `null` if it goes on until it is canceled. |
| `onchain` | object | The plan as the subscription contract stores it. |
| `onchain.network` | string or null | The id of the [network](/v2/reference/networks) the plan is registered on. |
| `onchain.plan_id` | string or null | The id of the plan in the contract. `null` until the plan is registered there. |
| `onchain.merchant_address` | string | The address of the wallet that signed the plan. |
| `onchain.destination_address` | string | The address that receives the charges. |
| `onchain.period_seconds` | integer | The length of a billing period in seconds. |
| `onchain.trial_period_seconds` | integer | The length of the free trial in seconds. `0` if there is no trial. |
| `onchain.max_arrears` | integer | How many unpaid periods one charge can collect at most. |
| `onchain.cancel_after_missed` | integer or null | After this many failed charges in a row, a subscription becomes `unpaid`. `null` means the default, which is 5. |

## List plans

```http
GET /api/v2/plans
```

Returns your plans, newest first. Plans that were deleted in the dashboard are not in the list.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `active` | boolean | Only plans that accept new subscriptions (`true`), or only the others (`false`). |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const plans = await bitxpay('GET', '/api/v2/plans?active=true');
```

```python [Python]
plans = bitxpay("GET", "/api/v2/plans?active=true")
```

```php [PHP]
$plans = bitxpay('GET', '/api/v2/plans?active=true');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [plans](#the-plan-object).

## Retrieve a plan

```http
GET /api/v2/plans/{id}
```

Returns one plan. This also works for a plan that was deleted in the dashboard. Its `active` is then `false`.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the plan

**Example**

::: code-group

```js [Node.js]
const plan = await bitxpay('GET', '/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y');
```

```python [Python]
plan = bitxpay("GET", "/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y")
```

```php [PHP]
$plan = bitxpay('GET', '/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y');
```

:::

**Response:** the [plan](#the-plan-object).
