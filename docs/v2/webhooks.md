---
title: "Webhooks"
description: "BITXpay records an event each time something happens to one of your objects."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Webhooks

BITXpay records an [event](/v2/reference/events) each time something happens to one of your objects. A webhook endpoint is a URL on your server that receives these events as they happen, so you do not have to ask the API for changes.

Rely on events to fulfill orders, not on the payer coming back to your site. A payer can pay and then close the page.

## Event types

| Type | Sent when | `data.object` |
|---|---|---|
| `customer.created` | You create a customer with the API. | [Customer](/v2/reference/customers#the-customer-object) |
| `customer.updated` | You update a customer with the API. | Customer |
| `customer.deleted` | You delete a customer with the API. | Customer, as it was before |
| `payment_link.created` | A payment link is created, with the API or in the dashboard. | [Payment link](/v2/reference/payment-links#the-payment-link-object) |
| `payment_link.updated` | A payment link changes in any way that has no event of its own. | Payment link |
| `payment_link.partially_paid` | The first part of the amount arrives. | Payment link |
| `payment_link.completed` | The `status` becomes `complete`: the amount, or more, has arrived. | Payment link |
| `payment_link.expired` | The `status` becomes `expired`. | Payment link |
| `subscription.created` | A subscription is created, with the API or in the dashboard. | [Subscription](/v2/reference/subscriptions#the-subscription-object) |
| `subscription.updated` | A subscription changes: the customer authorizes it, a charge succeeds or fails, or its metadata changes. | Subscription |
| `subscription.canceled` | The `status` becomes `canceled`. | Subscription |
| `charge.succeeded` | A charge collects a subscription's payment. | [Charge](/v2/reference/charges#the-charge-object) |
| `charge.failed` | A charge fails. BITXpay tries again later with a new charge. | Charge |

New types can be added. Answer `2xx` to a type you do not know, and ignore it.

## Set up a webhook endpoint

Create the endpoint with the API:

```js
const endpoint = await bitxpay('POST', '/api/v2/webhook_endpoints', {
  url: 'https://shop.example.com/webhooks/bitxpay',
  enabled_events: ['payment_link.completed', 'payment_link.expired'],
}, randomUUID());

console.log(endpoint.secret); // whsec_...
```

- Store `secret` in a safe place. You need it to check the signature of each event. Only this response shows it.
- The `url` must use HTTPS with a valid certificate, and must be reachable from the internet.
- The endpoint receives the events that happen after you create it, in the mode of the key that created it. Create one endpoint with a live key for live events, and one with a test key for test events.
- To receive all types, including types added later, send `["*"]` as `enabled_events`.
- An account can have 16 endpoints in each mode.

## Receive an event

BITXpay sends each event as an HTTPS `POST` request with these headers:

| Header | Value |
|---|---|
| `Content-Type` | `application/json; charset=utf-8` |
| `User-Agent` | `BitXPay-Webhooks/v2` |
| `BitXPay-Signature` | The time of sending and the signature, such as `t=1797166816,v1=120c4250...` |

The body is the event:

```json
{
  "id": "evt_3Lp5RwX2mKq7TzVn4HcY1b",
  "object": "event",
  "livemode": true,
  "created": 1797166816,
  "type": "payment_link.completed",
  "api_version": "v2",
  "data": {
    "object": {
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
    },
    "previous_attributes": {
      "status": "open",
      "payment_status": "unpaid",
      "completed_at": null
    }
  },
  "request": {
    "id": null,
    "idempotency_key": null
  }
}
```

- `data.object` is the object as it was right after the event.
- `data.previous_attributes` holds the fields that changed, with their old values. It is `null` when the event does not report a change.
- `request` names the API request that caused the event. Its fields are `null` when no request of yours caused it, for example when a payer pays.

Answer with any `2xx` status within 10 seconds. Every other answer counts as a failed delivery, redirects included. Do slow work, such as sending an email, after you answer.

## Verify the signature

Anyone can send a request to your URL. Check the `BitXPay-Signature` header before you trust an event:

```text
BitXPay-Signature: t=1797166816,v1=120c42506451ebc475e1c04c570df96512fe5ded0b9146ff21fe69871cc47bd8
```

1. Read `t` and every `v1` from the header. Ignore other fields.
2. Join `t`, a period (`.`) and the raw request body. Compute the HMAC-SHA256 of this text with the endpoint's `secret` as the key. Use the whole secret, with `whsec_`.
3. Compare the result, in lowercase hex, with each `v1`. One of them must be equal. Use a comparison that takes constant time.
4. Reject the event if `t` is more than five minutes from your clock. This stops a captured event from being sent again later.

Use the body exactly as it arrived. If your framework parses the JSON and you write it out again, the bytes differ and the check fails.

### Verify in Node.js

This example uses Express.

```js
import crypto from 'node:crypto';
import express from 'express';

function verifyEvent(body, header, secret, toleranceSeconds = 300) {
  const fields = (header ?? '').split(',').map((part) => part.trim().split('='));
  const t = fields.find(([key]) => key === 't')?.[1];
  const signatures = fields.filter(([key]) => key === 'v1').map(([, value]) => value);
  if (!t || signatures.length === 0) throw new Error('No signature');

  const expected = Buffer.from(
    crypto.createHmac('sha256', secret).update(`${t}.`).update(body).digest('hex'));
  const matches = signatures.some((value) => {
    const signature = Buffer.from(value);
    return signature.length === expected.length && crypto.timingSafeEqual(signature, expected);
  });
  if (!matches) throw new Error('Signature does not match');
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSeconds) throw new Error('Signature too old');
  return JSON.parse(body.toString('utf8'));
}

const app = express();

// express.raw keeps the body as it arrived.
app.post('/webhooks/bitxpay', express.raw({ type: 'application/json' }), (req, res) => {
  let event;
  try {
    event = verifyEvent(req.body, req.get('BitXPay-Signature'), process.env.BITXPAY_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(err.message);
  }
  if (event.type === 'payment_link.completed') {
    const link = event.data.object;
    // Fulfill the order with the number link.reference.
  }
  res.sendStatus(200);
});

app.listen(3000);
```

### Verify in Python

This example uses Flask.

```python
import hashlib
import hmac
import json
import os
import time

from flask import Flask, request


def verify_event(body, header, secret, tolerance=300):
    fields = [part.strip().split("=", 1) for part in (header or "").split(",") if "=" in part]
    t = next((value for key, value in fields if key == "t"), None)
    signatures = [value for key, value in fields if key == "v1"]
    if t is None or not signatures:
        raise ValueError("No signature")

    expected = hmac.new(secret.encode(), t.encode() + b"." + body, hashlib.sha256).hexdigest().encode()
    if not any(hmac.compare_digest(expected, value.encode()) for value in signatures):
        raise ValueError("Signature does not match")
    if abs(time.time() - int(t)) > tolerance:
        raise ValueError("Signature too old")
    return json.loads(body)


app = Flask(__name__)


@app.post("/webhooks/bitxpay")
def webhook():
    try:
        event = verify_event(request.get_data(), request.headers.get("BitXPay-Signature"),
                             os.environ["BITXPAY_WEBHOOK_SECRET"])
    except ValueError as err:
        return str(err), 400
    if event["type"] == "payment_link.completed":
        link = event["data"]["object"]
        # Fulfill the order with the number link["reference"].
    return "", 200
```

### Verify in PHP

This example needs no packages.

```php
<?php
function verify_event(string $body, string $header, string $secret, int $tolerance = 300): array
{
    $t = null;
    $signatures = [];
    foreach (explode(',', $header) as $part) {
        $field = explode('=', trim($part), 2);
        if (count($field) !== 2) {
            continue;
        }
        if ($field[0] === 't') {
            $t = $field[1];
        } elseif ($field[0] === 'v1') {
            $signatures[] = $field[1];
        }
    }
    if ($t === null || !$signatures) {
        throw new RuntimeException('No signature');
    }

    $expected = hash_hmac('sha256', $t . '.' . $body, $secret);
    $matches = false;
    foreach ($signatures as $signature) {
        $matches = hash_equals($expected, $signature) || $matches;
    }
    if (!$matches) {
        throw new RuntimeException('Signature does not match');
    }
    if (abs(time() - (int) $t) > $tolerance) {
        throw new RuntimeException('Signature too old');
    }
    return json_decode($body, true, 512, JSON_THROW_ON_ERROR);
}

try {
    $event = verify_event(
        file_get_contents('php://input'),
        $_SERVER['HTTP_BITXPAY_SIGNATURE'] ?? '',
        getenv('BITXPAY_WEBHOOK_SECRET'),
    );
} catch (RuntimeException | JsonException $e) {
    http_response_code(400);
    exit($e->getMessage());
}
if ($event['type'] === 'payment_link.completed') {
    $link = $event['data']['object'];
    // Fulfill the order with the number $link['reference'].
}
http_response_code(200);
```

### Check your verification code

Send these values to your code. The signature is right, but the time is old. So the examples above answer `Signature too old`. If your code says that the signature does not match, check that it uses the raw body and the whole secret.

| Input | Value |
|---|---|
| Secret | `whsec_6Rk2mT9xQv4LnB7pW3zYc8HdJ5fGs1aKe0NuXo2Vi7M` |
| Body | `{"id":"evt_3Lp5RwX2mKq7TzVn4HcY1b","object":"event"}` |
| `t` | `1797166816` |
| `v1` | `120c42506451ebc475e1c04c570df96512fe5ded0b9146ff21fe69871cc47bd8` |

## Retries

If a delivery fails, BITXpay sends the event again:

| Attempt | Time after the previous attempt |
|---|---|
| 1 | At once |
| 2 | 1 minute |
| 3 | 5 minutes |
| 4 | 30 minutes |
| 5, 6, 7, 8 | 1, 2, 4 and 8 hours |
| 9, 10, 11, 12 | 12 hours each |

That is 12 attempts in about two and a half days. Each attempt has the same event with the same `id`, and a new signature. After the last attempt BITXpay stops sending the event. If you disable or delete an endpoint, its open retries stop too.

## Catch up on missed events

Events stay available for 30 days, also when no endpoint received them. After a problem on your server, read the events since the last one you handled:

```js
const query = new URLSearchParams({ 'created[gte]': lastHandledTime, limit: '100' });
const events = await bitxpay('GET', `/api/v2/events?${query}`);
```

[Pagination](/v2/making-requests#pagination) shows how to read more than one page.

## Best practices

- **Handle each event once.** The same event can arrive twice, for example when your answer is lost. Store the ids of the events you have handled, and skip the ones you know.
- **Do not expect an order.** Events can arrive in a different order than they happened. Retrieve the object when you need its current state.
- **Answer first, then work.** Put the event in a queue, answer `200`, and do the work after that.
- **Choose the types you need.** Every extra type is extra traffic for your server.
- **Protect the secret.** If it leaks, create a new endpoint, move your code to the new secret, and delete the old endpoint.

## Receive webhooks on your computer

BITXpay cannot reach `localhost`, and refuses it as the `url` of an endpoint. Use a tunnel, such as ngrok or Cloudflare Tunnel. It gives your computer a public HTTPS address:

1. Start your server, then start a tunnel to its port, for example `ngrok http 3000`.
2. Create a webhook endpoint with the address of the tunnel and your path, such as `https://your-tunnel.example/webhooks/bitxpay`. Store its `secret`.
3. Cause an event. With a test key, [simulate a payment](/v2/reference/test-helpers#simulate-a-payment). With a live key, create a payment link and [expire it](/v2/reference/payment-links#expire-a-payment-link). This sends `payment_link.created` and `payment_link.expired`, and moves no funds.

When the tunnel gets a new address, update the `url` of the endpoint. Its `secret` stays the same.

Without a tunnel, read the same events with [`GET /events`](/v2/reference/events#list-events).

## Webhooks from the dashboard

The webhooks you add in the dashboard, under **Integrations** and then **Webhooks**, belong to API v1. They are separate from the webhook endpoints of this API, and each kind has its own key:

| | Webhook endpoint (v2) | Dashboard webhook (v1) |
|---|---|---|
| Created | With `POST /api/v2/webhook_endpoints` | In the dashboard |
| Key | The endpoint's own `secret`, `whsec_...` | The **Webhook Validation Key**, one key for all v1 webhooks |
| Where you find the key | Only in the response that creates the endpoint | In the dashboard, at any time |
| Signature header | `BitXPay-Signature` | `X-Webhook-Signature` |
| Signed text | `t`, a period and the raw body | The raw body |

The key of one kind never verifies the other kind. If your server receives both, look at the signature header to tell them apart.
