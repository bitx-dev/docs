---
title: "Customers"
description: "A customer is a person or a business you take payments from. A subscription needs a customer."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Customers

A customer is a person or a business you take payments from. A subscription needs a customer. A payment link can have one, so you can find all links of the same customer later.

## The customer object

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "livemode": true,
  "created": 1797163200,
  "email": "jenny.rosen@example.com",
  "name": "Jenny Rosen",
  "reference": "CUST-10042",
  "metadata": {
    "crm_id": "8812"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the customer. |
| `object` | string | Always `customer`. |
| `livemode` | boolean | `true` for a live object, `false` for a test object. |
| `created` | timestamp | When the customer was created. |
| `email` | string or null | The email address of the customer. |
| `name` | string or null | The full name of the person, or the name of the business. |
| `reference` | string or null | Your own id for the customer. It is unique among your customers in the same mode. |
| `metadata` | object | Your own data. See [Metadata](/v2/making-requests#metadata). |

## Create a customer

```http
POST /api/v2/customers
```

Creates a customer. All parameters are optional.

- **Scope:** `customer:write`
- **Idempotency key:** required
- **Event:** `customer.created`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `email` | string | No | The email address of the customer. Up to 100 characters. |
| `name` | string | No | The full name of the person, or the name of the business. Up to 100 characters. |
| `reference` | string | No | Your own id for the customer, such as the id in your system. It must be unique among your customers in the same mode, and must not start with `cus_`. Up to 100 characters. |
| `metadata` | object | No | Your own data. See [Metadata](/v2/making-requests#metadata). |

**Example**

::: code-group

```js [Node.js]
const customer = await bitxpay('POST', '/api/v2/customers', {
  email: 'jenny.rosen@example.com',
  name: 'Jenny Rosen',
  reference: 'CUST-10042',
  metadata: { crm_id: '8812' },
}, randomUUID());
```

```python [Python]
customer = bitxpay("POST", "/api/v2/customers", {
    "email": "jenny.rosen@example.com",
    "name": "Jenny Rosen",
    "reference": "CUST-10042",
    "metadata": {"crm_id": "8812"},
}, str(uuid.uuid4()))
```

```php [PHP]
$customer = bitxpay('POST', '/api/v2/customers', [
    'email' => 'jenny.rosen@example.com',
    'name' => 'Jenny Rosen',
    'reference' => 'CUST-10042',
    'metadata' => ['crm_id' => '8812'],
], bin2hex(random_bytes(16)));
```

```json [JSON body]
{
  "email": "jenny.rosen@example.com",
  "name": "Jenny Rosen",
  "reference": "CUST-10042",
  "metadata": {
    "crm_id": "8812"
  }
}
```

:::

**Response:** the new [customer](#the-customer-object):

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "livemode": true,
  "created": 1797163200,
  "email": "jenny.rosen@example.com",
  "name": "Jenny Rosen",
  "reference": "CUST-10042",
  "metadata": {
    "crm_id": "8812"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `resource_already_exists` | Another customer already has this `reference`. |

## List customers

```http
GET /api/v2/customers
```

Returns your customers, newest first. Deleted customers are not in the list.

- **Scope:** `customer:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `email` | string | Only customers with this email address. Upper and lower case make no difference. |
| `reference` | string | Only the customer with this reference. |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const customers = await bitxpay('GET', '/api/v2/customers?limit=3');
```

```python [Python]
customers = bitxpay("GET", "/api/v2/customers?limit=3")
```

```php [PHP]
$customers = bitxpay('GET', '/api/v2/customers?limit=3');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [customers](#the-customer-object).

## Retrieve a customer

```http
GET /api/v2/customers/{id}
```

Returns one customer.

- **Scope:** `customer:read`
- **Path parameter:** `id`, the id of the customer

**Example**

::: code-group

```js [Node.js]
const customer = await bitxpay('GET', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

```python [Python]
customer = bitxpay("GET", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d")
```

```php [PHP]
$customer = bitxpay('GET', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

:::

**Response:** the [customer](#the-customer-object). If the customer was deleted, the response has only three fields:

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "deleted": true
}
```

## Update a customer

```http
POST /api/v2/customers/{id}
```

Changes the parameters you send and keeps the others.

- **Scope:** `customer:write`
- **Path parameter:** `id`, the id of the customer
- **Idempotency key:** optional
- **Event:** `customer.updated`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `email` | string | No | The email address of the customer. `null` removes it. Up to 100 characters. |
| `name` | string | No | The full name of the person, or the name of the business. `null` removes it. Up to 100 characters. |
| `reference` | string | No | Your own id for the customer. The same rules apply as when you create a customer. `null` removes it. Up to 100 characters. |
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](/v2/making-requests#metadata). |

**Example**

::: code-group

```js [Node.js]
const customer = await bitxpay('POST', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d', {
  email: 'jenny@rosen.example',
  metadata: { crm_id: '' },
});
```

```python [Python]
customer = bitxpay("POST", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d", {
    "email": "jenny@rosen.example",
    "metadata": {"crm_id": ""},
})
```

```php [PHP]
$customer = bitxpay('POST', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d', [
    'email' => 'jenny@rosen.example',
    'metadata' => ['crm_id' => ''],
]);
```

```json [JSON body]
{
  "email": "jenny@rosen.example",
  "metadata": {
    "crm_id": ""
  }
}
```

:::

**Response:** the [customer](#the-customer-object) with the new values:

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "livemode": true,
  "created": 1797163200,
  "email": "jenny@rosen.example",
  "name": "Jenny Rosen",
  "reference": "CUST-10042",
  "metadata": {}
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `resource_already_exists` | Another customer already has this `reference`. |
| 404 | `resource_missing` | The customer does not exist or was deleted. |

## Delete a customer

```http
DELETE /api/v2/customers/{id}
```

Deletes a customer. You cannot undo this. The payment links and subscriptions of the customer stay as they are, and BITXpay still charges the subscriptions. [Cancel](/v2/reference/subscriptions#cancel-a-subscription) them if they should end too.

- **Scope:** `customer:write`
- **Path parameter:** `id`, the id of the customer
- **Event:** `customer.deleted`

**Example**

::: code-group

```js [Node.js]
const deleted = await bitxpay('DELETE', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

```python [Python]
deleted = bitxpay("DELETE", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d")
```

```php [PHP]
$deleted = bitxpay('DELETE', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

:::

**Response:** the id of the customer, with `deleted`:

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "deleted": true
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | `resource_missing` | The customer does not exist or was deleted before. |
