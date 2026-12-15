---
title: "Go-live checklist"
description: "What to check before you accept real payments with the BITXpay Merchant API v2."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Go-live checklist

**Keys**

- The production server uses a key from the production dashboard.
- The private key is in a secret manager or an environment variable, not in your code.
- `BITXPAY_API_URL` is `https://api.bitxpay.com`.
- The server's clock is synchronized.

**Payments**

- Every create request has its own idempotency key, and a retry uses the same key.
- You fulfill an order only when the link's `status` is `complete`, and only once.
- You compare the link's `amount`, `currency` and `reference` with your order.
- You know what to do with links that are `expired` with `partially_paid`.

**Webhooks**

- A live webhook endpoint exists in production, and its `secret` is on your server.
- Your code verifies every signature, and answers within 10 seconds.
- Your code ignores event types it does not know.

**Errors**

- Your code retries `5xx`, `429` and lost connections, and does not retry other errors.
- Your logs contain the `request_id` of failed requests.
