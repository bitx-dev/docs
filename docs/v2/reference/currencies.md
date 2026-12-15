---
title: "Currencies"
description: "These are the currencies you can price a payment link in. The payer always pays with a crypto asset, whatever the currency of the link is."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Currencies

These are the currencies you can price a payment link in. The payer always pays with a crypto asset, whatever the currency of the link is.

## The currency object

```json
{
  "object": "currency",
  "code": "usd",
  "name": "United States Dollar",
  "type": "fiat",
  "decimals": 2
}
```

| Field | Type | Description |
|---|---|---|
| `object` | string | Always `currency`. |
| `code` | string | The code of the currency, such as `usd`. Use it as the `currency` of a payment link. |
| `name` | string | The name of the currency. |
| `type` | string | `fiat` for a currency such as `usd`, `crypto` for a crypto asset. |
| `decimals` | integer | How many decimal places an amount in this currency can have at most. |

## List currencies

```http
GET /api/v2/currencies
```

Returns all currencies, sorted by code. The list comes complete, without pages.

- **Scope:** none

**Example**

::: code-group

```js [Node.js]
const currencies = await bitxpay('GET', '/api/v2/currencies');
```

```python [Python]
currencies = bitxpay("GET", "/api/v2/currencies")
```

```php [PHP]
$currencies = bitxpay('GET', '/api/v2/currencies');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [currencies](#the-currency-object). Its `has_more` is always `false`.

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |
