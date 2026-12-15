---
title: "Test helpers"
description: "Test helpers simulate what happens outside your integration, such as a payer who pays. They work with test keys only. A live key gets livemode_unsupported."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Test helpers

Test helpers simulate what happens outside your integration, such as a payer who pays. They work with test keys only. A live key gets `livemode_unsupported`.

## Simulate a payment

```http
POST /api/v2/test_helpers/payment_links/{id}/simulate_payment
```

Plays a payer on the payment page of an open payment link. [Test mode](/v2/testing#test-mode) shows what each `outcome` does to the link.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.completed`, `payment_link.partially_paid` or `payment_link.expired`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `outcome` | string | Yes | What the payer does. `paid`: pays the amount. `partially_paid`: pays half of it. `overpaid`: pays 120% of it. `expired`: pays nothing until the time is over, which is possible only for an unpaid link. |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const paymentLink = await bitxpay('POST', '/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment', {
  outcome: 'paid',
});
```

```python [Python]
payment_link = bitxpay("POST", "/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment", {
    "outcome": "paid",
})
```

```php [PHP]
$paymentLink = bitxpay('POST', '/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment', [
    'outcome' => 'paid',
]);
```

```json [JSON body]
{
  "outcome": "paid"
}
```

:::

**Response:** the [payment link](/v2/reference/payment-links#the-payment-link-object) as the payment left it. After `paid`, these fields have changed:

```json
{
  "status": "complete",
  "payment_status": "paid",
  "completed_at": 1797163275
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `livemode_unsupported` | You use a live key. |
| 400 | `parameter_missing` | `outcome` is missing. |
| 400 | `payment_link_not_open` | The link is already `complete` or `expired`, or its `starts_at` is in the future. |
| 400 | `payment_link_not_editable` | You send `expired`, but a part of the amount has already arrived. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |
