---
title: "Events"
description: "An event records something that happened to one of your objects, such as a payment link that was paid. Event types lists all of them."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Events

An event records something that happened to one of your objects, such as a payment link that was paid. [Event types](/v2/webhooks#event-types) lists all of them. BITXpay keeps events for 30 days. To receive events as they happen, create a [webhook endpoint](/v2/reference/webhook-endpoints).

## The event object

[Receive an event](/v2/webhooks#receive-an-event) shows a complete example.

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the event. It stays the same each time BITXpay sends the event. |
| `object` | string | Always `event`. |
| `livemode` | boolean | `true` for an event of a live object, `false` for an event of a test object. |
| `created` | timestamp | When the event happened. |
| `type` | string | One of the [event types](/v2/webhooks#event-types). |
| `api_version` | string | The API version of the object in `data.object`. Always `v2`. |
| `data` | object | What the event is about. |
| `data.object` | object | The customer, payment link, subscription or charge as it was right after the event. For `customer.deleted`, the customer as it was before. |
| `data.previous_attributes` | object or null | The fields that changed, with their old values. `null` for events that do not report a change, such as `payment_link.created`. |
| `request` | object | The API request that caused the event. |
| `request.id` | string or null | The id of the request. `null` if no API request caused the event, for example when a payer pays. |
| `request.idempotency_key` | string or null | The idempotency key of the request, if it had one. |

## List events

```http
GET /api/v2/events
```

Returns the events of the last 30 days, newest first.

- **Scope:** `event:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `type` | string | Only events of this [type](/v2/webhooks#event-types), such as `payment_link.completed`. To get all events of one kind of object, use `customer.*`, `payment_link.*`, `subscription.*` or `charge.*`. Not together with `types[]`. |
| `types[]` | array of strings | Only events of these types. Repeat the parameter for each type, up to 20 times. Not together with `type`. |

This list also accepts the [pagination parameters](/v2/making-requests#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

::: code-group

```js [Node.js]
const events = await bitxpay('GET', '/api/v2/events?type=payment_link.completed&limit=3');
```

```python [Python]
events = bitxpay("GET", "/api/v2/events?type=payment_link.completed&limit=3")
```

```php [PHP]
$events = bitxpay('GET', '/api/v2/events?type=payment_link.completed&limit=3');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [events](#the-event-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | For example: you send `type` together with `types[]`, or a type that does not exist. |

## Retrieve an event

```http
GET /api/v2/events/{id}
```

Returns one event.

- **Scope:** `event:read`
- **Path parameter:** `id`, the id of the event

**Example**

::: code-group

```js [Node.js]
const event = await bitxpay('GET', '/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b');
```

```python [Python]
event = bitxpay("GET", "/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b")
```

```php [PHP]
$event = bitxpay('GET', '/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b');
```

:::

**Response:** the [event](#the-event-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | `resource_missing` | The event does not exist or is older than 30 days. |
