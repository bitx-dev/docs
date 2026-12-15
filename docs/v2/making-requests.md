---
title: "Making requests"
description: "Request and response format, idempotent requests, pagination, expanding related objects, metadata, rate limits and versioning in the BITXpay Merchant API v2."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Making requests

## Request and response format

- `GET` reads, `POST` creates or updates, and `DELETE` deletes.
- Send request bodies as a JSON object with `Content-Type: application/json`.
- A successful request answers `200`, create requests included. The response body is the object itself, without a wrapper around it.
- A failed request answers `4xx` or `5xx` with an [error object](/v2/errors#error-format).
- In a request body, an empty string means the same as `null` for text parameters.

This is a complete request and its response:

```http
POST /api/v2/customers HTTP/1.1
Host: api.bitxpay.com
Content-Type: application/json
Idempotency-Key: 6f1c2b9e-4d3a-4f7e-9b1a-2c8d5e7f9a10
X-API-Key: btxm_3f9a0c51d2e7
X-API-Timestamp: 2026-12-13T12:00:00Z
X-API-Signature: 9pXw...kBg==

{"email":"jenny.rosen@example.com","name":"Jenny Rosen"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Request-Id: req_7Kd2WmQ9xLz4TnRb

{"id":"cus_4KfT9mQ2xWb7LpZr1VnY8d","object":"customer","livemode":true,"created":1797163200,"email":"jenny.rosen@example.com","name":"Jenny Rosen","reference":null,"metadata":{}}
```

Responses can carry these headers:

| Header | Meaning |
|---|---|
| `Request-Id` | The id of the request. Every response has it. |
| `Retry-After` | How many seconds to wait before you send the request again. On `429` responses, and on `503` responses when it helps to retry. |
| `Idempotent-Replayed` | `true` when the response repeats the answer to an earlier request with the same idempotency key. |
| `Original-Request` | The id of that earlier request. |

## Idempotent requests

A request can fail on the way back: BITXpay did the work, but your server never got the answer. An **idempotency key** makes it safe to send the request again. BITXpay recognizes the key and returns the first answer instead of doing the work twice.

Send the key in the `Idempotency-Key` header. It is a unique text, such as a UUID.

| Request | Idempotency key |
|---|---|
| Creates: `POST /customers`, `/payment_links`, `/subscriptions`, `/webhook_endpoints` | Required. Without it, the request fails with `idempotency_key_missing`. |
| Other `POST` requests: updates and actions | Optional. |
| `GET` and `DELETE` | Not needed and ignored. |

Use a new key for each new operation. To retry an operation, send the **same key with the same body**.

| What happens | Answer |
|---|---|
| You send the key for the first time | The request runs. BITXpay keeps its answer for 24 hours, unless it is a `5xx` error. |
| You send it again after the request finished | The same status and body, with `Idempotent-Replayed: true`. Nothing runs again. |
| You send it again while the request still runs | `409` with `idempotency_key_in_use`. Wait a moment and retry. |
| You send it with a different path or body | `400` with `idempotency_key_reused`. |
| The first request failed with `5xx` | The request runs again. |
| The first request failed with `4xx` | The same error again. Correct the request and send it with a **new key**. |

A key has 1 to 255 visible ASCII characters. Keys of live and test mode are separate. The key is part of the [signature](/v2/authentication#sign-a-request).

## Pagination

Lists return the newest objects first, one page at a time:

```json
{
  "object": "list",
  "url": "/api/v2/customers",
  "has_more": true,
  "data": [
    { "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d", "object": "customer" }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `object` | string | Always `list`. |
| `url` | string | The path of the list. |
| `has_more` | boolean | Whether there are more objects after this page. |
| `data` | array | The objects on this page. The example above shows only two of their fields. |

Every list accepts these query parameters, except the lists of currencies and networks, which come complete:

| Parameter | Type | Description |
|---|---|---|
| `limit` | integer | How many objects to return, from 1 to 100. The default is 10. |
| `starting_after` | string | An object id. Returns the page after this object: older objects. |
| `ending_before` | string | An object id. Returns the page before this object: newer objects. Not together with `starting_after`. |
| `created[gt]` | timestamp | Only objects created after this time. |
| `created[gte]` | timestamp | Only objects created at or after this time. |
| `created[lt]` | timestamp | Only objects created before this time. |
| `created[lte]` | timestamp | Only objects created at or before this time. |

To read a whole list, pass the id of the last object of each page as `starting_after`, until `has_more` is `false`:

```js
async function* listAll(path, filters = {}) {
  const query = new URLSearchParams({ limit: '100', ...filters });
  while (true) {
    const page = await bitxpay('GET', `${path}?${query}`);
    yield* page.data;
    if (!page.has_more) return;
    query.set('starting_after', page.data.at(-1).id);
  }
}

for await (const link of listAll('/api/v2/payment_links', { status: 'complete' })) {
  console.log(link.reference, link.amount, link.currency);
}
```

Objects created while you read a list do not move the pages you have not read yet.

## Expand related objects

An object refers to another object by its id. For example, the `customer` field of a payment link holds `cus_4KfT9mQ2xWb7LpZr1VnY8d`. To get the whole customer in the same response, expand the field.

In a `GET` request, send `expand[]` in the query string:

```http
GET /api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer
```

In a `POST` request, send `expand` in the body:

```json
{ "expand": ["customer"] }
```

The response then has the customer in place of its id. This example leaves out the other fields:

```json
{
  "id": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "object": "payment_link",
  "customer": {
    "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
    "object": "customer",
    "email": "jenny.rosen@example.com"
  }
}
```

| Endpoints | Fields you can expand |
|---|---|
| One payment link: create, retrieve, update, expire, simulate a payment | `customer` |
| `GET /payment_links` | `data.customer` |
| One subscription: create, retrieve, update, cancel | `customer`, `plan`, `latest_charge` |
| `GET /subscriptions` | `data.customer`, `data.plan`, `data.latest_charge` |
| `GET /charges/{id}` | `customer`, `subscription` |
| `GET /charges` | `data.customer`, `data.subscription` |

To expand several fields, repeat the parameter: `expand[]=customer&expand[]=plan`. A field that is `null` stays `null`.

## Metadata

Customers, payment links, subscriptions and webhook endpoints have a `metadata` field for your own data, such as an id from your system. BITXpay does not use it. It returns your data with the object and in its events.

```json
{ "metadata": { "cart_id": "c_5521", "sales_channel": "web" } }
```

- An object can have up to 50 keys. A key has up to 40 characters and no square brackets. A value is a string of up to 500 characters.
- An update changes only the keys you send. To delete a key, send an empty string: `{"metadata": {"cart_id": ""}}`. To delete all keys, send `{"metadata": null}`.
- Do not store passwords, card numbers or other sensitive data in metadata.

## Rate limits

Each API key can make 100 requests per second in live mode and 25 requests per second in test mode. A request above the limit fails with `429` and `rate_limited`. Wait the number of seconds in the `Retry-After` header, then send it again.

To stay below the limit, read lists with `limit=100` and use [webhooks](/v2/webhooks) instead of asking for changes again and again.

## Request ids

Every response has a `Request-Id` header, such as `req_7Kd2WmQ9xLz4TnRb`. Errors repeat it in `error.request_id`. Write it to your logs, and include it when you contact support: it lets us find your request.

## Versioning

The version is part of the path: `/api/v2`. Within v2, we only make changes that do not break your integration. We can:

- add endpoints, optional parameters, response fields, object types, event types, field values and error codes;
- change error messages, the order of fields, and the length of ids up to 255 characters.

So ignore fields you do not know, and do not fail on an unknown event type, `status` or error code. Any other change comes with a new API version, which we announce in advance.
