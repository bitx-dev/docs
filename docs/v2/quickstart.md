---
title: "Quickstart"
description: "This guide takes you from a new API key to a paid payment link. The examples use Node.js 18 or later and need no packages."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Quickstart

This guide takes you from a new API key to a paid payment link. The examples use Node.js 18 or later and need no packages. The same helper exists for [Python](/v2/authentication#signing-helper) and [PHP](/v2/authentication#signing-helper).

## Step 1: Create an API key

Create a key in the dashboard, as described in [Create an API key](/v2/authentication#create-an-api-key). Then set three environment variables on your server:

```sh
export BITXPAY_API_URL="https://sandboxapi.bitxpay.com"
export BITXPAY_KEY_ID="btxm_3f9a0c51d2e7"
export BITXPAY_PRIVATE_KEY="Ed25519:MC4CAQAwBQYDK2VwBCIEI..."
```

## Step 2: Check that your key works

Every request must be signed. Copy the Node.js [signing helper](/v2/authentication#signing-helper) into a file named `bitxpay.mjs`. It signs a request, sends it and returns the answer. Then read your account:

```js
import { bitxpay } from './bitxpay.mjs';

const account = await bitxpay('GET', '/api/v2/account');
console.log(`Connected to ${account.profile.display_name}`);
```

If this fails, see [Authentication errors](/v2/authentication#authentication-errors).

## Step 3: Create a payment link

```js
import { randomUUID } from 'node:crypto';

const link = await bitxpay('POST', '/api/v2/payment_links', {
  amount: '49.00',
  currency: 'usd',
  name: 'Order 10042',
  reference: 'ORDER-10042',
}, randomUUID());

console.log(link.id, link.url);
```

- `reference` is your own order number. You get it back in every response and event.
- The last argument is the [idempotency key](/v2/making-requests#idempotent-requests), which every create request needs. If the request fails on the way, send it again with the same key. You then get the same payment link back instead of a second one.

## Step 4: Send the payer to the payment page

Redirect the payer to `link.url`. On that page they choose a network and an asset, and pay from their wallet.

The payment page does not send the payer back to your site yet. Show the result on your own site instead: wait for the event in the next step, or retrieve the link.

## Step 5: Receive the result

Create a [webhook endpoint](/v2/reference/webhook-endpoints#create-a-webhook-endpoint) once, for all your payment links:

```js
const endpoint = await bitxpay('POST', '/api/v2/webhook_endpoints', {
  url: 'https://shop.example.com/webhooks/bitxpay',
  enabled_events: ['payment_link.completed', 'payment_link.expired'],
}, randomUUID());

// Store endpoint.secret now. No other response shows it.
```

BITXpay then sends your URL a `payment_link.completed` event each time a link is paid. [Verify its signature](/v2/webhooks#verify-the-signature), find your order by `data.object.reference`, and fulfill it.

You can also retrieve the link at any time. It is paid when its `status` is `complete`:

```js
const current = await bitxpay('GET', `/api/v2/payment_links/${link.id}`);
console.log(current.status, current.payment_status);
```

## Step 6: Pay the link

With a **test key**, simulate the payment. No funds move:

```js
await bitxpay('POST', `/api/v2/test_helpers/payment_links/${link.id}/simulate_payment`, {
  outcome: 'paid',
});
```

With a **live key**, open `link.url` and pay from a wallet. This moves real funds, so use a small amount.

## Step 7: Go live

Create a key and a webhook endpoint in the production environment, then change the three environment variables on your server. Your code stays the same. Work through the [go-live checklist](/v2/go-live-checklist) first.
