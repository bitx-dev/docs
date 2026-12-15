---
title: "Webhook endpoints"
description: "A webhook endpoint is a URL on your server that BITXpay sends events to. Webhooks explains how to receive events and how to verify their signature."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Webhook endpoints

A webhook endpoint is a URL on your server that BITXpay sends events to. [Webhooks](/v2/webhooks) explains how to receive events and how to verify their signature.

## The webhook endpoint object

```json
{
  "id": "we_5Hk2QzW9nTx4LmRv7BpC3d",
  "object": "webhook_endpoint",
  "livemode": true,
  "created": 1797163200,
  "url": "https://shop.example.com/webhooks/bitxpay",
  "enabled_events": [
    "payment_link.completed",
    "payment_link.expired"
  ],
  "status": "enabled",
  "description": "Order fulfillment",
  "secret": null,
  "metadata": {}
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the webhook endpoint. |
| `object` | string | Always `webhook_endpoint`. |
| `livemode` | boolean | `true` if the endpoint receives live events, `false` if it receives test events. |
| `created` | timestamp | When the endpoint was created. |
| `url` | string | The URL that receives the events. |
| `enabled_events` | array of strings | The [event types](/v2/webhooks#event-types) the endpoint receives. `["*"]` means all types, also types that are added later. |
| `status` | string | `enabled` or `disabled`. A disabled endpoint receives no events. |
| `description` | string or null | Your own note about the endpoint. |
| `secret` | string or null | The key to [verify the signature](/v2/webhooks#verify-the-signature) of each event. Only the response that creates the endpoint shows it. In all other responses it is `null`. |
| `metadata` | object | Your own data. See [Metadata](/v2/making-requests#metadata). |

## Create a webhook endpoint

```http
POST /api/v2/webhook_endpoints
```

Creates a webhook endpoint. It receives the events that happen from now on, in the mode of your API key.

Only this response shows the `secret` of the endpoint, so store it now. If the response does not reach you, send the same request with the same idempotency key within 24 hours. You then get the same response again.

- **Scope:** `webhook:write`
- **Idempotency key:** required

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `url` | string | Yes | The URL that receives the events. It must use HTTPS and be reachable from the internet, and must not contain a user name or a password. Up to 2,048 characters. |
| `enabled_events` | array of strings | Yes | The [event types](/v2/webhooks#event-types) to receive. For all types, also types that are added later, send `["*"]` alone. |
| `description` | string | No | Your own note about the endpoint. Up to 1,000 characters. |
| `metadata` | object | No | Your own data. See [Metadata](/v2/making-requests#metadata). |

**Example**

::: code-group

```js [Node.js]
const webhookEndpoint = await bitxpay('POST', '/api/v2/webhook_endpoints', {
  url: 'https://shop.example.com/webhooks/bitxpay',
  enabled_events: ['payment_link.completed', 'payment_link.expired'],
  description: 'Order fulfillment',
}, randomUUID());

console.log(webhookEndpoint.secret);
```

```python [Python]
webhook_endpoint = bitxpay("POST", "/api/v2/webhook_endpoints", {
    "url": "https://shop.example.com/webhooks/bitxpay",
    "enabled_events": ["payment_link.completed", "payment_link.expired"],
    "description": "Order fulfillment",
}, str(uuid.uuid4()))

print(webhook_endpoint["secret"])
```

```php [PHP]
$webhookEndpoint = bitxpay('POST', '/api/v2/webhook_endpoints', [
    'url' => 'https://shop.example.com/webhooks/bitxpay',
    'enabled_events' => ['payment_link.completed', 'payment_link.expired'],
    'description' => 'Order fulfillment',
], bin2hex(random_bytes(16)));

echo $webhookEndpoint['secret'];
```

```json [JSON body]
{
  "url": "https://shop.example.com/webhooks/bitxpay",
  "enabled_events": [
    "payment_link.completed",
    "payment_link.expired"
  ],
  "description": "Order fulfillment"
}
```

:::

**Response:** the new [webhook endpoint](#the-webhook-endpoint-object) with its `secret`:

```json
{
  "id": "we_5Hk2QzW9nTx4LmRv7BpC3d",
  "object": "webhook_endpoint",
  "livemode": true,
  "created": 1797163200,
  "url": "https://shop.example.com/webhooks/bitxpay",
  "enabled_events": [
    "payment_link.completed",
    "payment_link.expired"
  ],
  "status": "enabled",
  "description": "Order fulfillment",
  "secret": "whsec_6Rk2mT9xQv4LnB7pW3zYc8HdJ5fGs1aKe0NuXo2Vi7M",
  "metadata": {}
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_missing` | `url` or `enabled_events` is missing. |
| 400 | `parameter_invalid` | For example: the URL does not use HTTPS or names a private address, an event type does not exist, or `*` is not alone. |
| 400 | `webhook_endpoint_limit_reached` | The account already has 16 endpoints in this mode. |

## List webhook endpoints

```http
GET /api/v2/webhook_endpoints
```

Returns your webhook endpoints, newest first. Webhooks that you added in the dashboard belong to API v1 and are not in the list.

- **Scope:** `webhook:read`

This list accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const webhookEndpoints = await bitxpay('GET', '/api/v2/webhook_endpoints');
```

```python [Python]
webhook_endpoints = bitxpay("GET", "/api/v2/webhook_endpoints")
```

```php [PHP]
$webhookEndpoints = bitxpay('GET', '/api/v2/webhook_endpoints');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [webhook endpoints](#the-webhook-endpoint-object).

## Retrieve a webhook endpoint

```http
GET /api/v2/webhook_endpoints/{id}
```

Returns one webhook endpoint.

- **Scope:** `webhook:read`
- **Path parameter:** `id`, the id of the webhook endpoint

**Example**

::: code-group

```js [Node.js]
const webhookEndpoint = await bitxpay('GET', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

```python [Python]
webhook_endpoint = bitxpay("GET", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d")
```

```php [PHP]
$webhookEndpoint = bitxpay('GET', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

:::

**Response:** the [webhook endpoint](#the-webhook-endpoint-object). Its `secret` is `null`.

## Update a webhook endpoint

```http
POST /api/v2/webhook_endpoints/{id}
```

Changes the parameters you send and keeps the others. The `secret` cannot change.

- **Scope:** `webhook:write`
- **Path parameter:** `id`, the id of the webhook endpoint
- **Idempotency key:** optional

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `url` | string | No | The URL that receives the events. It must use HTTPS and be reachable from the internet, and must not contain a user name or a password. Up to 2,048 characters. |
| `enabled_events` | array of strings | No | The [event types](/v2/webhooks#event-types) to receive. They replace the current list. |
| `description` | string | No | Your own note about the endpoint. `null` removes it. Up to 1,000 characters. |
| `status` | string | No | `disabled` stops the events and cancels open retries. `enabled` starts them again, for events that happen from then on. |
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](/v2/making-requests#metadata). |

**Example**

::: code-group

```js [Node.js]
const webhookEndpoint = await bitxpay('POST', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d', {
  enabled_events: ['*'],
});
```

```python [Python]
webhook_endpoint = bitxpay("POST", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d", {
    "enabled_events": ["*"],
})
```

```php [PHP]
$webhookEndpoint = bitxpay('POST', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d', [
    'enabled_events' => ['*'],
]);
```

```json [JSON body]
{
  "enabled_events": [
    "*"
  ]
}
```

:::

**Response:** the [webhook endpoint](#the-webhook-endpoint-object) with the new values.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | The same reasons as when you create a webhook endpoint. |

## Delete a webhook endpoint

```http
DELETE /api/v2/webhook_endpoints/{id}
```

Deletes a webhook endpoint. BITXpay stops sending events to it, also the ones it would have sent again. You cannot undo this.

- **Scope:** `webhook:write`
- **Path parameter:** `id`, the id of the webhook endpoint

**Example**

::: code-group

```js [Node.js]
const deleted = await bitxpay('DELETE', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

```python [Python]
deleted = bitxpay("DELETE", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d")
```

```php [PHP]
$deleted = bitxpay('DELETE', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

:::

**Response:** the id of the webhook endpoint, with `deleted`:

```json
{
  "id": "we_5Hk2QzW9nTx4LmRv7BpC3d",
  "object": "webhook_endpoint",
  "deleted": true
}
```
