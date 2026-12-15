---
title: "Subscriptions"
description: "A subscription charges the wallet of a customer for a plan each billing period. Sell subscriptions explains the checkout, the statuses and the events."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Subscriptions

A subscription charges the wallet of a customer for a plan each billing period. [Sell subscriptions](/v2/subscriptions) explains the checkout, the statuses and the events.

Subscriptions work with live keys only. A test key gets `testmode_unsupported`.

## The subscription object

This subscription is active, after a free trial and one paid period:

```json
{
  "id": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "object": "subscription",
  "livemode": true,
  "created": 1797163200,
  "status": "active",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "checkout": null,
  "start_date": 1797164100,
  "current_period_start": 1798373700,
  "current_period_end": 1800965700,
  "trial_end": 1798373700,
  "billing_cycles_completed": 1,
  "latest_charge": "ch_3Vq7NzT1xLk9WmRp5BdH2j",
  "next_charge_attempt": 1800965700,
  "canceled_at": null,
  "ended_at": null,
  "cancellation_details": null,
  "payer": {
    "wallet_address": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd",
    "network": "arbitrum"
  },
  "metadata": {
    "account_id": "A-1001"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the subscription. |
| `object` | string | Always `subscription`. |
| `livemode` | boolean | Always `true`. Subscriptions have no test mode. |
| `created` | timestamp | When the subscription was created. |
| `status` | string | `incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `unpaid` or `canceled`. See [Follow the status of a subscription](/v2/subscriptions#follow-the-status-of-a-subscription). |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](/v2/making-requests#expand-related-objects) it. `null` if the subscription was created without a customer, which is possible in the dashboard and with API v1. |
| `plan` | string | The id of the plan, or the plan itself if you [expand](/v2/making-requests#expand-related-objects) it. |
| `checkout` | object or null | The checkout, while the subscription is `incomplete`. Otherwise `null`. |
| `checkout.url` | string | The page where the customer connects a wallet and authorizes the subscription. Send the customer there. |
| `checkout.success_url` | string or null | Where to send the customer after the checkout. The checkout page does not redirect to it yet. |
| `checkout.cancel_url` | string or null | Where to send a customer who declines. The checkout page does not redirect to it yet. |
| `start_date` | timestamp or null | When the customer completed the checkout. |
| `current_period_start` | timestamp or null | The start of the period that is paid or on trial. |
| `current_period_end` | timestamp or null | The end of that period. The next charge is due then. |
| `trial_end` | timestamp or null | When the free trial ends or ended. `null` if there is no trial. |
| `billing_cycles_completed` | integer | How many billing periods are paid. |
| `latest_charge` | string or null | The id of the newest charge, or the charge itself if you [expand](/v2/making-requests#expand-related-objects) it. `null` before the first charge. |
| `next_charge_attempt` | timestamp or null | When BITXpay charges the wallet next: when the next period is due, or when it tries a failed charge again. `null` if no charge will follow. |
| `canceled_at` | timestamp or null | When the subscription was canceled or ended in another way. |
| `ended_at` | timestamp or null | When the subscription ended. This is the same time as `canceled_at`. |
| `cancellation_details` | object or null | Why the subscription ended. `null` unless its `status` is `canceled`. |
| `cancellation_details.reason` | string | `cancellation_requested`: it was canceled with the API or in the dashboard. `billing_cycles_completed`: all billing periods of the plan are paid. `revoked_onchain`: the customer canceled it from their wallet. |
| `payer` | object or null | The wallet that is charged. `null` until the customer completes the checkout. |
| `payer.wallet_address` | string | The address of the wallet. |
| `payer.network` | string or null | The id of the [network](/v2/reference/networks) the wallet is charged on. |
| `metadata` | object | Your own data. See [Metadata](/v2/making-requests#metadata). |

## Create a subscription

```http
POST /api/v2/subscriptions
```

Creates a subscription of a customer to a plan. It stays `incomplete` until the customer authorizes it at `checkout.url`. Send the customer there, or let BITXpay email the page with `send_email`.

- **Scope:** `subscription:write`
- **Idempotency key:** required
- **Event:** `subscription.created`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `customer` | string | Yes | The id of the [customer](/v2/reference/customers). |
| `plan` | string | Yes | The id of an active [plan](/v2/reference/plans). |
| `success_url` | string | No | An HTTP or HTTPS URL for the customer after the checkout. The checkout page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a customer who declines. The checkout page does not redirect to it yet. Up to 500 characters. |
| `send_email` | boolean | No | Whether BITXpay emails the checkout page to the customer. The customer then needs an email address, and emails for subscription invitations must be on in the notification settings of your dashboard. The default is `false`. |
| `metadata` | object | No | Your own data. See [Metadata](/v2/making-requests#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const subscription = await bitxpay('POST', '/api/v2/subscriptions', {
  customer: 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
  plan: 'plan_4Dx3LqW7mZk2RtVn5HcB8y',
  success_url: 'https://shop.example.com/account?subscribed=1',
  cancel_url: 'https://shop.example.com/pricing',
  metadata: { account_id: 'A-1001' },
}, randomUUID());

console.log(subscription.checkout.url);
```

```python [Python]
subscription = bitxpay("POST", "/api/v2/subscriptions", {
    "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
    "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
    "success_url": "https://shop.example.com/account?subscribed=1",
    "cancel_url": "https://shop.example.com/pricing",
    "metadata": {"account_id": "A-1001"},
}, str(uuid.uuid4()))

print(subscription["checkout"]["url"])
```

```php [PHP]
$subscription = bitxpay('POST', '/api/v2/subscriptions', [
    'customer' => 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
    'plan' => 'plan_4Dx3LqW7mZk2RtVn5HcB8y',
    'success_url' => 'https://shop.example.com/account?subscribed=1',
    'cancel_url' => 'https://shop.example.com/pricing',
    'metadata' => ['account_id' => 'A-1001'],
], bin2hex(random_bytes(16)));

echo $subscription['checkout']['url'];
```

```json [JSON body]
{
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "success_url": "https://shop.example.com/account?subscribed=1",
  "cancel_url": "https://shop.example.com/pricing",
  "metadata": {
    "account_id": "A-1001"
  }
}
```

:::

**Response:** the new [subscription](#the-subscription-object):

```json
{
  "id": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "object": "subscription",
  "livemode": true,
  "created": 1797163200,
  "status": "incomplete",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "checkout": {
    "url": "https://pay.bitxpay.com/subscriptions/subscription_link?subscription_id=d505cfc3-ad4e-428f-306b-fe185f81c020",
    "success_url": "https://shop.example.com/account?subscribed=1",
    "cancel_url": "https://shop.example.com/pricing"
  },
  "start_date": null,
  "current_period_start": null,
  "current_period_end": null,
  "trial_end": null,
  "billing_cycles_completed": 0,
  "latest_charge": null,
  "next_charge_attempt": null,
  "canceled_at": null,
  "ended_at": null,
  "cancellation_details": null,
  "payer": null,
  "metadata": {
    "account_id": "A-1001"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_missing` | `customer` or `plan` is missing. |
| 400 | `parameter_invalid` | For example: the plan is not active, or it was deleted in the dashboard. |
| 400 | `resource_missing` | The `customer` does not exist or was deleted, or the `plan` does not exist. |
| 400 | `customer_email_required` | You send `"send_email": true`, but the customer has no email address. |

## List subscriptions

```http
GET /api/v2/subscriptions
```

Returns your subscriptions, newest first. The list also has the subscriptions you created in the dashboard.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `status` | string | Only subscriptions with this [status](/v2/subscriptions#follow-the-status-of-a-subscription): `incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `unpaid` or `canceled`. |
| `customer` | string | Only subscriptions of the customer with this id. |
| `plan` | string | Only subscriptions to the plan with this id. |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`, `data.plan`, `data.latest_charge`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const subscriptions = await bitxpay('GET', '/api/v2/subscriptions?status=active&limit=3');
```

```python [Python]
subscriptions = bitxpay("GET", "/api/v2/subscriptions?status=active&limit=3")
```

```php [PHP]
$subscriptions = bitxpay('GET', '/api/v2/subscriptions?status=active&limit=3');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [subscriptions](#the-subscription-object).

## Retrieve a subscription

```http
GET /api/v2/subscriptions/{id}
```

Returns one subscription with its current status.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the subscription

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const subscription = await bitxpay('GET', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan');
```

```python [Python]
subscription = bitxpay("GET", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan")
```

```php [PHP]
$subscription = bitxpay('GET', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan');
```

:::

**Response:** the [subscription](#the-subscription-object). This example expands `plan`, so the field holds the whole plan instead of the id.

## Update a subscription

```http
POST /api/v2/subscriptions/{id}
```

Changes the metadata of a subscription. Its plan and its customer cannot change. Cancel the subscription and create a new one instead.

- **Scope:** `subscription:write`
- **Path parameter:** `id`, the id of the subscription
- **Idempotency key:** optional
- **Event:** `subscription.updated`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](/v2/making-requests#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const subscription = await bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g', {
  metadata: { account_id: 'A-1002' },
});
```

```python [Python]
subscription = bitxpay("POST", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g", {
    "metadata": {"account_id": "A-1002"},
})
```

```php [PHP]
$subscription = bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g', [
    'metadata' => ['account_id' => 'A-1002'],
]);
```

```json [JSON body]
{
  "metadata": {
    "account_id": "A-1002"
  }
}
```

:::

**Response:** the [subscription](#the-subscription-object) with the new metadata.

## Cancel a subscription

```http
POST /api/v2/subscriptions/{id}/cancel
```

Ends a subscription at once. BITXpay does not charge it again. You cannot undo this. If the subscription is still `incomplete`, its checkout page closes. The wallet of the customer keeps its on-chain authorization until the customer revokes it.

- **Scope:** `subscription:write`
- **Path parameter:** `id`, the id of the subscription
- **Idempotency key:** optional
- **Event:** `subscription.canceled`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const subscription = await bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel');
```

```python [Python]
subscription = bitxpay("POST", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel")
```

```php [PHP]
$subscription = bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel');
```

:::

**Response:** the [subscription](#the-subscription-object). These fields have changed:

```json
{
  "status": "canceled",
  "next_charge_attempt": null,
  "canceled_at": 1799600000,
  "ended_at": 1799600000,
  "cancellation_details": {
    "reason": "cancellation_requested"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `subscription_not_cancelable` | The subscription has already ended. |
