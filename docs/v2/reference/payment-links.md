---
title: "Payment links"
description: "A payment link asks a payer for one amount, once. BITXpay hosts the payment page at its url."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Payment links

A payment link asks a payer for one amount, once. BITXpay hosts the payment page at its `url`. [Accept payments with payment links](/v2/payment-links) explains the statuses and how to fulfill an order.

## The payment link object

This link is paid:

```json
{
  "id": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "object": "payment_link",
  "livemode": true,
  "created": 1797163200,
  "active": true,
  "status": "complete",
  "payment_status": "paid",
  "amount": "49.00",
  "currency": "usd",
  "name": "Order 10042",
  "description": "Annual license",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "reference": "ORDER-10042",
  "url": "https://pay.bitxpay.com/payment_link?payment_id=f4cd7e3d-1e19-d3de-0161-4572520dd4fe",
  "origin": "api",
  "starts_at": 1797163200,
  "expires_at": 1797249600,
  "completed_at": 1797166815,
  "success_url": "https://shop.example.com/thanks",
  "cancel_url": "https://shop.example.com/cart",
  "receipt_number": "RCPT-20261213-4F1A9C2B7D3E",
  "overpayment": null,
  "metadata": {
    "cart_id": "c_5521"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the payment link. |
| `object` | string | Always `payment_link`. |
| `livemode` | boolean | `true` for a live object, `false` for a test object. |
| `created` | timestamp | When the payment link was created. |
| `active` | boolean | Whether the payment page accepts payments for the link. You can switch it off and on again. It is `false` for a link that was deleted in the dashboard. |
| `status` | string | `open`: the link takes payments. `complete`: the amount has arrived. `expired`: the link ended before the amount had arrived. |
| `payment_status` | string | How much of the amount has arrived: `unpaid`, `partially_paid`, `paid` or `overpaid`. |
| `amount` | decimal string | What the payer owes, in `currency`. |
| `currency` | string | The code of the currency. |
| `name` | string | What the payer pays for. The payment page shows it. |
| `description` | string or null | A longer description. The payment page shows it. |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](/v2/making-requests#expand-related-objects) it. |
| `reference` | string or null | Your own id for the payment, such as an order number. |
| `url` | string | The payment page. Send the payer there. |
| `origin` | string | Where the link was created: `api` or `dashboard`. |
| `starts_at` | timestamp | When the link starts taking payments. |
| `expires_at` | timestamp or null | When the link expires if it is not paid. `null` if it never expires. |
| `completed_at` | timestamp or null | When the link became `complete`. |
| `success_url` | string or null | Where to send the payer after the payment. The payment page does not redirect to it yet. |
| `cancel_url` | string or null | Where to send a payer who cancels. The payment page does not redirect to it yet. |
| `receipt_number` | string or null | The number of the receipt. The payer sees it too. |
| `overpayment` | object or null | The excess, if the payer sent more than the amount. Otherwise `null`. |
| `overpayment.refund_status` | string | Whether the excess goes back to the payer. `none`: no refund was requested. `requested`: a refund was requested. `refunded`: the refund was sent. |
| `metadata` | object | Your own data. See [Metadata](/v2/making-requests#metadata). |

## Create a payment link

```http
POST /api/v2/payment_links
```

Creates a payment link. Send its `url` to the payer. Nobody can pay a link that you create with a test key. [Simulate its payment](/v2/reference/test-helpers#simulate-a-payment) instead.

- **Scope:** `payment_link:write`
- **Idempotency key:** required
- **Event:** `payment_link.created`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `amount` | decimal string | Yes | What the payer owes: a positive decimal string, such as `"49.00"`. It has up to 12 digits before the decimal point, and as many after it as the `decimals` of the currency allow. |
| `currency` | string | Yes | The code of a currency from [`GET /currencies`](/v2/reference/currencies#list-currencies), such as `usd`. |
| `name` | string | Yes | What the payer pays for. The payment page shows it. Up to 100 characters. |
| `description` | string | No | A longer description. The payment page shows it. Up to 1,000 characters. |
| `customer` | string | No | The id of the [customer](/v2/reference/customers) who pays. |
| `reference` | string | No | Your own id for the payment, such as an order number. Several links can have the same reference. The form `ORD-YYYYMMDD-XXXXXXXX` is reserved. Up to 100 characters. |
| `starts_at` | timestamp | No | When the link starts taking payments. The default is now. |
| `expires_at` | timestamp | No | When the link expires if it is not paid. It must be in the future and after `starts_at`. The default is 24 hours after `starts_at`. |
| `success_url` | string | No | An HTTP or HTTPS URL for the payer after the payment. The payment page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a payer who cancels. The payment page does not redirect to it yet. Up to 500 characters. |
| `metadata` | object | No | Your own data. See [Metadata](/v2/making-requests#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const paymentLink = await bitxpay('POST', '/api/v2/payment_links', {
  amount: '49.00',
  currency: 'usd',
  name: 'Order 10042',
  description: 'Annual license',
  customer: 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
  reference: 'ORDER-10042',
  success_url: 'https://shop.example.com/thanks',
  cancel_url: 'https://shop.example.com/cart',
  metadata: { cart_id: 'c_5521' },
}, randomUUID());

console.log(paymentLink.url);
```

```python [Python]
payment_link = bitxpay("POST", "/api/v2/payment_links", {
    "amount": "49.00",
    "currency": "usd",
    "name": "Order 10042",
    "description": "Annual license",
    "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
    "reference": "ORDER-10042",
    "success_url": "https://shop.example.com/thanks",
    "cancel_url": "https://shop.example.com/cart",
    "metadata": {"cart_id": "c_5521"},
}, str(uuid.uuid4()))

print(payment_link["url"])
```

```php [PHP]
$paymentLink = bitxpay('POST', '/api/v2/payment_links', [
    'amount' => '49.00',
    'currency' => 'usd',
    'name' => 'Order 10042',
    'description' => 'Annual license',
    'customer' => 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
    'reference' => 'ORDER-10042',
    'success_url' => 'https://shop.example.com/thanks',
    'cancel_url' => 'https://shop.example.com/cart',
    'metadata' => ['cart_id' => 'c_5521'],
], bin2hex(random_bytes(16)));

echo $paymentLink['url'];
```

```json [JSON body]
{
  "amount": "49.00",
  "currency": "usd",
  "name": "Order 10042",
  "description": "Annual license",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "reference": "ORDER-10042",
  "success_url": "https://shop.example.com/thanks",
  "cancel_url": "https://shop.example.com/cart",
  "metadata": {
    "cart_id": "c_5521"
  }
}
```

:::

**Response:** the new [payment link](#the-payment-link-object):

```json
{
  "id": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "object": "payment_link",
  "livemode": true,
  "created": 1797163200,
  "active": true,
  "status": "open",
  "payment_status": "unpaid",
  "amount": "49.00",
  "currency": "usd",
  "name": "Order 10042",
  "description": "Annual license",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "reference": "ORDER-10042",
  "url": "https://pay.bitxpay.com/payment_link?payment_id=f4cd7e3d-1e19-d3de-0161-4572520dd4fe",
  "origin": "api",
  "starts_at": 1797163200,
  "expires_at": 1797249600,
  "completed_at": null,
  "success_url": "https://shop.example.com/thanks",
  "cancel_url": "https://shop.example.com/cart",
  "receipt_number": "RCPT-20261213-4F1A9C2B7D3E",
  "overpayment": null,
  "metadata": {
    "cart_id": "c_5521"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_missing` | `amount`, `currency` or `name` is missing. |
| 400 | `parameter_invalid` | For example: the currency is not in `GET /currencies`, the amount is below the minimum for the currency, or `expires_at` is in the past. The message names the problem. |
| 400 | `resource_missing` | The `customer` does not exist or was deleted. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

## List payment links

```http
GET /api/v2/payment_links
```

Returns your payment links, newest first. The list also has the links you created in the dashboard. Invoices are not payment links and are not in the list.

- **Scope:** `payment_link:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `active` | boolean | Only active links (`true`), or only inactive links (`false`). |
| `status` | string | Only links with this status: `open`, `complete` or `expired`. |
| `payment_status` | string | Only links with this payment status: `unpaid`, `partially_paid`, `paid` or `overpaid`. |
| `customer` | string | Only links of the customer with this id. |
| `reference` | string | Only links with this reference. |
| `origin` | string | Only links created with the API (`api`), or only links created in the dashboard (`dashboard`). |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const paymentLinks = await bitxpay('GET', '/api/v2/payment_links?status=open&limit=3');
```

```python [Python]
payment_links = bitxpay("GET", "/api/v2/payment_links?status=open&limit=3")
```

```php [PHP]
$paymentLinks = bitxpay('GET', '/api/v2/payment_links?status=open&limit=3');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [payment links](#the-payment-link-object).

## Retrieve a payment link

```http
GET /api/v2/payment_links/{id}
```

Returns one payment link with its current status.

- **Scope:** `payment_link:read`
- **Path parameter:** `id`, the id of the payment link

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const paymentLink = await bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer');
```

```python [Python]
payment_link = bitxpay("GET", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer")
```

```php [PHP]
$paymentLink = bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer');
```

:::

**Response:** the [payment link](#the-payment-link-object). This example expands `customer`, so the field holds the whole customer instead of the id.

## Update a payment link

```http
POST /api/v2/payment_links/{id}
```

Changes the parameters you send and keeps the others. You can change `amount`, `currency` and `expires_at` only while the link is `open` and `unpaid`. You can change all other parameters at any time.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.updated`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | No | What the payer pays for. The payment page shows it. Up to 100 characters. |
| `description` | string | No | A longer description. `null` removes it. Up to 1,000 characters. |
| `success_url` | string | No | An HTTP or HTTPS URL for the payer after the payment. `null` removes it. The payment page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a payer who cancels. `null` removes it. The payment page does not redirect to it yet. Up to 500 characters. |
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](/v2/making-requests#metadata). |
| `active` | boolean | No | `false` stops the payment page from accepting payments for the link, and `true` starts it again. |
| `amount` | decimal string | No | A new amount. Only while the link is `open` and `unpaid`. |
| `currency` | string | No | A new currency. Send `amount` with it. Only while the link is `open` and `unpaid`. |
| `expires_at` | timestamp | No | A new expiry time, in the future and after `starts_at`. Only while the link is `open` and `unpaid`. |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const paymentLink = await bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s', {
  amount: '59.00',
  expires_at: 1893456000,
});
```

```python [Python]
payment_link = bitxpay("POST", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s", {
    "amount": "59.00",
    "expires_at": 1893456000,
})
```

```php [PHP]
$paymentLink = bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s', [
    'amount' => '59.00',
    'expires_at' => 1893456000,
]);
```

```json [JSON body]
{
  "amount": "59.00",
  "expires_at": 1893456000
}
```

:::

**Response:** the [payment link](#the-payment-link-object) with the new values.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `payment_link_not_open` | You change the amount, the currency or the expiry time, but the link is `complete` or `expired`. |
| 400 | `payment_link_not_editable` | You change the amount, the currency or the expiry time, but a payment has reached the link or the link is older than API v2. Or you change any parameter of a link that was deleted in the dashboard. |
| 400 | `parameter_missing` | You send `currency` without `amount`. |
| 400 | `parameter_invalid` | The same reasons as when you create a payment link. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

## Expire a payment link

```http
POST /api/v2/payment_links/{id}/expire
```

Ends an open, unpaid payment link now, so nobody can pay it anymore. You cannot undo this. To stop payments only for a while, [update the link](#update-a-payment-link) with `"active": false` instead.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.expired`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](/v2/making-requests#expand-related-objects). |

**Example**

::: code-group

```js [Node.js]
const paymentLink = await bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire');
```

```python [Python]
payment_link = bitxpay("POST", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire")
```

```php [PHP]
$paymentLink = bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire');
```

:::

**Response:** the [payment link](#the-payment-link-object), now with `status` `expired`. Its `expires_at` does not change.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `payment_link_not_open` | The link is already `complete` or `expired`. |
| 400 | `payment_link_not_editable` | A payment has reached the link, so it stays open until `expires_at`. Or the link is older than API v2. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |
