---
title: "Errors"
description: "How the BITXpay Merchant API v2 reports errors, what each error code means, and when to send a request again."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Errors

## Error format

`4xx` means that something in the request must change before it can succeed. `5xx` means that BITXpay could not complete the request, and you can send it again. Every error has the same form:

```json
{
  "error": {
    "type": "invalid_request_error",
    "code": "parameter_invalid",
    "param": "amount",
    "message": "amount must be a positive decimal string with at most 2 decimal places for usd, such as \"49.00\".",
    "doc_url": "https://api.bitxpay.com/docs/v2#errors-parameter_invalid",
    "request_id": "req_7Kd2WmQ9xLz4TnRb"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `type` | string | The kind of error. |
| `code` | string | The exact reason. Codes do not change, so use them in your code. New codes can be added. |
| `param` | string or null | The parameter that caused the error. |
| `message` | string | An explanation for developers. Its text can change, so do not read it in your code. |
| `doc_url` | string | A link to the description of this error. |
| `request_id` | string | The id of the request. |

## Error types

| Type | Status | Meaning |
|---|---|---|
| `invalid_request_error` | 400, 404 | The request has a wrong parameter, or names an object that does not exist. |
| `authentication_error` | 401 | The key, the timestamp or the signature is wrong. |
| `permission_error` | 403 | The key or the account may not make this request. |
| `idempotency_error` | 400, 409 | The idempotency key is missing, or was used for another request. |
| `rate_limit_error` | 429 | The key made too many requests. |
| `api_error` | 500, 503 | BITXpay could not complete the request. |

## Error codes

| Code | Status | Meaning |
|---|---|---|
| `parameter_missing` | 400 | A required parameter is missing. |
| `parameter_invalid` | 400 | A parameter has a wrong value. The message says what is expected. |
| `parameter_unknown` | 400 | The endpoint does not have this parameter. |
| `body_invalid` | 400 | The body is not a JSON object, or its `Content-Type` is not `application/json`. |
| `url_unrecognized` | 404 | No endpoint has this method and path. |
| `resource_missing` | 404, 400 | The object does not exist, or belongs to another account or mode. The status is 404 when the URL names the object, and 400 when a parameter does, such as `customer`. |
| `resource_already_exists` | 400 | Another object already has this unique value, such as a customer's `reference`. |
| `payment_link_not_open` | 400 | The payment link is complete or expired, or has not started yet. |
| `payment_link_not_editable` | 400 | The payment link can no longer change in this way, because a payment has reached it or it was deleted in the dashboard. |
| `subscription_not_cancelable` | 400 | The subscription has already ended. |
| `customer_email_required` | 400 | The customer needs an email address for this request. |
| `testmode_unsupported` | 400 | Plans, subscriptions and charges do not work with test keys. |
| `livemode_unsupported` | 400 | Test helpers do not work with live keys. |
| `webhook_endpoint_limit_reached` | 400 | The account already has 16 webhook endpoints in this mode. |
| `idempotency_key_missing` | 400 | A create request has no `Idempotency-Key` header. |
| `idempotency_key_invalid` | 400 | The key is longer than 255 characters, or has characters other than visible ASCII. |
| `idempotency_key_reused` | 400 | The key was already used for a different request. |
| `idempotency_key_in_use` | 409 | A request with the same key is still running. |
| `api_key_invalid` | 401 | The API key is missing, unknown or removed. |
| `api_key_expired` | 401 | The API key has expired. |
| `timestamp_invalid` | 401 | The timestamp is missing or has the wrong format. |
| `timestamp_out_of_range` | 401 | The timestamp is more than five minutes from BITXpay's clock. |
| `signature_invalid` | 401 | The signature is missing or does not match the request. |
| `insufficient_scope` | 403 | The API key does not have the scope this request needs. |
| `account_inactive` | 403 | The account cannot use the API. |
| `rate_limited` | 429 | The API key made too many requests. |
| `internal_error` | 500 | Something went wrong at BITXpay. Retry, and contact support if it happens again. |
| `service_unavailable` | 503 | A service the request needs is not available right now. Retry after the time in `Retry-After`. |

## Handle errors and retry

| Answer | What to do |
|---|---|
| No answer, or `5xx` | Send the request again with the same idempotency key. Wait longer before each attempt. |
| `429` | Wait for the time in `Retry-After`, then send it again. |
| `409` with `idempotency_key_in_use` | Wait a second, then send it again with the same key. |
| Any other `4xx` | Do not retry. Correct the request first. |

Sign each attempt again, because the timestamp must be fresh. The helper does this each time you call it:

```js
import { setTimeout as sleep } from 'node:timers/promises';
import { bitxpay, BitxpayError } from './bitxpay.mjs';

export async function bitxpayWithRetries(method, path, body, idempotencyKey) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await bitxpay(method, path, body, idempotencyKey);
    } catch (err) {
      const canRetry = !(err instanceof BitxpayError) // no answer arrived
        || err.status >= 500
        || err.status === 429
        || err.code === 'idempotency_key_in_use';
      if (!canRetry || attempt === 5) throw err;
      await sleep(err.retryAfter ? err.retryAfter * 1000 : 500 * 2 ** attempt);
    }
  }
}
```

Use `err.code` to react to a specific problem:

```js
try {
  await bitxpay('POST', `/api/v2/payment_links/${link.id}/expire`);
} catch (err) {
  if (err.code !== 'payment_link_not_open') throw err;
  // The link was paid or had expired already. Read its current status.
}
```
