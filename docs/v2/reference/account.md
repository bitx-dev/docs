---
title: "Account"
description: "An account is your merchant account at BITXpay. Every API key belongs to one account."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Account

An account is your merchant account at BITXpay. Every API key belongs to one account.

## The account object

```json
{
  "id": "acct_1Nb6TqL3xWz8RmKp2VcH9f",
  "object": "account",
  "created": 1767225600,
  "business_name": "Acme Inc.",
  "email": "billing@acme.example"
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the account. |
| `object` | string | Always `account`. |
| `created` | timestamp | When the account was created. |
| `business_name` | string or null | The name your customers see on payment pages and receipts. |
| `email` | string | The email address of the account. |

## Retrieve the account

```http
GET /api/v2/account
```

Returns the account of your API key. It is a good first request, because it shows that your key and your signature work.

- **Scope:** none

**Example**

::: code-group

```js [Node.js]
const account = await bitxpay('GET', '/api/v2/account');
```

```python [Python]
account = bitxpay("GET", "/api/v2/account")
```

```php [PHP]
$account = bitxpay('GET', '/api/v2/account');
```

:::

**Response:** the [account](#the-account-object).
