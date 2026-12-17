# BITXpay Merchant API v2

The BITXpay Merchant API lets your server accept crypto payments. Create payment links and subscriptions, follow their payments, and receive a signed event each time something happens.

This document has two parts. The guides explain the integration step by step. The [API reference](#api-reference) describes every endpoint, object and field.

| Item | Details |
|---|---|
| API version | v2 |
| Production | `https://api.bitxpay.com/api/v2` |
| Sandbox | `https://sandboxapi.bitxpay.com/api/v2` |
| Format | JSON over HTTPS |
| Authentication | An API key and an Ed25519 signature on every request |
| Interactive reference | [api.bitxpay.com/docs/v2](https://api.bitxpay.com/docs/v2) |
| OpenAPI 3.1 file | [api.bitxpay.com/docs/v2/openapi.json](https://api.bitxpay.com/docs/v2/openapi.json) |
| Support | [support@bitxpay.com](mailto:support@bitxpay.com) |

## Contents

| Section | Topics |
|---|---|
| **[Overview](#overview)** | [What you can build](#what-you-can-build), [How a payment works](#how-a-payment-works), [Objects](#objects), [Environments](#environments), [Conventions](#conventions) |
| **[Quickstart](#quickstart)** | From a new API key to a paid payment link, in seven steps |
| **[Authentication](#authentication)** | [Create an API key](#create-an-api-key), [Live and test keys](#live-and-test-keys), [Scopes](#scopes), [Sign a request](#sign-a-request), [Signing helper](#signing-helper), [Check your signing code](#check-your-signing-code), [Keep your keys safe](#keep-your-keys-safe), [Authentication errors](#authentication-errors) |
| **[Making requests](#making-requests)** | [Request and response format](#request-and-response-format), [Idempotent requests](#idempotent-requests), [Pagination](#pagination), [Expand related objects](#expand-related-objects), [Metadata](#metadata), [Rate limits](#rate-limits), [Request ids](#request-ids), [Versioning](#versioning) |
| **[Errors](#errors)** | [Error format](#error-format), [Error types](#error-types), [Error codes](#error-codes), [Handle errors and retry](#handle-errors-and-retry) |
| **[Accept payments with payment links](#accept-payments-with-payment-links)** | [Create a link for each order](#create-a-link-for-each-order), [Follow the status of a link](#follow-the-status-of-a-link), [Fulfill an order](#fulfill-an-order), [Partial payments and overpayments](#partial-payments-and-overpayments), [Change or close a link](#change-or-close-a-link) |
| **[Sell subscriptions](#sell-subscriptions)** | [How a subscription works](#how-a-subscription-works), [Start a subscription](#start-a-subscription), [Follow the status of a subscription](#follow-the-status-of-a-subscription), [When a charge fails](#when-a-charge-fails), [Cancel or replace a subscription](#cancel-or-replace-a-subscription) |
| **[Webhooks](#webhooks)** | [Event types](#event-types), [Set up a webhook endpoint](#set-up-a-webhook-endpoint), [Receive an event](#receive-an-event), [Verify the signature](#verify-the-signature), [Retries](#retries), [Catch up on missed events](#catch-up-on-missed-events), [Best practices](#best-practices), [Receive webhooks on your computer](#receive-webhooks-on-your-computer), [Webhooks from the dashboard](#webhooks-from-the-dashboard) |
| **[Testing](#testing)** | [Test mode](#test-mode), [The sandbox](#the-sandbox), [API console](#api-console), [What to test](#what-to-test) |
| **[Go-live checklist](#go-live-checklist)** | What to check before you accept real payments |
| **[API reference](#api-reference)** | [All endpoints](#all-endpoints), [Common errors](#common-errors), [Account](#account), [Currencies](#currencies), [Networks](#networks), [Customers](#customers), [Payment links](#payment-links), [Payments](#payments), [Plans](#plans), [Subscriptions](#subscriptions), [Charges](#charges), [Events](#events), [Webhook endpoints](#webhook-endpoints), [Test helpers](#test-helpers) |
| **[Migrate from API v1](#migrate-from-api-v1)** | [What changes in every request](#what-changes-in-every-request), [Payment links in v1 and v2](#payment-links-in-v1-and-v2), [Subscriptions in v1 and v2](#subscriptions-in-v1-and-v2), [Move your webhooks](#move-your-webhooks) |
| **[Support](#support)** | How to reach us |

## Overview

### What you can build

- **One-time payments.** Create a [payment link](#payment-links) for an amount and send the payer to its page. BITXpay hosts the page, where the payer chooses a network and an asset and pays from their wallet.
- **Recurring payments.** Create a [subscription](#subscriptions) to one of your plans. The customer authorizes it once from their wallet, and BITXpay collects the payment for each billing period.
- **Automatic updates.** Register a [webhook endpoint](#webhook-endpoints). BITXpay sends it a signed event when a payment arrives, a charge fails or a subscription ends.

The API is a REST API: your server sends JSON requests and reads JSON responses. Call it only from your server. A browser or a mobile app would expose your private key.

### How a payment works

```text
 Your server                         BITXpay                        Payer
      |                                 |                             |
      |  1. POST /payment_links         |                             |
      |-------------------------------->|                             |
      |  2. The link, with its url      |                             |
      |<--------------------------------|                             |
      |                                 |                             |
      |  3. Send the payer to the url   |                             |
      |-------------------------------------------------------------->|
      |                                 |  4. Pays on the page        |
      |                                 |<----------------------------|
      |  5. payment_link.completed      |                             |
      |<--------------------------------|                             |
      |                                 |                             |
      |  6. Fulfill the order           |                             |
```

### Objects

| Object | What it is | Id prefix |
|---|---|---|
| [Account](#account) | Your merchant account. | `acct_` |
| [Customer](#customers) | A person or business you take payments from. | `cus_` |
| [Payment link](#payment-links) | A request for one amount, with its own payment page. | `plink_` |
| [Payment](#payments) | One transfer a payer made to a payment link. | `py_` |
| [Plan](#plans) | What a subscription charges, and how often. You create plans in the dashboard. | `plan_` |
| [Subscription](#subscriptions) | A customer's subscription to a plan, from checkout to its end. | `sub_` |
| [Charge](#charges) | One attempt to collect a subscription's payment. | `ch_` |
| [Event](#events) | A record of something that happened to one of your objects. | `evt_` |
| [Webhook endpoint](#webhook-endpoints) | A URL of yours that BITXpay sends events to. | `we_` |

### Environments

BITXpay has two environments. Each has its own dashboard, accounts, API keys and data.

| | Production | Sandbox |
|---|---|---|
| API | `https://api.bitxpay.com/api/v2` | `https://sandboxapi.bitxpay.com/api/v2` |
| Dashboard | [app.bitxpay.com](https://app.bitxpay.com) | [sandbox.bitxpay.com](https://sandbox.bitxpay.com) |
| Purpose | Your real business | Building and trying your integration |

A key works only in the environment whose dashboard created it.

> **Warning:** The sandbox does not simulate payments. A payment made there with a live key is a real transaction on the network the payer chose. Only a test key simulates payments. Read [Testing](#testing) before you make your first payment.

### Conventions

| Topic | Rule |
|---|---|
| Ids | Every object has a string `id`. Its prefix names the object's type, such as `plink_7Rw2NcX5kHq9TzLm3BvJ6s` for a payment link. Store ids as strings of up to 255 characters. |
| Object types | Every object has an `object` field that names its type, such as `"payment_link"`. Lists are objects too: `"list"`. |
| Times | Unix timestamps in seconds, such as `1797163200`. Their fields are named `created` or end in `_at`, with a few exceptions such as `trial_end`. |
| Amounts | Decimal strings, such as `"49.00"`. Do not convert them to floating-point numbers: some assets have 18 decimals. |
| Currencies and assets | Lowercase codes, such as `usd` and `usdc`. |
| Empty values | Responses always contain every field. A field without a value is `null`. |
| Fixed values | Fields such as `status` hold lowercase `snake_case` values. New values can be added, so handle values you do not know. |
| Unknown parameters | The API rejects them with `parameter_unknown`, so a typing mistake never passes silently. |

## Quickstart

This guide takes you from a new API key to a paid payment link. The examples use Node.js 18 or later and need no packages. The same helper exists for [Python](#signing-helper) and [PHP](#signing-helper).

### Step 1: Create an API key

Create a key in the dashboard, as described in [Create an API key](#create-an-api-key). Then set three environment variables on your server:

```sh
export BITXPAY_API_URL="https://sandboxapi.bitxpay.com"
export BITXPAY_KEY_ID="btxm_3f9a0c51d2e7"
export BITXPAY_PRIVATE_KEY="Ed25519:MC4CAQAwBQYDK2VwBCIEI..."
```

### Step 2: Check that your key works

Every request must be signed. Copy the Node.js [signing helper](#signing-helper) into a file named `bitxpay.mjs`. It signs a request, sends it and returns the answer. Then read your account:

```js
import { bitxpay } from './bitxpay.mjs';

const account = await bitxpay('GET', '/api/v2/account');
console.log(`Connected to ${account.profile.display_name}`);
```

If this fails, see [Authentication errors](#authentication-errors).

### Step 3: Create a payment link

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
- The last argument is the [idempotency key](#idempotent-requests), which every create request needs. If the request fails on the way, send it again with the same key. You then get the same payment link back instead of a second one.

### Step 4: Send the payer to the payment page

Redirect the payer to `link.url`. On that page they choose a network and an asset, and pay from their wallet.

The payment page does not send the payer back to your site yet. Show the result on your own site instead: wait for the event in the next step, or retrieve the link.

### Step 5: Receive the result

Create a [webhook endpoint](#create-a-webhook-endpoint) once, for all your payment links:

```js
const endpoint = await bitxpay('POST', '/api/v2/webhook_endpoints', {
  url: 'https://shop.example.com/webhooks/bitxpay',
  enabled_events: ['payment_link.completed', 'payment_link.expired'],
}, randomUUID());

// Store endpoint.secret now. No other response shows it.
```

BITXpay then sends your URL a `payment_link.completed` event each time a link is paid. [Verify its signature](#verify-the-signature), find your order by `data.object.reference`, and fulfill it.

You can also retrieve the link at any time. It is paid when its `status` is `complete`:

```js
const current = await bitxpay('GET', `/api/v2/payment_links/${link.id}`);
console.log(current.status, current.payment_status);
```

### Step 6: Pay the link

With a **test key**, simulate the payment. No funds move:

```js
await bitxpay('POST', `/api/v2/test_helpers/payment_links/${link.id}/simulate_payment`, {
  outcome: 'paid',
});
```

With a **live key**, open `link.url` and pay from a wallet. This moves real funds, so use a small amount.

### Step 7: Go live

Create a key and a webhook endpoint in the production environment, then change the three environment variables on your server. Your code stays the same. Work through the [go-live checklist](#go-live-checklist) first.

## Authentication

Every request carries the id of your API key and a signature made with the key's private key. BITXpay keeps only the matching public key, so nobody else can sign requests for your account.

### Create an API key

1. Sign in to the dashboard of the environment you want to use: [sandbox](https://sandbox.bitxpay.com) or [production](https://app.bitxpay.com).
2. Open **Integrations**, then **API Keys**.
3. Select **Create API Key**, enter a name and select **Generate Keys**.
4. Copy or download the private key, and store it as a secret on your server.

You now have two values:

| Value | Looks like | Notes |
|---|---|---|
| Key id | `btxm_3f9a0c51d2e7` | Names the key. It is not secret. The list of keys shows it in the **API Key** column. |
| Private key | `Ed25519:MC4CAQAwBQYDK2VwBCIEI...` | Signs your requests. The dashboard shows it only once, and BITXpay cannot recover it. |

A key created in the dashboard is a live key, has every [scope](#scopes) and does not expire. An account can have up to three keys. To get a higher limit, contact support.

### Live and test keys

Every key has a mode, which cannot change:

| | Live key | Test key |
|---|---|---|
| Payments | Real transactions with real funds | Simulated. No funds move. |
| Objects it works on | Live objects, with `"livemode": true` | Test objects, with `"livemode": false` |
| Customers, payment links, events, webhook endpoints | Yes | Yes |
| Plans, subscriptions, charges | Yes | No: `testmode_unsupported` |
| [Test helpers](#test-helpers) | No: `livemode_unsupported` | Yes |
| [Rate limit](#rate-limits) | 100 requests per second | 25 requests per second |

Live and test objects are separate. A test key never sees a live object, and a live key never sees a test object.

The mode belongs to the key, not to the environment. An object created in the sandbox with a live key has `"livemode": true`.

> **Note:** The dashboard creates live keys only. It does not offer test keys yet.

### Scopes

Scopes limit what a key can do. A request outside the key's scopes fails with `insufficient_scope`, and the message names the missing scope.

| Scope | Allows |
|---|---|
| `customer:read` | Retrieve and list customers. |
| `customer:write` | Create, update and delete customers. |
| `payment_link:read` | Retrieve and list payment links, and list their payments. |
| `payment_link:write` | Create, update and expire payment links, and simulate payments in test mode. |
| `subscription:read` | Retrieve and list plans, subscriptions and charges. |
| `subscription:write` | Create, update and cancel subscriptions. |
| `event:read` | Retrieve and list events. |
| `webhook:read` | Retrieve and list webhook endpoints. |
| `webhook:write` | Create, update and delete webhook endpoints. |

Reading the account, the currencies and the networks needs no scope. The [endpoint list](#all-endpoints) shows the scope of each endpoint.

### Sign a request

Send three headers with every request:

| Header | Value |
|---|---|
| `X-API-Key` | The key id. |
| `X-API-Timestamp` | The current time in RFC 3339 format, such as `2026-01-15T09:30:00Z`. It must be within five minutes of BITXpay's clock. |
| `X-API-Signature` | The base64 Ed25519 signature of the canonical request. |

The **canonical request** is a text of six lines, joined with a newline (`\n`) and without a newline at the end:

```text
v2
METHOD
PATH_AND_QUERY
TIMESTAMP
IDEMPOTENCY_KEY
BODY_HASH
```

| Line | Value |
|---|---|
| `v2` | The fixed text `v2`. |
| `METHOD` | `GET`, `POST` or `DELETE`, in uppercase. |
| `PATH_AND_QUERY` | The path and query string exactly as you send them, such as `/api/v2/payment_links?limit=3`. |
| `TIMESTAMP` | The value of `X-API-Timestamp`. |
| `IDEMPOTENCY_KEY` | The value of the `Idempotency-Key` header, or an empty line if you do not send one. |
| `BODY_HASH` | The SHA-256 of the request body, in lowercase hex. For a request without a body, hash the empty string: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`. |

Two mistakes cause most signature errors:

- **The body changed after signing.** Create the JSON text once, then sign and send that same text.
- **The HTTP client changed the URL.** Some clients replace `[` with `%5B` in the query string. Sign the URL as the client sends it. The helpers below do this.

The signature covers the whole request, so nobody can change it on the way. The timestamp stops a captured request from being used again later.

### Signing helper

Copy the helper for your language. It takes the method, the path, the body and the idempotency key. It returns the object in the response, or throws an error with the API's error code. All examples in this document use it.

#### Node.js

Node.js 18 or later, without packages.

```js
// bitxpay.mjs
import crypto from 'node:crypto';

const API_URL = process.env.BITXPAY_API_URL ?? 'https://api.bitxpay.com';
const KEY_ID = process.env.BITXPAY_KEY_ID;
const PRIVATE_KEY = crypto.createPrivateKey({
  key: Buffer.from(process.env.BITXPAY_PRIVATE_KEY.replace(/^Ed25519:/, ''), 'base64'),
  format: 'der',
  type: 'pkcs8',
});

// The error the API answered with. Its code says what went wrong.
export class BitxpayError extends Error {
  constructor(response, error = {}) {
    super(error.message ?? `HTTP ${response.status}`);
    this.name = 'BitxpayError';
    this.status = response.status;
    this.type = error.type;
    this.code = error.code;
    this.param = error.param;
    this.requestId = error.request_id;
    this.retryAfter = Number(response.headers.get('Retry-After')) || null;
  }
}

// Signs a request, sends it and returns the object in the response.
export async function bitxpay(method, path, body, idempotencyKey = '') {
  const url = new URL(path, API_URL);
  const payload = body === undefined ? '' : JSON.stringify(body);
  const timestamp = new Date().toISOString();
  const canonicalRequest = [
    'v2',
    method,
    url.pathname + url.search,
    timestamp,
    idempotencyKey,
    crypto.createHash('sha256').update(payload).digest('hex'),
  ].join('\n');

  const headers = {
    'X-API-Key': KEY_ID,
    'X-API-Timestamp': timestamp,
    'X-API-Signature': crypto.sign(null, Buffer.from(canonicalRequest), PRIVATE_KEY).toString('base64'),
  };
  if (payload) headers['Content-Type'] = 'application/json';
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const response = await fetch(url, { method, headers, body: payload || undefined });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new BitxpayError(response, result.error);
  return result;
}
```

#### Python

Python 3.9 or later, with the `requests` and `cryptography` packages.

```python
# bitxpay.py
import base64
import hashlib
import json
import os
from datetime import datetime, timezone

import requests
from cryptography.hazmat.primitives.serialization import load_der_private_key

API_URL = os.environ.get("BITXPAY_API_URL", "https://api.bitxpay.com")
KEY_ID = os.environ["BITXPAY_KEY_ID"]
PRIVATE_KEY = load_der_private_key(
    base64.b64decode(os.environ["BITXPAY_PRIVATE_KEY"].removeprefix("Ed25519:")), password=None)


class BitxpayError(Exception):
    """The error the API answered with. Its code says what went wrong."""

    def __init__(self, status, error):
        super().__init__(error.get("message", f"HTTP {status}"))
        self.status = status
        self.type = error.get("type")
        self.code = error.get("code")
        self.param = error.get("param")
        self.request_id = error.get("request_id")


def bitxpay(method, path, body=None, idempotency_key=""):
    """Signs a request, sends it and returns the object in the response."""
    payload = b"" if body is None else json.dumps(body).encode()
    request = requests.Request(method, API_URL + path, data=payload).prepare()
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    canonical_request = "\n".join([
        "v2",
        method,
        request.path_url,  # the path and query exactly as requests sends them
        timestamp,
        idempotency_key,
        hashlib.sha256(payload).hexdigest(),
    ])
    signature = PRIVATE_KEY.sign(canonical_request.encode())
    request.headers["X-API-Key"] = KEY_ID
    request.headers["X-API-Timestamp"] = timestamp
    request.headers["X-API-Signature"] = base64.b64encode(signature).decode()
    if payload:
        request.headers["Content-Type"] = "application/json"
    if idempotency_key:
        request.headers["Idempotency-Key"] = idempotency_key

    with requests.Session() as session:
        response = session.send(request, timeout=30)
    try:
        result = response.json()
    except ValueError:
        result = {}
    if not response.ok:
        error = result.get("error")
        raise BitxpayError(response.status_code, error if isinstance(error, dict) else {})
    return result
```

#### PHP

PHP 8.1 or later, with the `curl` and `sodium` extensions.

```php
<?php
// bitxpay.php

// The error the API answered with. Its errorCode says what went wrong.
class BitxpayError extends RuntimeException
{
    public readonly ?string $errorCode;
    public readonly ?string $param;
    public readonly ?string $requestId;

    public function __construct(public readonly int $status, array $error)
    {
        parent::__construct($error['message'] ?? "HTTP $status");
        $this->errorCode = $error['code'] ?? null;
        $this->param = $error['param'] ?? null;
        $this->requestId = $error['request_id'] ?? null;
    }
}

// Signs a request, sends it and returns the object in the response.
function bitxpay(string $method, string $path, ?array $body = null, string $idempotencyKey = ''): array
{
    // The last 32 bytes of the PKCS#8 key are the Ed25519 seed.
    $der = base64_decode(preg_replace('/^Ed25519:/', '', getenv('BITXPAY_PRIVATE_KEY')));
    $secretKey = sodium_crypto_sign_secretkey(sodium_crypto_sign_seed_keypair(substr($der, -32)));

    $payload = $body ? json_encode($body, JSON_THROW_ON_ERROR) : '';
    $timestamp = gmdate('Y-m-d\TH:i:s\Z');
    $canonicalRequest = implode("\n", [
        'v2',
        $method,
        $path,
        $timestamp,
        $idempotencyKey,
        hash('sha256', $payload),
    ]);

    $headers = [
        'X-API-Key: ' . getenv('BITXPAY_KEY_ID'),
        'X-API-Timestamp: ' . $timestamp,
        'X-API-Signature: ' . base64_encode(sodium_crypto_sign_detached($canonicalRequest, $secretKey)),
    ];
    if ($payload !== '') {
        $headers[] = 'Content-Type: application/json';
    }
    if ($idempotencyKey !== '') {
        $headers[] = 'Idempotency-Key: ' . $idempotencyKey;
    }

    $curl = curl_init((getenv('BITXPAY_API_URL') ?: 'https://api.bitxpay.com') . $path);
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
    ]);
    if ($payload !== '') {
        curl_setopt($curl, CURLOPT_POSTFIELDS, $payload);
    }
    $response = curl_exec($curl);
    if ($response === false) {
        throw new RuntimeException(curl_error($curl));
    }
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $result = json_decode($response, true) ?? [];
    if ($status >= 400) {
        $error = $result['error'] ?? null;
        throw new BitxpayError($status, is_array($error) ? $error : []);
    }
    return $result;
}
```

#### Shell

Useful for a quick check from a terminal. It needs `curl` and OpenSSL 3.

```sh
# Usage: bitxpay METHOD PATH [BODY] [IDEMPOTENCY_KEY]
bitxpay() {
  dir=$(mktemp -d)
  printf '%s' "$BITXPAY_PRIVATE_KEY" | sed 's/^Ed25519://' | openssl base64 -d -A > "$dir/key.der"
  timestamp=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  body_hash=$(printf '%s' "$3" | openssl dgst -sha256 -r | cut -d' ' -f1)
  printf 'v2\n%s\n%s\n%s\n%s\n%s' "$1" "$2" "$timestamp" "$4" "$body_hash" > "$dir/request"
  signature=$(openssl pkeyutl -sign -rawin -inkey "$dir/key.der" -keyform DER -in "$dir/request" | openssl base64 -A)
  rm -r "$dir"
  curl --silent --show-error --globoff --request "$1" "$BITXPAY_API_URL$2" \
    --header "X-API-Key: $BITXPAY_KEY_ID" \
    --header "X-API-Timestamp: $timestamp" \
    --header "X-API-Signature: $signature" \
    --header "Idempotency-Key: $4" \
    --header "Content-Type: application/json" \
    --data-binary "$3"
}

bitxpay GET /api/v2/account
```

### Check your signing code

If you write your own signing code, check it with these values. Ed25519 always gives the same signature for the same key and text, so your result must match exactly.

| Input | Value |
|---|---|
| Private key | `Ed25519:MC4CAQAwBQYDK2VwBCIEIJ1hsZ3v/VpguoRK9JLsLMREScVpezJpGXA7rAMcrn9g` |
| Method | `POST` |
| Path | `/api/v2/payment_links` |
| Timestamp | `2026-01-15T09:30:00Z` |
| Idempotency key | `6f1c2b9e-4d3a-4f7e-9b1a-2c8d5e7f9a10` |
| Body | `{"amount":"49.00","currency":"usd","name":"Order 10042"}` |

The canonical request:

```text
v2
POST
/api/v2/payment_links
2026-01-15T09:30:00Z
6f1c2b9e-4d3a-4f7e-9b1a-2c8d5e7f9a10
e4fc3984e7b07973cc7f79306ae66f90e22fdc014aa27dd6e7f6fb8d50fa5599
```

The signature:

```text
AG00nRYBD0dsixi9x+9tbg//lqmG1Ad6euu12HyrkFeKm6zEx7vw/Tc9A++EAoyVIU64okn9kEK35ugM9cJpBg==
```

> **Warning:** This private key is public. Use it only for this check.

### Keep your keys safe

- Store the private key in a secret manager or an environment variable. Never commit it to a repository, log it or send it in a message.
- Use the key only on your server, never in a web page or a mobile app.
- Use a different key for each system, so you can replace one without stopping the others.
- To replace a key, create a new one, move your server to it, then remove the old key on the **API Keys** page. A removed key stops working at once.

### Authentication errors

| Status | Code | What to do |
|---|---|---|
| 401 | `api_key_invalid` | `X-API-Key` is missing, unknown or removed. Check the key id, and that the key belongs to the environment you call. |
| 401 | `api_key_expired` | The key has passed its expiry date. Create a new key. |
| 401 | `timestamp_invalid` | `X-API-Timestamp` is missing or is not in RFC 3339 format. |
| 401 | `timestamp_out_of_range` | The timestamp is more than five minutes from BITXpay's clock. Sign each request just before you send it, and synchronize your server's clock. |
| 401 | `signature_invalid` | The signature is missing or does not match. [Check your signing code](#check-your-signing-code). |
| 401 | No code in the response | The path is wrong. Compare it with the [list of endpoints](#all-endpoints). |
| 403 | `insufficient_scope` | The key does not have the scope the request needs. Create a new key in the dashboard: it has every scope. |
| 403 | `account_inactive` | The account cannot use the API. Contact support. |

## Making requests

### Request and response format

- `GET` reads, `POST` creates or updates, and `DELETE` deletes.
- Send request bodies as a JSON object with `Content-Type: application/json`.
- A successful request answers `200`, create requests included. The response body is the object itself, without a wrapper around it.
- A failed request answers `4xx` or `5xx` with an [error object](#error-format).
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

### Idempotent requests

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

A key has 1 to 255 visible ASCII characters. Keys of live and test mode are separate. The key is part of the [signature](#sign-a-request).

### Pagination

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

### Expand related objects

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

### Metadata

Customers, payment links, subscriptions and webhook endpoints have a `metadata` field for your own data, such as an id from your system. BITXpay does not use it. It returns your data with the object and in its events.

```json
{ "metadata": { "cart_id": "c_5521", "sales_channel": "web" } }
```

- An object can have up to 50 keys. A key has up to 40 characters and no square brackets. A value is a string of up to 500 characters.
- An update changes only the keys you send. To delete a key, send an empty string: `{"metadata": {"cart_id": ""}}`. To delete all keys, send `{"metadata": null}`.
- Do not store passwords, card numbers or other sensitive data in metadata.

### Rate limits

Each API key can make 100 requests per second in live mode and 25 requests per second in test mode. A request above the limit fails with `429` and `rate_limited`. Wait the number of seconds in the `Retry-After` header, then send it again.

To stay below the limit, read lists with `limit=100` and use [webhooks](#webhooks) instead of asking for changes again and again.

### Request ids

Every response has a `Request-Id` header, such as `req_7Kd2WmQ9xLz4TnRb`. Errors repeat it in `error.request_id`. Write it to your logs, and include it when you contact support: it lets us find your request.

### Versioning

The version is part of the path: `/api/v2`. Within v2, we only make changes that do not break your integration. We can:

- add endpoints, optional parameters, response fields, object types, event types, field values and error codes;
- change error messages, the order of fields, and the length of ids up to 255 characters.

So ignore fields you do not know, and do not fail on an unknown event type, `status` or error code. Any other change comes with a new API version, which we announce in advance.

## Errors

### Error format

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

### Error types

| Type | Status | Meaning |
|---|---|---|
| `invalid_request_error` | 400, 404 | The request has a wrong parameter, or names an object that does not exist. |
| `authentication_error` | 401 | The key, the timestamp or the signature is wrong. |
| `permission_error` | 403 | The key or the account may not make this request. |
| `idempotency_error` | 400, 409 | The idempotency key is missing, or was used for another request. |
| `rate_limit_error` | 429 | The key made too many requests. |
| `api_error` | 500, 503 | BITXpay could not complete the request. |

### Error codes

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

### Handle errors and retry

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

## Accept payments with payment links

A payment link asks a payer for one amount. BITXpay hosts its payment page, so you do not build a checkout yourself. The payer pays with a crypto asset they choose on the page, also when you price the link in a currency such as `usd`.

### Create a link for each order

A payment link is paid once, so create a new one for each order. [Create a payment link](#create-a-payment-link) lists every parameter. These matter most:

| Parameter | Use it for |
|---|---|
| `amount`, `currency` | What the payer owes. `GET /currencies` lists the currencies. |
| `name`, `description` | What the payer sees on the payment page. |
| `reference` | Your order number. Use it to find the order when the payment arrives. |
| `customer` | The [customer](#customers) who pays. Optional. It lets you list all payment links of one customer. |
| `expires_at` | When the link stops taking payments. The default is 24 hours after it starts. |
| `metadata` | Any other data you want to get back with the link. |

Send the link's `url` to the payer by a redirect, an email or a message. BITXpay sends no email for payment links created with the API.

### Follow the status of a link

Two fields describe a link. `status` says whether it still takes payments, and `payment_status` says how much of the amount has arrived:

| `status` | `payment_status` | Meaning | Event you receive |
|---|---|---|---|
| `open` | `unpaid` | The link waits for the payer. | `payment_link.created` |
| `open` | `partially_paid` | Part of the amount has arrived. | `payment_link.partially_paid` |
| `complete` | `paid` | The amount has arrived. | `payment_link.completed` |
| `complete` | `overpaid` | More than the amount has arrived. | `payment_link.completed` |
| `expired` | `unpaid` | The link ended before a payment arrived. | `payment_link.expired` |
| `expired` | `partially_paid` | The link ended after only a part of the amount had arrived. | `payment_link.expired` |

### Fulfill an order

When you receive `payment_link.completed`:

1. [Verify the signature](#verify-the-signature) of the event.
2. Find your order by the link's `reference` or `id`.
3. Check that the link's `status` is `complete`, and that its `amount` and `currency` are the ones of your order.
4. Fulfill the order once. The same event can arrive twice, so skip an order you have already fulfilled.

### Partial payments and overpayments

**The payer sent too little.** The link stays `open` with `payment_status` `partially_paid`, and the payer can send the rest until `expires_at`. You receive `payment_link.partially_paid` once, when the first part arrives. If the rest does not arrive in time, the link becomes `expired`. [List the payments](#list-payments-of-a-payment-link) of the link to see what arrived.

**The payer sent too much.** The link is `complete`, so fulfill the order as usual. The `overpayment` field shows whether the excess was returned to the payer. Refunds are not part of API v2.

### Change or close a link

| You want to | Request | Possible |
|---|---|---|
| Change the name, the description, the metadata or the URLs | `POST /payment_links/{id}` | At any time |
| Change the amount, the currency or the expiry time | `POST /payment_links/{id}` | While the link is `open` and `unpaid` |
| Stop payments for a while | `POST /payment_links/{id}` with `"active": false` | At any time. Undo it with `"active": true`. |
| End the link for good | `POST /payment_links/{id}/expire` | While the link is `open` and `unpaid` |

## Sell subscriptions

A subscription charges a customer's wallet for a [plan](#plans) each billing period. The customer authorizes the charges once, on chain, from their own wallet. BITXpay then collects each payment when it is due.

> **Warning:** Subscriptions have no test mode. Every charge moves real funds. This is also true in the sandbox when the plan is on a real network. To try subscriptions, use a plan with a very small amount.

### How a subscription works

You create the subscription, and the customer authorizes it on a checkout page. From then on its `status` changes by itself:

| From | What happens | To |
|---|---|---|
| `incomplete` | The customer authorizes the subscription. | `trialing` if the plan has a free trial, otherwise `active` |
| `incomplete` | The customer declines, or the checkout expires. | `incomplete_expired` |
| `trialing` | The trial ends and the first charge succeeds. | `active` |
| `trialing`, `active` | A charge fails. | `past_due` |
| `past_due` | A later charge succeeds. | `active` |
| `past_due` | Too many charges fail in a row. | `unpaid` |
| Every status except `incomplete_expired` | You cancel it, the customer cancels it from their wallet, or the last billing cycle of the plan is paid. | `canceled` |

### Start a subscription

1. Create a plan in the dashboard, under **Payments**, then **Subscriptions**. API v2 reads plans but cannot create them.
2. Find the plan's id:

   ```js
   const plans = await bitxpay('GET', '/api/v2/plans?active=true');
   const plan = plans.data.find((p) => p.name === 'Pro');
   ```

3. Create the customer once, and store the customer's id with the user in your system:

   ```js
   const customer = await bitxpay('POST', '/api/v2/customers', {
     email: 'jenny.rosen@example.com',
     name: 'Jenny Rosen',
     reference: 'CUST-10042',
   }, randomUUID());
   ```

4. Create the subscription, and send the customer to its checkout page:

   ```js
   const subscription = await bitxpay('POST', '/api/v2/subscriptions', {
     customer: customer.id,
     plan: plan.id,
   }, randomUUID());

   console.log(subscription.checkout.url);
   ```

On the checkout page, the customer connects a wallet and authorizes the subscription. To let BITXpay email the checkout page to the customer, create the subscription with `"send_email": true`.

### Follow the status of a subscription

| `status` | Meaning | Give access? |
|---|---|---|
| `incomplete` | The customer has not authorized the subscription yet. | No |
| `incomplete_expired` | The customer declined, or the checkout expired. | No |
| `trialing` | The free trial runs until `trial_end`. Nothing is charged before. | Yes |
| `active` | The subscription is paid until `current_period_end`. | Yes |
| `past_due` | The latest charge failed. BITXpay tries again at `next_charge_attempt`. | Your choice |
| `unpaid` | Too many charges failed. BITXpay stops trying. | No |
| `canceled` | The subscription has ended. `cancellation_details.reason` says why. | No |

These are the events you receive:

| When | Events |
|---|---|
| You create the subscription | `subscription.created` |
| The customer authorizes it | `subscription.updated`, with `status` `trialing` or `active` |
| A charge succeeds | `charge.succeeded`, then `subscription.updated` with the new period |
| A charge fails | `charge.failed`, then `subscription.updated` with `status` `past_due` or `unpaid` |
| It ends | `subscription.canceled` |

A subscription becomes `active` a moment before its first charge. To act only on collected money, use `charge.succeeded`.

### When a charge fails

A failed charge has a `failure_code`:

| Code | Reason | What helps |
|---|---|---|
| `insufficient_balance` | The wallet did not hold enough of any token the customer authorized. | Ask the customer to add funds. |
| `insufficient_allowance` | The wallet's on-chain authorization did not cover the amount. | Ask the customer to authorize a higher amount from their wallet. Otherwise cancel the subscription and create a new one. |
| `quote_unavailable` | BITXpay could not price the amount in the customer's tokens. | Nothing. BITXpay tries again, and this failure does not count toward `unpaid`. |
| `processing_error` | The charge could not be completed. | Nothing at first. Contact support if it happens again. |

BITXpay makes each new attempt as a new charge. After several failures in a row, the subscription becomes `unpaid`. The plan sets how many, in `onchain.cancel_after_missed`. The default is 5.

### Cancel or replace a subscription

`POST /subscriptions/{id}/cancel` ends a subscription at once. BITXpay does not charge it again. `current_period_end` still shows until when the customer has paid.

The customer's wallet keeps its on-chain authorization until the customer revokes it there. A customer can also cancel from their own wallet. The reason is then `revoked_onchain`.

A subscription cannot change its plan or its customer. Cancel it and create a new one instead.

## Webhooks

BITXpay records an [event](#events) each time something happens to one of your objects. A webhook endpoint is a URL on your server that receives these events as they happen, so you do not have to ask the API for changes.

Rely on events to fulfill orders, not on the payer coming back to your site. A payer can pay and then close the page.

### Event types

| Type | Sent when | `data.object` |
|---|---|---|
| `customer.created` | You create a customer with the API. | [Customer](#the-customer-object) |
| `customer.updated` | You update a customer with the API. | Customer |
| `customer.deleted` | You delete a customer with the API. | Customer, as it was before |
| `payment_link.created` | A payment link is created, with the API or in the dashboard. | [Payment link](#the-payment-link-object) |
| `payment_link.updated` | A payment link changes in any way that has no event of its own. | Payment link |
| `payment_link.partially_paid` | The first part of the amount arrives. | Payment link |
| `payment_link.completed` | The `status` becomes `complete`: the amount, or more, has arrived. | Payment link |
| `payment_link.expired` | The `status` becomes `expired`. | Payment link |
| `subscription.created` | A subscription is created, with the API or in the dashboard. | [Subscription](#the-subscription-object) |
| `subscription.updated` | A subscription changes: the customer authorizes it, a charge succeeds or fails, or its metadata changes. | Subscription |
| `subscription.canceled` | The `status` becomes `canceled`. | Subscription |
| `charge.succeeded` | A charge collects a subscription's payment. | [Charge](#the-charge-object) |
| `charge.failed` | A charge fails. BITXpay tries again later with a new charge. | Charge |

New types can be added. Answer `2xx` to a type you do not know, and ignore it.

### Set up a webhook endpoint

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

### Receive an event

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

### Verify the signature

Anyone can send a request to your URL. Check the `BitXPay-Signature` header before you trust an event:

```text
BitXPay-Signature: t=1797166816,v1=120c42506451ebc475e1c04c570df96512fe5ded0b9146ff21fe69871cc47bd8
```

1. Read `t` and every `v1` from the header. Ignore other fields.
2. Join `t`, a period (`.`) and the raw request body. Compute the HMAC-SHA256 of this text with the endpoint's `secret` as the key. Use the whole secret, with `whsec_`.
3. Compare the result, in lowercase hex, with each `v1`. One of them must be equal. Use a comparison that takes constant time.
4. Reject the event if `t` is more than five minutes from your clock. This stops a captured event from being sent again later.

Use the body exactly as it arrived. If your framework parses the JSON and you write it out again, the bytes differ and the check fails.

#### Verify in Node.js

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

#### Verify in Python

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

#### Verify in PHP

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

#### Check your verification code

Send these values to your code. The signature is right, but the time is old. So the examples above answer `Signature too old`. If your code says that the signature does not match, check that it uses the raw body and the whole secret.

| Input | Value |
|---|---|
| Secret | `whsec_6Rk2mT9xQv4LnB7pW3zYc8HdJ5fGs1aKe0NuXo2Vi7M` |
| Body | `{"id":"evt_3Lp5RwX2mKq7TzVn4HcY1b","object":"event"}` |
| `t` | `1797166816` |
| `v1` | `120c42506451ebc475e1c04c570df96512fe5ded0b9146ff21fe69871cc47bd8` |

### Retries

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

### Catch up on missed events

Events stay available for 30 days, also when no endpoint received them. After a problem on your server, read the events since the last one you handled:

```js
const query = new URLSearchParams({ 'created[gte]': lastHandledTime, limit: '100' });
const events = await bitxpay('GET', `/api/v2/events?${query}`);
```

[Pagination](#pagination) shows how to read more than one page.

### Best practices

- **Handle each event once.** The same event can arrive twice, for example when your answer is lost. Store the ids of the events you have handled, and skip the ones you know.
- **Do not expect an order.** Events can arrive in a different order than they happened. Retrieve the object when you need its current state.
- **Answer first, then work.** Put the event in a queue, answer `200`, and do the work after that.
- **Choose the types you need.** Every extra type is extra traffic for your server.
- **Protect the secret.** If it leaks, create a new endpoint, move your code to the new secret, and delete the old endpoint.

### Receive webhooks on your computer

BITXpay cannot reach `localhost`, and refuses it as the `url` of an endpoint. Use a tunnel, such as ngrok or Cloudflare Tunnel. It gives your computer a public HTTPS address:

1. Start your server, then start a tunnel to its port, for example `ngrok http 3000`.
2. Create a webhook endpoint with the address of the tunnel and your path, such as `https://your-tunnel.example/webhooks/bitxpay`. Store its `secret`.
3. Cause an event. With a test key, [simulate a payment](#simulate-a-payment). With a live key, create a payment link and [expire it](#expire-a-payment-link). This sends `payment_link.created` and `payment_link.expired`, and moves no funds.

When the tunnel gets a new address, update the `url` of the endpoint. Its `secret` stays the same.

Without a tunnel, read the same events with [`GET /events`](#list-events).

### Webhooks from the dashboard

The webhooks you add in the dashboard, under **Integrations** and then **Webhooks**, belong to API v1. They are separate from the webhook endpoints of this API, and each kind has its own key:

| | Webhook endpoint (v2) | Dashboard webhook (v1) |
|---|---|---|
| Created | With `POST /api/v2/webhook_endpoints` | In the dashboard |
| Key | The endpoint's own `secret`, `whsec_...` | The **Webhook Validation Key**, one key for all v1 webhooks |
| Where you find the key | Only in the response that creates the endpoint | In the dashboard, at any time |
| Signature header | `BitXPay-Signature` | `X-Webhook-Signature` |
| Signed text | `t`, a period and the raw body | The raw body |

The key of one kind never verifies the other kind. If your server receives both, look at the signature header to tell them apart.

## Testing

You can test in two ways. The important difference is whether real funds move:

| | Test key | Live key in the sandbox |
|---|---|---|
| Payments | Simulated. No funds move. | Real transactions on the networks that `GET /networks` lists |
| Payment links, customers, events, webhook endpoints | Yes | Yes |
| Plans, subscriptions, charges | No | Yes |
| Environment | Sandbox or production | Sandbox |

### Test mode

Test mode is on when you sign requests with a [test key](#live-and-test-keys). Everything works as in live mode, with two differences: your objects have `"livemode": false`, and no payer can pay your payment links. You simulate the payment instead.

> **Note:** The dashboard does not offer test keys yet. See [Live and test keys](#live-and-test-keys).

Use the test helper [simulate a payment](#simulate-a-payment). It plays the payer and returns the link as the payment left it:

| `outcome` | What the simulated payer does | The link becomes |
|---|---|---|
| `paid` | Pays the amount. | `complete`, `paid` |
| `partially_paid` | Pays half of the amount. | `open`, `partially_paid` |
| `overpaid` | Pays 120% of the amount. | `complete`, `overpaid` |
| `expired` | Pays nothing until the time is over. Only for unpaid links. | `expired`, `unpaid` |

Test webhook endpoints receive the same events as live ones. So you can test the whole way, from creating a link to fulfilling the order.

### The sandbox

The sandbox is a separate environment with its own dashboard, accounts and keys. It is the place to try your integration with real wallets, and the only place besides production to try subscriptions.

Most requests move no funds, also with a live key. You can create customers, create, change and expire payment links, and receive the events. Only a payment or the charge of a subscription moves funds.

> **Warning:** Check the networks before you pay anything in the sandbox. `GET /networks` lists the networks it accepts. Ids such as `base` and `ethereum` are the real networks, and payments there use real funds. Test networks have ids of their own, such as `base-sepolia`. The [list of network ids](#network-ids) shows which is which.

### API console

The API console runs complete flows in your browser, step by step: a payment link from creation to its event, webhook endpoints, a subscription, and the most common errors. It shows every request and response, so it is a good way to see the API work before you write code.

| Environment | Address |
|---|---|
| Sandbox | [sandboxapi.bitxpay.com/docs/v2/console](https://sandboxapi.bitxpay.com/docs/v2/console) |
| Production | [api.bitxpay.com/docs/v2/console](https://api.bitxpay.com/docs/v2/console) |

Connect it with an API key of the same environment. The console signs requests in your browser. It never sends or stores the private key.

The payment link flow needs a test key. The subscription flow needs a live key, and its charges are real. The other flows work with both.

### What to test

- A link that is paid, one that is paid in part, one that is overpaid and one that expires.
- An event that arrives twice. Your code must fulfill the order only once.
- An event with a wrong signature. Your code must answer `400`.
- A request that you send twice with the same idempotency key.
- A wrong parameter. Your code must write `code`, `message` and `request_id` to its log.

## Go-live checklist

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

## API reference

All paths start with the address of the environment: `https://api.bitxpay.com` in production, `https://sandboxapi.bitxpay.com` in the sandbox.

The examples use the [signing helper](#signing-helper), which signs and sends each request. The Node.js examples also need `import { randomUUID } from 'node:crypto';`, and the Python examples need `import uuid`.

### All endpoints

| Endpoint | What it does | Scope |
|---|---|---|
| `GET /account` | [Retrieve the account](#retrieve-the-account) | None |
| `GET /currencies` | [List currencies](#list-currencies) | None |
| `GET /networks` | [List networks](#list-networks) | None |
| `POST /customers` | [Create a customer](#create-a-customer) | `customer:write` |
| `GET /customers` | [List customers](#list-customers) | `customer:read` |
| `GET /customers/{id}` | [Retrieve a customer](#retrieve-a-customer) | `customer:read` |
| `POST /customers/{id}` | [Update a customer](#update-a-customer) | `customer:write` |
| `DELETE /customers/{id}` | [Delete a customer](#delete-a-customer) | `customer:write` |
| `POST /payment_links` | [Create a payment link](#create-a-payment-link) | `payment_link:write` |
| `GET /payment_links` | [List payment links](#list-payment-links) | `payment_link:read` |
| `GET /payment_links/{id}` | [Retrieve a payment link](#retrieve-a-payment-link) | `payment_link:read` |
| `POST /payment_links/{id}` | [Update a payment link](#update-a-payment-link) | `payment_link:write` |
| `POST /payment_links/{id}/expire` | [Expire a payment link](#expire-a-payment-link) | `payment_link:write` |
| `GET /payment_links/{id}/payments` | [List payments of a payment link](#list-payments-of-a-payment-link) | `payment_link:read` |
| `GET /plans` | [List plans](#list-plans) | `subscription:read` |
| `GET /plans/{id}` | [Retrieve a plan](#retrieve-a-plan) | `subscription:read` |
| `POST /subscriptions` | [Create a subscription](#create-a-subscription) | `subscription:write` |
| `GET /subscriptions` | [List subscriptions](#list-subscriptions) | `subscription:read` |
| `GET /subscriptions/{id}` | [Retrieve a subscription](#retrieve-a-subscription) | `subscription:read` |
| `POST /subscriptions/{id}` | [Update a subscription](#update-a-subscription) | `subscription:write` |
| `POST /subscriptions/{id}/cancel` | [Cancel a subscription](#cancel-a-subscription) | `subscription:write` |
| `GET /charges` | [List charges](#list-charges) | `subscription:read` |
| `GET /charges/{id}` | [Retrieve a charge](#retrieve-a-charge) | `subscription:read` |
| `GET /events` | [List events](#list-events) | `event:read` |
| `GET /events/{id}` | [Retrieve an event](#retrieve-an-event) | `event:read` |
| `POST /webhook_endpoints` | [Create a webhook endpoint](#create-a-webhook-endpoint) | `webhook:write` |
| `GET /webhook_endpoints` | [List webhook endpoints](#list-webhook-endpoints) | `webhook:read` |
| `GET /webhook_endpoints/{id}` | [Retrieve a webhook endpoint](#retrieve-a-webhook-endpoint) | `webhook:read` |
| `POST /webhook_endpoints/{id}` | [Update a webhook endpoint](#update-a-webhook-endpoint) | `webhook:write` |
| `DELETE /webhook_endpoints/{id}` | [Delete a webhook endpoint](#delete-a-webhook-endpoint) | `webhook:write` |
| `POST /test_helpers/payment_links/{id}/simulate_payment` | [Simulate a payment](#simulate-a-payment) | `payment_link:write` |

The paths in this table leave out `/api/v2`, which is the same for all endpoints.

### Common errors

These errors can come from every endpoint. The sections below list only the errors that are special to one endpoint. [Error codes](#error-codes) has the complete list.

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | A parameter has a wrong type, format or value. |
| 400 | `parameter_unknown` | You send a parameter that the endpoint does not have. |
| 400 | `body_invalid` | The body is not a JSON object. |
| 400 | `idempotency_key_missing`, `idempotency_key_invalid`, `idempotency_key_reused` | See [Idempotent requests](#idempotent-requests). |
| 401 | `api_key_invalid`, `api_key_expired`, `timestamp_invalid`, `timestamp_out_of_range`, `signature_invalid` | See [Authentication errors](#authentication-errors). |
| 403 | `insufficient_scope` | The API key does not have the scope of the endpoint. |
| 403 | `account_inactive` | The account cannot use the API. |
| 404 | `resource_missing` | The object in the path does not exist, or belongs to another account or mode. |
| 409 | `idempotency_key_in_use` | A request with the same idempotency key is still running. |
| 429 | `rate_limited` | The API key made too many requests. See [Rate limits](#rate-limits). |
| 500 | `internal_error` | Something went wrong at BITXpay. Send the request again. |

### Account

An account is your merchant account at BITXpay. Every API key belongs to one account.

#### The account object

The response includes profile, contact, address, tax and verification details. The `type` determines which account details are populated: a business account has a `business` object and `individual: null`; an individual account has an `individual` object and `business: null`.

**Business account example**

```json
{
  "id": "acct_4Aff411iuIsUogLHgGSUKc",
  "object": "account",
  "type": "business",
  "livemode": false,
  "status": "active",
  "created": 1783595204,
  "profile": {
    "display_name": "ABC Tech",
    "logo_url": null,
    "website": null,
    "completed": false
  },
  "contact": {
    "email": "billing@example.com",
    "phone": null
  },
  "address": {
    "line1": null,
    "city": null,
    "state": null,
    "postal_code": null,
    "country": null
  },
  "individual": null,
  "business": {
    "legal_name": "ABC Technologies Pvt Ltd",
    "trading_name": "ABC Tech",
    "registration_number": "REG-123456",
    "entity_type": null,
    "industry": "marketing",
    "country_of_incorporation": "PK",
    "incorporation_date": null
  },
  "tax_ids": [],
  "verification": {
    "status": "pending",
    "kyc_status": "pending",
    "kyc_verified": false
  }
}
```

**Individual account example**

```json
{
  "id": "acct_52KC62vvrCU0vSdHwqr6pt",
  "object": "account",
  "type": "individual",
  "livemode": true,
  "status": "active",
  "created": 1783595490,
  "profile": {
    "display_name": "Jane Doe",
    "logo_url": "https://cdn.example.com/profile.png",
    "website": "https://example.com",
    "completed": false
  },
  "contact": {
    "email": "jane.doe@example.com",
    "phone": "+14155550123"
  },
  "address": {
    "line1": "123 Example Street",
    "city": "San Francisco",
    "state": "California",
    "postal_code": "94105",
    "country": "US"
  },
  "individual": {
    "first_name": "Jane",
    "last_name": "Doe",
    "date_of_birth": "1994-02-04",
    "citizenship": null,
    "country_of_birth": null,
    "residential_address": {
      "line1": null,
      "city": null,
      "state": null,
      "postal_code": null,
      "country": null
    }
  },
  "business": null,
  "tax_ids": [
    {
      "type": "vat",
      "value": "1312321-FSFDSFSD",
      "country": null
    }
  ],
  "verification": {
    "status": "pending",
    "kyc_status": "pending",
    "kyc_verified": false
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the account, prefixed with `acct_`. |
| `object` | string | Always `account`. |
| `type` | string | `business` or `individual`. Determines which account details are populated. |
| `livemode` | boolean | `true` for a live API key, `false` for a test key. See [Live and test keys](#live-and-test-keys). |
| `status` | string | The account status, such as `active`. Separate from the verification status. |
| `created` | timestamp | When the account was created, as Unix seconds. |
| `profile` | object | Display name, logo, website and profile completion. See [Account profile](#account-profile). |
| `contact` | object | The account's email address and phone number. See [Account contact](#account-contact). |
| `address` | object | The account address. See [Account address fields](#account-address-fields). |
| `individual` | object or null | Personal details for an individual account; `null` for a business account. See [Individual details](#individual-details). |
| `business` | object or null | Business details for a business account; `null` for an individual account. See [Business details](#business-details). |
| `tax_ids` | array of objects | Tax identifiers. An empty array when none are present. See [Account tax identifiers](#account-tax-identifiers). |
| `verification` | object | Account verification and KYC details. See [Account verification](#account-verification). |

##### Account profile

| Field | Type | Description |
|---|---|---|
| `profile.display_name` | string or null | The account's display name. |
| `profile.logo_url` | string or null | The URL of the profile logo, or `null` when unset. |
| `profile.website` | string or null | The account's website, or `null` when unset. |
| `profile.completed` | boolean | Whether the profile is complete. Does not indicate KYC verification. |

##### Account contact

| Field | Type | Description |
|---|---|---|
| `contact.email` | string | The email address of the account. |
| `contact.phone` | string or null | The phone number, or `null` when unset. |

##### Account address fields

Both `address` and `individual.residential_address` use these fields. Address fields without a value are returned as `null`.

| Field | Type | Description |
|---|---|---|
| `line1` | string or null | Street address. |
| `city` | string or null | City. |
| `state` | string or null | State, province or region. |
| `postal_code` | string or null | Postal or ZIP code. |
| `country` | string or null | Country code, such as `US` or `PK`. |

##### Individual details

The `individual` object is populated for `type: "individual"`.

| Field | Type | Description |
|---|---|---|
| `individual.first_name` | string or null | First name. |
| `individual.last_name` | string or null | Last name. |
| `individual.date_of_birth` | string or null | Date of birth in `YYYY-MM-DD` format. |
| `individual.citizenship` | string or null | Country of citizenship, or `null` when unset. |
| `individual.country_of_birth` | string or null | Country of birth, or `null` when unset. |
| `individual.residential_address` | object | Residential address, using the [account address fields](#account-address-fields). |

##### Business details

The `business` object is populated for `type: "business"`.

| Field | Type | Description |
|---|---|---|
| `business.legal_name` | string or null | Registered legal name. |
| `business.trading_name` | string or null | Trading name. |
| `business.registration_number` | string or null | Business registration number. |
| `business.entity_type` | string or null | Legal entity type, or `null` when unset. |
| `business.industry` | string or null | Industry of the business. |
| `business.country_of_incorporation` | string or null | Country code of incorporation, such as `PK`. |
| `business.incorporation_date` | string or null | Incorporation date, or `null` when unset. |

##### Account tax identifiers

Each object in `tax_ids` has these fields:

| Field | Type | Description |
|---|---|---|
| `type` | string | Tax identifier type, such as `vat`. |
| `value` | string | Tax identifier value. |
| `country` | string or null | Country associated with the tax identifier, or `null` when unset. |

##### Account verification

| Field | Type | Description |
|---|---|---|
| `verification.status` | string | Account verification status, such as `pending`. |
| `verification.kyc_status` | string | Know Your Customer (KYC) status, such as `pending`. |
| `verification.kyc_verified` | boolean | Whether KYC verification has completed successfully. |

An account can have `status: "active"` while verification is `pending` and `profile.completed` is `false`, as shown in both examples.

#### Retrieve the account

```http
GET /api/v2/account
```

Returns the account of your API key. It is a good first request, because it shows that your key and your signature work.

- **Authentication:** [signed API key request](#sign-a-request).
- **Scope:** none.
- **Parameters:** none. No account id or request body is needed.

**Example**

```js
const account = await bitxpay('GET', '/api/v2/account');
```

<details>
<summary>Python and PHP</summary>

```python
account = bitxpay("GET", "/api/v2/account")
```

```php
$account = bitxpay('GET', '/api/v2/account');
```

</details>

**Response:** `200 OK` with the [account object](#the-account-object) directly, without a wrapper. The response includes either business or individual details according to the account's `type`.

### Currencies

These are the currencies you can price a payment link in. The payer always pays with a crypto asset, whatever the currency of the link is.

#### The currency object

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

#### List currencies

```http
GET /api/v2/currencies
```

Returns all currencies, sorted by code. The list comes complete, without pages.

- **Scope:** none

**Example**

```js
const currencies = await bitxpay('GET', '/api/v2/currencies');
```

<details>
<summary>Python and PHP</summary>

```python
currencies = bitxpay("GET", "/api/v2/currencies")
```

```php
$currencies = bitxpay('GET', '/api/v2/currencies');
```

</details>

**Response:** a [list](#pagination) of [currencies](#the-currency-object). Its `has_more` is always `false`.

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

### Networks

These are the networks your payers can pay on, with the assets BITXpay accepts on each of them.

#### The network object

```json
{
  "id": "base",
  "object": "network",
  "name": "Base",
  "chain_id": 8453,
  "assets": [
    {
      "code": "eth",
      "name": "Ethereum",
      "contract_address": null,
      "decimals": 18
    },
    {
      "code": "usdc",
      "name": "USD Coin",
      "contract_address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      "decimals": 6
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the network. See [Network ids](#network-ids). |
| `object` | string | Always `network`. |
| `name` | string | The name of the network. |
| `chain_id` | integer or null | The EVM chain id. `null` for networks that are not EVM chains. |
| `assets` | array of objects | The assets BITXpay accepts on this network, sorted by code. |
| `assets[].code` | string | The code of the asset, such as `usdc`. |
| `assets[].name` | string | The name of the asset. |
| `assets[].contract_address` | string or null | The address of the token contract on this network. `null` for the coin of the network itself. |
| `assets[].decimals` | integer | How many decimal places the asset has on this network. |

#### Network ids

These are the ids of all networks that BITXpay can offer. `GET /networks` shows which of them you can use now. New networks can be added.

| Id | Name | Chain id |
|---|---|---|
| `ethereum` | Ethereum | 1 |
| `optimism` | OP Mainnet | 10 |
| `bsc` | BNB Smart Chain | 56 |
| `polygon` | Polygon | 137 |
| `base` | Base | 8453 |
| `arbitrum` | Arbitrum One | 42161 |
| `avalanche` | Avalanche C-Chain | 43114 |
| `tron` | Tron | None |
| `solana` | Solana | None |
| `bitcoin` | Bitcoin | None |

Test networks have ids of their own. Assets on a test network have no value.

| Id | Name | Chain id |
|---|---|---|
| `ethereum-sepolia` | Ethereum Sepolia | 11155111 |
| `optimism-sepolia` | OP Sepolia | 11155420 |
| `bsc-testnet` | BNB Smart Chain Testnet | 97 |
| `polygon-amoy` | Polygon Amoy | 80002 |
| `base-sepolia` | Base Sepolia | 84532 |
| `arbitrum-sepolia` | Arbitrum Sepolia | 421614 |
| `avalanche-fuji` | Avalanche Fuji | 43113 |

#### List networks

```http
GET /api/v2/networks
```

Returns all networks that payers can use right now, sorted by id. The list comes complete, without pages.

- **Scope:** none

**Example**

```js
const networks = await bitxpay('GET', '/api/v2/networks');
```

<details>
<summary>Python and PHP</summary>

```python
networks = bitxpay("GET", "/api/v2/networks")
```

```php
$networks = bitxpay('GET', '/api/v2/networks');
```

</details>

**Response:** a [list](#pagination) of [networks](#the-network-object). Its `has_more` is always `false`.

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

### Customers

A customer is a person or a business you take payments from. A subscription needs a customer. A payment link can have one, so you can find all links of the same customer later.

#### The customer object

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
| `metadata` | object | Your own data. See [Metadata](#metadata). |

#### Create a customer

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
| `metadata` | object | No | Your own data. See [Metadata](#metadata). |

**Example**

```js
const customer = await bitxpay('POST', '/api/v2/customers', {
  email: 'jenny.rosen@example.com',
  name: 'Jenny Rosen',
  reference: 'CUST-10042',
  metadata: { crm_id: '8812' },
}, randomUUID());
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "email": "jenny.rosen@example.com",
  "name": "Jenny Rosen",
  "reference": "CUST-10042",
  "metadata": {
    "crm_id": "8812"
  }
}
```

```python
customer = bitxpay("POST", "/api/v2/customers", {
    "email": "jenny.rosen@example.com",
    "name": "Jenny Rosen",
    "reference": "CUST-10042",
    "metadata": {"crm_id": "8812"},
}, str(uuid.uuid4()))
```

```php
$customer = bitxpay('POST', '/api/v2/customers', [
    'email' => 'jenny.rosen@example.com',
    'name' => 'Jenny Rosen',
    'reference' => 'CUST-10042',
    'metadata' => ['crm_id' => '8812'],
], bin2hex(random_bytes(16)));
```

</details>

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

#### List customers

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

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const customers = await bitxpay('GET', '/api/v2/customers?limit=3');
```

<details>
<summary>Python and PHP</summary>

```python
customers = bitxpay("GET", "/api/v2/customers?limit=3")
```

```php
$customers = bitxpay('GET', '/api/v2/customers?limit=3');
```

</details>

**Response:** a [list](#pagination) of [customers](#the-customer-object).

#### Retrieve a customer

```http
GET /api/v2/customers/{id}
```

Returns one customer.

- **Scope:** `customer:read`
- **Path parameter:** `id`, the id of the customer

**Example**

```js
const customer = await bitxpay('GET', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

<details>
<summary>Python and PHP</summary>

```python
customer = bitxpay("GET", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d")
```

```php
$customer = bitxpay('GET', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

</details>

**Response:** the [customer](#the-customer-object). If the customer was deleted, the response has only three fields:

```json
{
  "id": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "object": "customer",
  "deleted": true
}
```

#### Update a customer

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
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](#metadata). |

**Example**

```js
const customer = await bitxpay('POST', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d', {
  email: 'jenny@rosen.example',
  metadata: { crm_id: '' },
});
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "email": "jenny@rosen.example",
  "metadata": {
    "crm_id": ""
  }
}
```

```python
customer = bitxpay("POST", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d", {
    "email": "jenny@rosen.example",
    "metadata": {"crm_id": ""},
})
```

```php
$customer = bitxpay('POST', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d', [
    'email' => 'jenny@rosen.example',
    'metadata' => ['crm_id' => ''],
]);
```

</details>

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

#### Delete a customer

```http
DELETE /api/v2/customers/{id}
```

Deletes a customer. You cannot undo this. The payment links and subscriptions of the customer stay as they are, and BITXpay still charges the subscriptions. [Cancel](#cancel-a-subscription) them if they should end too.

- **Scope:** `customer:write`
- **Path parameter:** `id`, the id of the customer
- **Event:** `customer.deleted`

**Example**

```js
const deleted = await bitxpay('DELETE', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

<details>
<summary>Python and PHP</summary>

```python
deleted = bitxpay("DELETE", "/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d")
```

```php
$deleted = bitxpay('DELETE', '/api/v2/customers/cus_4KfT9mQ2xWb7LpZr1VnY8d');
```

</details>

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

### Payment links

A payment link asks a payer for one amount, once. BITXpay hosts the payment page at its `url`. [Accept payments with payment links](#accept-payments-with-payment-links) explains the statuses and how to fulfill an order.

#### The payment link object

This link is paid:

```json
{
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
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the payment link. |
| `object` | string | Always `payment_link`. |
| `livemode` | boolean | `true` for a live object, `false` for a test object. |
| `created` | timestamp | When the payment link was created. |
| `active` | boolean | Whether the payment page accepts payments for the link. You can switch it off and on again. It is `false` for a link that was deleted in the dashboard. |
| `status` | string | `open`: the link takes payments. `complete`: the amount has arrived. `expired`: the link ended before the amount had arrived. |
| `payment_status` | string | How much of the amount has arrived: `unpaid`, `partially_paid`, `paid` or `overpaid`. |
| `amount` | decimal string | What the payer owes, in `currency`. |
| `currency` | string | The code of the currency. |
| `name` | string | What the payer pays for. The payment page shows it. |
| `description` | string or null | A longer description. The payment page shows it. |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](#expand-related-objects) it. |
| `reference` | string or null | Your own id for the payment, such as an order number. |
| `url` | string | The payment page. Send the payer there. |
| `origin` | string | Where the link was created: `api` or `dashboard`. |
| `starts_at` | timestamp | When the link starts taking payments. |
| `expires_at` | timestamp or null | When the link expires if it is not paid. `null` if it never expires. |
| `completed_at` | timestamp or null | When the link became `complete`. |
| `success_url` | string or null | Where to send the payer after the payment. The payment page does not redirect to it yet. |
| `cancel_url` | string or null | Where to send a payer who cancels. The payment page does not redirect to it yet. |
| `receipt_number` | string or null | The number of the receipt. The payer sees it too. |
| `overpayment` | object or null | The excess, if the payer sent more than the amount. Otherwise `null`. |
| `overpayment.refund_status` | string | Whether the excess goes back to the payer. `none`: no refund was requested. `requested`: a refund was requested. `refunded`: the refund was sent. |
| `metadata` | object | Your own data. See [Metadata](#metadata). |

#### Create a payment link

```http
POST /api/v2/payment_links
```

Creates a payment link. Send its `url` to the payer. Nobody can pay a link that you create with a test key. [Simulate its payment](#simulate-a-payment) instead.

- **Scope:** `payment_link:write`
- **Idempotency key:** required
- **Event:** `payment_link.created`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `amount` | decimal string | Yes | What the payer owes: a positive decimal string, such as `"49.00"`. It has up to 12 digits before the decimal point, and as many after it as the `decimals` of the currency allow. |
| `currency` | string | Yes | The code of a currency from [`GET /currencies`](#list-currencies), such as `usd`. |
| `name` | string | Yes | What the payer pays for. The payment page shows it. Up to 100 characters. |
| `description` | string | No | A longer description. The payment page shows it. Up to 1,000 characters. |
| `customer` | string | No | The id of the [customer](#customers) who pays. |
| `reference` | string | No | Your own id for the payment, such as an order number. Several links can have the same reference. The form `ORD-YYYYMMDD-XXXXXXXX` is reserved. Up to 100 characters. |
| `starts_at` | timestamp | No | When the link starts taking payments. The default is now. |
| `expires_at` | timestamp | No | When the link expires if it is not paid. It must be in the future and after `starts_at`. The default is 24 hours after `starts_at`. |
| `success_url` | string | No | An HTTP or HTTPS URL for the payer after the payment. The payment page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a payer who cancels. The payment page does not redirect to it yet. Up to 500 characters. |
| `metadata` | object | No | Your own data. See [Metadata](#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const paymentLink = await bitxpay('POST', '/api/v2/payment_links', {
  amount: '49.00',
  currency: 'usd',
  name: 'Order 10042',
  description: 'Annual license',
  customer: 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
  reference: 'ORDER-10042',
  success_url: 'https://shop.example.com/thanks',
  cancel_url: 'https://shop.example.com/cart',
  metadata: { cart_id: 'c_5521' },
}, randomUUID());

console.log(paymentLink.url);
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "amount": "49.00",
  "currency": "usd",
  "name": "Order 10042",
  "description": "Annual license",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "reference": "ORDER-10042",
  "success_url": "https://shop.example.com/thanks",
  "cancel_url": "https://shop.example.com/cart",
  "metadata": {
    "cart_id": "c_5521"
  }
}
```

```python
payment_link = bitxpay("POST", "/api/v2/payment_links", {
    "amount": "49.00",
    "currency": "usd",
    "name": "Order 10042",
    "description": "Annual license",
    "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
    "reference": "ORDER-10042",
    "success_url": "https://shop.example.com/thanks",
    "cancel_url": "https://shop.example.com/cart",
    "metadata": {"cart_id": "c_5521"},
}, str(uuid.uuid4()))

print(payment_link["url"])
```

```php
$paymentLink = bitxpay('POST', '/api/v2/payment_links', [
    'amount' => '49.00',
    'currency' => 'usd',
    'name' => 'Order 10042',
    'description' => 'Annual license',
    'customer' => 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
    'reference' => 'ORDER-10042',
    'success_url' => 'https://shop.example.com/thanks',
    'cancel_url' => 'https://shop.example.com/cart',
    'metadata' => ['cart_id' => 'c_5521'],
], bin2hex(random_bytes(16)));

echo $paymentLink['url'];
```

</details>

**Response:** the new [payment link](#the-payment-link-object):

```json
{
  "id": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "object": "payment_link",
  "livemode": true,
  "created": 1797163200,
  "active": true,
  "status": "open",
  "payment_status": "unpaid",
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
  "completed_at": null,
  "success_url": "https://shop.example.com/thanks",
  "cancel_url": "https://shop.example.com/cart",
  "receipt_number": "RCPT-20261213-4F1A9C2B7D3E",
  "overpayment": null,
  "metadata": {
    "cart_id": "c_5521"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_missing` | `amount`, `currency` or `name` is missing. |
| 400 | `parameter_invalid` | For example: the currency is not in `GET /currencies`, the amount is below the minimum for the currency, or `expires_at` is in the past. The message names the problem. |
| 400 | `resource_missing` | The `customer` does not exist or was deleted. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

#### List payment links

```http
GET /api/v2/payment_links
```

Returns your payment links, newest first. The list also has the links you created in the dashboard. Invoices are not payment links and are not in the list.

- **Scope:** `payment_link:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `active` | boolean | Only active links (`true`), or only inactive links (`false`). |
| `status` | string | Only links with this status: `open`, `complete` or `expired`. |
| `payment_status` | string | Only links with this payment status: `unpaid`, `partially_paid`, `paid` or `overpaid`. |
| `customer` | string | Only links of the customer with this id. |
| `reference` | string | Only links with this reference. |
| `origin` | string | Only links created with the API (`api`), or only links created in the dashboard (`dashboard`). |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`. See [Expand related objects](#expand-related-objects). |

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const paymentLinks = await bitxpay('GET', '/api/v2/payment_links?status=open&limit=3');
```

<details>
<summary>Python and PHP</summary>

```python
payment_links = bitxpay("GET", "/api/v2/payment_links?status=open&limit=3")
```

```php
$paymentLinks = bitxpay('GET', '/api/v2/payment_links?status=open&limit=3');
```

</details>

**Response:** a [list](#pagination) of [payment links](#the-payment-link-object).

#### Retrieve a payment link

```http
GET /api/v2/payment_links/{id}
```

Returns one payment link with its current status.

- **Scope:** `payment_link:read`
- **Path parameter:** `id`, the id of the payment link

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const paymentLink = await bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer');
```

<details>
<summary>Python and PHP</summary>

```python
payment_link = bitxpay("GET", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer")
```

```php
$paymentLink = bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s?expand[]=customer');
```

</details>

**Response:** the [payment link](#the-payment-link-object). This example expands `customer`, so the field holds the whole customer instead of the id.

#### Update a payment link

```http
POST /api/v2/payment_links/{id}
```

Changes the parameters you send and keeps the others. You can change `amount`, `currency` and `expires_at` only while the link is `open` and `unpaid`. You can change all other parameters at any time.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.updated`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | No | What the payer pays for. The payment page shows it. Up to 100 characters. |
| `description` | string | No | A longer description. `null` removes it. Up to 1,000 characters. |
| `success_url` | string | No | An HTTP or HTTPS URL for the payer after the payment. `null` removes it. The payment page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a payer who cancels. `null` removes it. The payment page does not redirect to it yet. Up to 500 characters. |
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](#metadata). |
| `active` | boolean | No | `false` stops the payment page from accepting payments for the link, and `true` starts it again. |
| `amount` | decimal string | No | A new amount. Only while the link is `open` and `unpaid`. |
| `currency` | string | No | A new currency. Send `amount` with it. Only while the link is `open` and `unpaid`. |
| `expires_at` | timestamp | No | A new expiry time, in the future and after `starts_at`. Only while the link is `open` and `unpaid`. |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const paymentLink = await bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s', {
  amount: '59.00',
  expires_at: 1893456000,
});
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "amount": "59.00",
  "expires_at": 1893456000
}
```

```python
payment_link = bitxpay("POST", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s", {
    "amount": "59.00",
    "expires_at": 1893456000,
})
```

```php
$paymentLink = bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s', [
    'amount' => '59.00',
    'expires_at' => 1893456000,
]);
```

</details>

**Response:** the [payment link](#the-payment-link-object) with the new values.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `payment_link_not_open` | You change the amount, the currency or the expiry time, but the link is `complete` or `expired`. |
| 400 | `payment_link_not_editable` | You change the amount, the currency or the expiry time, but a payment has reached the link or the link is older than API v2. Or you change any parameter of a link that was deleted in the dashboard. |
| 400 | `parameter_missing` | You send `currency` without `amount`. |
| 400 | `parameter_invalid` | The same reasons as when you create a payment link. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

#### Expire a payment link

```http
POST /api/v2/payment_links/{id}/expire
```

Ends an open, unpaid payment link now, so nobody can pay it anymore. You cannot undo this. To stop payments only for a while, [update the link](#update-a-payment-link) with `"active": false` instead.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.expired`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const paymentLink = await bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire');
```

<details>
<summary>Python and PHP</summary>

```python
payment_link = bitxpay("POST", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire")
```

```php
$paymentLink = bitxpay('POST', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/expire');
```

</details>

**Response:** the [payment link](#the-payment-link-object), now with `status` `expired`. Its `expires_at` does not change.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `payment_link_not_open` | The link is already `complete` or `expired`. |
| 400 | `payment_link_not_editable` | A payment has reached the link, so it stays open until `expires_at`. Or the link is older than API v2. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

### Payments

A payment is one transfer that a payer made to a payment link. A link can receive more than one, for example when the payer sends the amount in two parts.

#### The payment object

```json
{
  "id": "py_2Gm8VbQ4tNx6RkLw9PzC1f",
  "object": "payment",
  "livemode": true,
  "created": 1797166790,
  "payment_link": "plink_7Rw2NcX5kHq9TzLm3BvJ6s",
  "status": "succeeded",
  "amount": "49.000000",
  "asset": "usdc",
  "transaction": {
    "network": "base",
    "hash": "0x8f3c9d2a71e45b06c3d8f19a2e7b54c0d61f83a9b2c4e57d08f6a1b3c9e2d4f7",
    "block_number": 24811902,
    "from": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd",
    "to": "0x1f9e3b7c5a2d8e4f6b0c9a1d3e5f7b2c4d6e7a40"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the payment. |
| `object` | string | Always `payment`. |
| `livemode` | boolean | `true` for a live object, `false` for a test object. |
| `created` | timestamp | When BITXpay detected the payment. |
| `payment_link` | string | The id of the payment link. |
| `status` | string | `pending` until the transaction is part of a block, then `succeeded`. |
| `amount` | decimal string | The amount that arrived, in `asset`. |
| `asset` | string | The code of the asset the payer sent, such as `usdc`. |
| `transaction` | object or null | The on-chain transaction. `null` for a simulated payment. |
| `transaction.network` | string | The id of the [network](#networks). |
| `transaction.hash` | string | The hash of the transaction. |
| `transaction.block_number` | integer or null | The number of the block with the transaction. `null` while the payment is `pending`. |
| `transaction.from` | string or null | The address the payment came from, if it is known. |
| `transaction.to` | string or null | The deposit address the payment went to. |

#### List payments of a payment link

```http
GET /api/v2/payment_links/{id}/payments
```

Returns the payments that one payment link received, newest first.

- **Scope:** `payment_link:read`
- **Path parameter:** `id`, the id of the payment link

This list accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const payments = await bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments');
```

<details>
<summary>Python and PHP</summary>

```python
payments = bitxpay("GET", "/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments")
```

```php
$payments = bitxpay('GET', '/api/v2/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/payments');
```

</details>

**Response:** a [list](#pagination) of [payments](#the-payment-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

### Plans

A plan says what a subscription charges, and how often. You create plans in the dashboard, where your wallet signs them. The API only reads them.

A plan with a price in a currency such as `usd` is charged in a token the customer authorized, at the price of the token at that moment. A plan with a price in a token such as `usdc` is charged in that token.

Plans work with live keys only. A test key gets `testmode_unsupported`.

#### The plan object

```json
{
  "id": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "object": "plan",
  "livemode": true,
  "created": 1796000000,
  "active": true,
  "name": "Pro",
  "description": "Pro tier, billed monthly",
  "amount": "29.00",
  "currency": "usd",
  "interval": "month",
  "interval_count": 1,
  "trial_period_days": 14,
  "billing_cycles": null,
  "onchain": {
    "network": "arbitrum",
    "plan_id": "0x4c1d8e2f6a9b3c5d7e0f1a2b4c6d8e0f2a4b6c8d0e1f3a5b7c9d1e3f5a7b9c1d",
    "merchant_address": "0x7a2b9c4d6e8f0a1b3c5d7e9f1a2b4c6d8e0f2a4b",
    "destination_address": "0x91c03e5f7a9b1c3d5e7f9a0b2c4d6e8f0a1b3c5d",
    "period_seconds": 2592000,
    "trial_period_seconds": 1209600,
    "max_arrears": 1,
    "cancel_after_missed": 3
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the plan. |
| `object` | string | Always `plan`. |
| `livemode` | boolean | Always `true`. Plans have no test mode. |
| `created` | timestamp | When the plan was created. |
| `active` | boolean | Whether you can create new subscriptions to the plan. Existing subscriptions continue when a plan becomes inactive. |
| `name` | string | The name of the plan. The customer sees it at checkout. |
| `description` | string or null | A longer description of the plan. |
| `amount` | decimal string or null | The price of one billing period, in `currency`. `null` if BITXpay no longer lists the currency. |
| `currency` | string or null | The currency of the price: a currency such as `usd`, or a token such as `usdc`. |
| `interval` | string or null | The unit of the billing period: `day`, `week`, `month` (30 days) or `year` (365 days). `null` if the period is not a whole number of days. Then use `onchain.period_seconds`. |
| `interval_count` | integer or null | How many of these units one billing period has. With `month` and `3`, the customer pays every 90 days. |
| `trial_period_days` | integer or null | The length of the free trial in days. `null` if there is no trial, or if the trial is not a whole number of days. Then use `onchain.trial_period_seconds`. |
| `billing_cycles` | integer or null | How many billing periods the customer pays for before the subscription ends. `null` if it goes on until it is canceled. |
| `onchain` | object | The plan as the subscription contract stores it. |
| `onchain.network` | string or null | The id of the [network](#networks) the plan is registered on. |
| `onchain.plan_id` | string or null | The id of the plan in the contract. `null` until the plan is registered there. |
| `onchain.merchant_address` | string | The address of the wallet that signed the plan. |
| `onchain.destination_address` | string | The address that receives the charges. |
| `onchain.period_seconds` | integer | The length of a billing period in seconds. |
| `onchain.trial_period_seconds` | integer | The length of the free trial in seconds. `0` if there is no trial. |
| `onchain.max_arrears` | integer | How many unpaid periods one charge can collect at most. |
| `onchain.cancel_after_missed` | integer or null | After this many failed charges in a row, a subscription becomes `unpaid`. `null` means the default, which is 5. |

#### List plans

```http
GET /api/v2/plans
```

Returns your plans, newest first. Plans that were deleted in the dashboard are not in the list.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `active` | boolean | Only plans that accept new subscriptions (`true`), or only the others (`false`). |

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const plans = await bitxpay('GET', '/api/v2/plans?active=true');
```

<details>
<summary>Python and PHP</summary>

```python
plans = bitxpay("GET", "/api/v2/plans?active=true")
```

```php
$plans = bitxpay('GET', '/api/v2/plans?active=true');
```

</details>

**Response:** a [list](#pagination) of [plans](#the-plan-object).

#### Retrieve a plan

```http
GET /api/v2/plans/{id}
```

Returns one plan. This also works for a plan that was deleted in the dashboard. Its `active` is then `false`.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the plan

**Example**

```js
const plan = await bitxpay('GET', '/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y');
```

<details>
<summary>Python and PHP</summary>

```python
plan = bitxpay("GET", "/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y")
```

```php
$plan = bitxpay('GET', '/api/v2/plans/plan_4Dx3LqW7mZk2RtVn5HcB8y');
```

</details>

**Response:** the [plan](#the-plan-object).

### Subscriptions

A subscription charges the wallet of a customer for a plan each billing period. [Sell subscriptions](#sell-subscriptions) explains the checkout, the statuses and the events.

Subscriptions work with live keys only. A test key gets `testmode_unsupported`.

#### The subscription object

This subscription is active, after a free trial and one paid period:

```json
{
  "id": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "object": "subscription",
  "livemode": true,
  "created": 1797163200,
  "status": "active",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "checkout": null,
  "start_date": 1797164100,
  "current_period_start": 1798373700,
  "current_period_end": 1800965700,
  "trial_end": 1798373700,
  "billing_cycles_completed": 1,
  "latest_charge": "ch_3Vq7NzT1xLk9WmRp5BdH2j",
  "next_charge_attempt": 1800965700,
  "canceled_at": null,
  "ended_at": null,
  "cancellation_details": null,
  "payer": {
    "wallet_address": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd",
    "network": "arbitrum"
  },
  "metadata": {
    "account_id": "A-1001"
  }
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the subscription. |
| `object` | string | Always `subscription`. |
| `livemode` | boolean | Always `true`. Subscriptions have no test mode. |
| `created` | timestamp | When the subscription was created. |
| `status` | string | `incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `unpaid` or `canceled`. See [Follow the status of a subscription](#follow-the-status-of-a-subscription). |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](#expand-related-objects) it. `null` if the subscription was created without a customer, which is possible in the dashboard and with API v1. |
| `plan` | string | The id of the plan, or the plan itself if you [expand](#expand-related-objects) it. |
| `checkout` | object or null | The checkout, while the subscription is `incomplete`. Otherwise `null`. |
| `checkout.url` | string | The page where the customer connects a wallet and authorizes the subscription. Send the customer there. |
| `checkout.success_url` | string or null | Where to send the customer after the checkout. The checkout page does not redirect to it yet. |
| `checkout.cancel_url` | string or null | Where to send a customer who declines. The checkout page does not redirect to it yet. |
| `start_date` | timestamp or null | When the customer completed the checkout. |
| `current_period_start` | timestamp or null | The start of the period that is paid or on trial. |
| `current_period_end` | timestamp or null | The end of that period. The next charge is due then. |
| `trial_end` | timestamp or null | When the free trial ends or ended. `null` if there is no trial. |
| `billing_cycles_completed` | integer | How many billing periods are paid. |
| `latest_charge` | string or null | The id of the newest charge, or the charge itself if you [expand](#expand-related-objects) it. `null` before the first charge. |
| `next_charge_attempt` | timestamp or null | When BITXpay charges the wallet next: when the next period is due, or when it tries a failed charge again. `null` if no charge will follow. |
| `canceled_at` | timestamp or null | When the subscription was canceled or ended in another way. |
| `ended_at` | timestamp or null | When the subscription ended. This is the same time as `canceled_at`. |
| `cancellation_details` | object or null | Why the subscription ended. `null` unless its `status` is `canceled`. |
| `cancellation_details.reason` | string | `cancellation_requested`: it was canceled with the API or in the dashboard. `billing_cycles_completed`: all billing periods of the plan are paid. `revoked_onchain`: the customer canceled it from their wallet. |
| `payer` | object or null | The wallet that is charged. `null` until the customer completes the checkout. |
| `payer.wallet_address` | string | The address of the wallet. |
| `payer.network` | string or null | The id of the [network](#networks) the wallet is charged on. |
| `metadata` | object | Your own data. See [Metadata](#metadata). |

#### Create a subscription

```http
POST /api/v2/subscriptions
```

Creates a subscription of a customer to a plan. It stays `incomplete` until the customer authorizes it at `checkout.url`. Send the customer there, or let BITXpay email the page with `send_email`.

- **Scope:** `subscription:write`
- **Idempotency key:** required
- **Event:** `subscription.created`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `customer` | string | Yes | The id of the [customer](#customers). |
| `plan` | string | Yes | The id of an active [plan](#plans). |
| `success_url` | string | No | An HTTP or HTTPS URL for the customer after the checkout. The checkout page does not redirect to it yet. Up to 500 characters. |
| `cancel_url` | string | No | An HTTP or HTTPS URL for a customer who declines. The checkout page does not redirect to it yet. Up to 500 characters. |
| `send_email` | boolean | No | Whether BITXpay emails the checkout page to the customer. The customer then needs an email address, and emails for subscription invitations must be on in the notification settings of your dashboard. The default is `false`. |
| `metadata` | object | No | Your own data. See [Metadata](#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const subscription = await bitxpay('POST', '/api/v2/subscriptions', {
  customer: 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
  plan: 'plan_4Dx3LqW7mZk2RtVn5HcB8y',
  success_url: 'https://shop.example.com/account?subscribed=1',
  cancel_url: 'https://shop.example.com/pricing',
  metadata: { account_id: 'A-1001' },
}, randomUUID());

console.log(subscription.checkout.url);
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "success_url": "https://shop.example.com/account?subscribed=1",
  "cancel_url": "https://shop.example.com/pricing",
  "metadata": {
    "account_id": "A-1001"
  }
}
```

```python
subscription = bitxpay("POST", "/api/v2/subscriptions", {
    "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
    "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
    "success_url": "https://shop.example.com/account?subscribed=1",
    "cancel_url": "https://shop.example.com/pricing",
    "metadata": {"account_id": "A-1001"},
}, str(uuid.uuid4()))

print(subscription["checkout"]["url"])
```

```php
$subscription = bitxpay('POST', '/api/v2/subscriptions', [
    'customer' => 'cus_4KfT9mQ2xWb7LpZr1VnY8d',
    'plan' => 'plan_4Dx3LqW7mZk2RtVn5HcB8y',
    'success_url' => 'https://shop.example.com/account?subscribed=1',
    'cancel_url' => 'https://shop.example.com/pricing',
    'metadata' => ['account_id' => 'A-1001'],
], bin2hex(random_bytes(16)));

echo $subscription['checkout']['url'];
```

</details>

**Response:** the new [subscription](#the-subscription-object):

```json
{
  "id": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "object": "subscription",
  "livemode": true,
  "created": 1797163200,
  "status": "incomplete",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "plan": "plan_4Dx3LqW7mZk2RtVn5HcB8y",
  "checkout": {
    "url": "https://pay.bitxpay.com/subscriptions/subscription_link?subscription_id=d505cfc3-ad4e-428f-306b-fe185f81c020",
    "success_url": "https://shop.example.com/account?subscribed=1",
    "cancel_url": "https://shop.example.com/pricing"
  },
  "start_date": null,
  "current_period_start": null,
  "current_period_end": null,
  "trial_end": null,
  "billing_cycles_completed": 0,
  "latest_charge": null,
  "next_charge_attempt": null,
  "canceled_at": null,
  "ended_at": null,
  "cancellation_details": null,
  "payer": null,
  "metadata": {
    "account_id": "A-1001"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_missing` | `customer` or `plan` is missing. |
| 400 | `parameter_invalid` | For example: the plan is not active, or it was deleted in the dashboard. |
| 400 | `resource_missing` | The `customer` does not exist or was deleted, or the `plan` does not exist. |
| 400 | `customer_email_required` | You send `"send_email": true`, but the customer has no email address. |

#### List subscriptions

```http
GET /api/v2/subscriptions
```

Returns your subscriptions, newest first. The list also has the subscriptions you created in the dashboard.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `status` | string | Only subscriptions with this [status](#follow-the-status-of-a-subscription): `incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `unpaid` or `canceled`. |
| `customer` | string | Only subscriptions of the customer with this id. |
| `plan` | string | Only subscriptions to the plan with this id. |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`, `data.plan`, `data.latest_charge`. See [Expand related objects](#expand-related-objects). |

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const subscriptions = await bitxpay('GET', '/api/v2/subscriptions?status=active&limit=3');
```

<details>
<summary>Python and PHP</summary>

```python
subscriptions = bitxpay("GET", "/api/v2/subscriptions?status=active&limit=3")
```

```php
$subscriptions = bitxpay('GET', '/api/v2/subscriptions?status=active&limit=3');
```

</details>

**Response:** a [list](#pagination) of [subscriptions](#the-subscription-object).

#### Retrieve a subscription

```http
GET /api/v2/subscriptions/{id}
```

Returns one subscription with its current status.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the subscription

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const subscription = await bitxpay('GET', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan');
```

<details>
<summary>Python and PHP</summary>

```python
subscription = bitxpay("GET", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan")
```

```php
$subscription = bitxpay('GET', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g?expand[]=plan');
```

</details>

**Response:** the [subscription](#the-subscription-object). This example expands `plan`, so the field holds the whole plan instead of the id.

#### Update a subscription

```http
POST /api/v2/subscriptions/{id}
```

Changes the metadata of a subscription. Its plan and its customer cannot change. Cancel the subscription and create a new one instead.

- **Scope:** `subscription:write`
- **Path parameter:** `id`, the id of the subscription
- **Idempotency key:** optional
- **Event:** `subscription.updated`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](#metadata). |
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const subscription = await bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g', {
  metadata: { account_id: 'A-1002' },
});
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "metadata": {
    "account_id": "A-1002"
  }
}
```

```python
subscription = bitxpay("POST", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g", {
    "metadata": {"account_id": "A-1002"},
})
```

```php
$subscription = bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g', [
    'metadata' => ['account_id' => 'A-1002'],
]);
```

</details>

**Response:** the [subscription](#the-subscription-object) with the new metadata.

#### Cancel a subscription

```http
POST /api/v2/subscriptions/{id}/cancel
```

Ends a subscription at once. BITXpay does not charge it again. You cannot undo this. If the subscription is still `incomplete`, its checkout page closes. The wallet of the customer keeps its on-chain authorization until the customer revokes it.

- **Scope:** `subscription:write`
- **Path parameter:** `id`, the id of the subscription
- **Idempotency key:** optional
- **Event:** `subscription.canceled`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `expand` | array of strings | No | Related objects to include in the response: `customer`, `plan`, `latest_charge`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const subscription = await bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel');
```

<details>
<summary>Python and PHP</summary>

```python
subscription = bitxpay("POST", "/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel")
```

```php
$subscription = bitxpay('POST', '/api/v2/subscriptions/sub_6Ty1KpM8wQz4XnRb2LvF7g/cancel');
```

</details>

**Response:** the [subscription](#the-subscription-object). These fields have changed:

```json
{
  "status": "canceled",
  "next_charge_attempt": null,
  "canceled_at": 1799600000,
  "ended_at": 1799600000,
  "cancellation_details": {
    "reason": "cancellation_requested"
  }
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `subscription_not_cancelable` | The subscription has already ended. |

### Charges

A charge is one attempt to collect the payment of a subscription from the wallet of the customer. If a charge fails, BITXpay tries again later with a new charge.

Charges work with live keys only. A test key gets `testmode_unsupported`.

#### The charge object

This charge succeeded:

```json
{
  "id": "ch_3Vq7NzT1xLk9WmRp5BdH2j",
  "object": "charge",
  "livemode": true,
  "created": 1798373760,
  "subscription": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "status": "succeeded",
  "amount": "29.00",
  "currency": "usd",
  "period": {
    "start": 1798373700,
    "end": 1800965700
  },
  "collected": {
    "amount": "29.004100",
    "asset": "usdc"
  },
  "transaction": {
    "network": "arbitrum",
    "hash": "0x1b7e9c2d4f6a8b0c3e5d7f9a1b2c4d6e8f0a2b4c6d8e0f1a3b5c7d9e1f3a4c90",
    "block_number": 412093311,
    "from": "0x52a1c7e93b0d4f6a8e2c5b7d9f1a3c6e8b0d09cd"
  },
  "failure_code": null,
  "failure_message": null
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the charge. |
| `object` | string | Always `charge`. |
| `livemode` | boolean | Always `true`. Charges have no test mode. |
| `created` | timestamp | When the charge was made. |
| `subscription` | string or null | The id of the subscription, or the subscription itself if you [expand](#expand-related-objects) it. |
| `customer` | string or null | The id of the customer, or the customer itself if you [expand](#expand-related-objects) it. |
| `status` | string | `succeeded` or `failed`. |
| `amount` | decimal string or null | The amount due, in `currency`. `null` for a charge that was stored without it. |
| `currency` | string or null | The currency of the plan. |
| `period` | object or null | The billing periods the charge pays for. `null` for a charge that was stored without them. |
| `period.start` | timestamp | The start of the first period. |
| `period.end` | timestamp | The end of the last period. |
| `collected` | object or null | What BITXpay took from the wallet. `null` if the charge failed. |
| `collected.amount` | decimal string | The amount, in `collected.asset`. |
| `collected.asset` | string or null | The code of the token, such as `usdc`. `null` if BITXpay does not list the token. |
| `transaction` | object or null | The on-chain transaction. `null` if the charge failed. |
| `transaction.network` | string or null | The id of the [network](#networks). |
| `transaction.hash` | string | The hash of the transaction. |
| `transaction.block_number` | integer or null | The number of the block with the transaction. |
| `transaction.from` | string | The address of the wallet that was charged. |
| `failure_code` | string or null | Why the charge failed: `insufficient_balance`, `insufficient_allowance`, `quote_unavailable` or `processing_error`. See [When a charge fails](#when-a-charge-fails). |
| `failure_message` | string or null | An explanation of the failure. Its text can change, so do not read it in your code. |

#### List charges

```http
GET /api/v2/charges
```

Returns the charges of your subscriptions, newest first. Failed charges are in the list too.

- **Scope:** `subscription:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `subscription` | string | Only charges of the subscription with this id. |
| `customer` | string | Only charges of the customer with this id. |
| `status` | string | Only charges with this status: `succeeded` or `failed`. |
| `expand[]` | array of strings | Related objects to include in the response: `data.customer`, `data.subscription`. See [Expand related objects](#expand-related-objects). |

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const charges = await bitxpay('GET', '/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3');
```

<details>
<summary>Python and PHP</summary>

```python
charges = bitxpay("GET", "/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3")
```

```php
$charges = bitxpay('GET', '/api/v2/charges?subscription=sub_6Ty1KpM8wQz4XnRb2LvF7g&limit=3');
```

</details>

**Response:** a [list](#pagination) of [charges](#the-charge-object).

#### Retrieve a charge

```http
GET /api/v2/charges/{id}
```

Returns one charge.

- **Scope:** `subscription:read`
- **Path parameter:** `id`, the id of the charge

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `expand[]` | array of strings | Related objects to include in the response: `customer`, `subscription`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const charge = await bitxpay('GET', '/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j');
```

<details>
<summary>Python and PHP</summary>

```python
charge = bitxpay("GET", "/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j")
```

```php
$charge = bitxpay('GET', '/api/v2/charges/ch_3Vq7NzT1xLk9WmRp5BdH2j');
```

</details>

**Response:** the [charge](#the-charge-object). A failed charge looks like this:

```json
{
  "id": "ch_2Hn6QwX8mTz3KpLr7VcB4d",
  "object": "charge",
  "livemode": true,
  "created": 1800965760,
  "subscription": "sub_6Ty1KpM8wQz4XnRb2LvF7g",
  "customer": "cus_4KfT9mQ2xWb7LpZr1VnY8d",
  "status": "failed",
  "amount": "29.00",
  "currency": "usd",
  "period": {
    "start": 1800965700,
    "end": 1803557700
  },
  "collected": null,
  "transaction": null,
  "failure_code": "insufficient_balance",
  "failure_message": "The wallet does not hold enough of any approved token to pay the 29.00 USD due."
}
```

### Events

An event records something that happened to one of your objects, such as a payment link that was paid. [Event types](#event-types) lists all of them. BITXpay keeps events for 30 days. To receive events as they happen, create a [webhook endpoint](#webhook-endpoints).

#### The event object

[Receive an event](#receive-an-event) shows a complete example.

| Field | Type | Description |
|---|---|---|
| `id` | string | The id of the event. It stays the same each time BITXpay sends the event. |
| `object` | string | Always `event`. |
| `livemode` | boolean | `true` for an event of a live object, `false` for an event of a test object. |
| `created` | timestamp | When the event happened. |
| `type` | string | One of the [event types](#event-types). |
| `api_version` | string | The API version of the object in `data.object`. Always `v2`. |
| `data` | object | What the event is about. |
| `data.object` | object | The customer, payment link, subscription or charge as it was right after the event. For `customer.deleted`, the customer as it was before. |
| `data.previous_attributes` | object or null | The fields that changed, with their old values. `null` for events that do not report a change, such as `payment_link.created`. |
| `request` | object | The API request that caused the event. |
| `request.id` | string or null | The id of the request. `null` if no API request caused the event, for example when a payer pays. |
| `request.idempotency_key` | string or null | The idempotency key of the request, if it had one. |

#### List events

```http
GET /api/v2/events
```

Returns the events of the last 30 days, newest first.

- **Scope:** `event:read`

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `type` | string | Only events of this [type](#event-types), such as `payment_link.completed`. To get all events of one kind of object, use `customer.*`, `payment_link.*`, `subscription.*` or `charge.*`. Not together with `types[]`. |
| `types[]` | array of strings | Only events of these types. Repeat the parameter for each type, up to 20 times. Not together with `type`. |

This list also accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const events = await bitxpay('GET', '/api/v2/events?type=payment_link.completed&limit=3');
```

<details>
<summary>Python and PHP</summary>

```python
events = bitxpay("GET", "/api/v2/events?type=payment_link.completed&limit=3")
```

```php
$events = bitxpay('GET', '/api/v2/events?type=payment_link.completed&limit=3');
```

</details>

**Response:** a [list](#pagination) of [events](#the-event-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | For example: you send `type` together with `types[]`, or a type that does not exist. |

#### Retrieve an event

```http
GET /api/v2/events/{id}
```

Returns one event.

- **Scope:** `event:read`
- **Path parameter:** `id`, the id of the event

**Example**

```js
const event = await bitxpay('GET', '/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b');
```

<details>
<summary>Python and PHP</summary>

```python
event = bitxpay("GET", "/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b")
```

```php
$event = bitxpay('GET', '/api/v2/events/evt_3Lp5RwX2mKq7TzVn4HcY1b');
```

</details>

**Response:** the [event](#the-event-object).

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | `resource_missing` | The event does not exist or is older than 30 days. |

### Webhook endpoints

A webhook endpoint is a URL on your server that BITXpay sends events to. [Webhooks](#webhooks) explains how to receive events and how to verify their signature.

#### The webhook endpoint object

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
| `enabled_events` | array of strings | The [event types](#event-types) the endpoint receives. `["*"]` means all types, also types that are added later. |
| `status` | string | `enabled` or `disabled`. A disabled endpoint receives no events. |
| `description` | string or null | Your own note about the endpoint. |
| `secret` | string or null | The key to [verify the signature](#verify-the-signature) of each event. Only the response that creates the endpoint shows it. In all other responses it is `null`. |
| `metadata` | object | Your own data. See [Metadata](#metadata). |

#### Create a webhook endpoint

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
| `enabled_events` | array of strings | Yes | The [event types](#event-types) to receive. For all types, also types that are added later, send `["*"]` alone. |
| `description` | string | No | Your own note about the endpoint. Up to 1,000 characters. |
| `metadata` | object | No | Your own data. See [Metadata](#metadata). |

**Example**

```js
const webhookEndpoint = await bitxpay('POST', '/api/v2/webhook_endpoints', {
  url: 'https://shop.example.com/webhooks/bitxpay',
  enabled_events: ['payment_link.completed', 'payment_link.expired'],
  description: 'Order fulfillment',
}, randomUUID());

console.log(webhookEndpoint.secret);
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "url": "https://shop.example.com/webhooks/bitxpay",
  "enabled_events": [
    "payment_link.completed",
    "payment_link.expired"
  ],
  "description": "Order fulfillment"
}
```

```python
webhook_endpoint = bitxpay("POST", "/api/v2/webhook_endpoints", {
    "url": "https://shop.example.com/webhooks/bitxpay",
    "enabled_events": ["payment_link.completed", "payment_link.expired"],
    "description": "Order fulfillment",
}, str(uuid.uuid4()))

print(webhook_endpoint["secret"])
```

```php
$webhookEndpoint = bitxpay('POST', '/api/v2/webhook_endpoints', [
    'url' => 'https://shop.example.com/webhooks/bitxpay',
    'enabled_events' => ['payment_link.completed', 'payment_link.expired'],
    'description' => 'Order fulfillment',
], bin2hex(random_bytes(16)));

echo $webhookEndpoint['secret'];
```

</details>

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

#### List webhook endpoints

```http
GET /api/v2/webhook_endpoints
```

Returns your webhook endpoints, newest first. Webhooks that you added in the dashboard belong to API v1 and are not in the list.

- **Scope:** `webhook:read`

This list accepts the [pagination parameters](#pagination): `limit`, `starting_after`, `ending_before` and `created`.

**Example**

```js
const webhookEndpoints = await bitxpay('GET', '/api/v2/webhook_endpoints');
```

<details>
<summary>Python and PHP</summary>

```python
webhook_endpoints = bitxpay("GET", "/api/v2/webhook_endpoints")
```

```php
$webhookEndpoints = bitxpay('GET', '/api/v2/webhook_endpoints');
```

</details>

**Response:** a [list](#pagination) of [webhook endpoints](#the-webhook-endpoint-object).

#### Retrieve a webhook endpoint

```http
GET /api/v2/webhook_endpoints/{id}
```

Returns one webhook endpoint.

- **Scope:** `webhook:read`
- **Path parameter:** `id`, the id of the webhook endpoint

**Example**

```js
const webhookEndpoint = await bitxpay('GET', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

<details>
<summary>Python and PHP</summary>

```python
webhook_endpoint = bitxpay("GET", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d")
```

```php
$webhookEndpoint = bitxpay('GET', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

</details>

**Response:** the [webhook endpoint](#the-webhook-endpoint-object). Its `secret` is `null`.

#### Update a webhook endpoint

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
| `enabled_events` | array of strings | No | The [event types](#event-types) to receive. They replace the current list. |
| `description` | string | No | Your own note about the endpoint. `null` removes it. Up to 1,000 characters. |
| `status` | string | No | `disabled` stops the events and cancels open retries. `enabled` starts them again, for events that happen from then on. |
| `metadata` | object | No | Your own data. Only the keys you send change. See [Metadata](#metadata). |

**Example**

```js
const webhookEndpoint = await bitxpay('POST', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d', {
  enabled_events: ['*'],
});
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "enabled_events": [
    "*"
  ]
}
```

```python
webhook_endpoint = bitxpay("POST", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d", {
    "enabled_events": ["*"],
})
```

```php
$webhookEndpoint = bitxpay('POST', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d', [
    'enabled_events' => ['*'],
]);
```

</details>

**Response:** the [webhook endpoint](#the-webhook-endpoint-object) with the new values.

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | The same reasons as when you create a webhook endpoint. |

#### Delete a webhook endpoint

```http
DELETE /api/v2/webhook_endpoints/{id}
```

Deletes a webhook endpoint. BITXpay stops sending events to it, also the ones it would have sent again. You cannot undo this.

- **Scope:** `webhook:write`
- **Path parameter:** `id`, the id of the webhook endpoint

**Example**

```js
const deleted = await bitxpay('DELETE', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

<details>
<summary>Python and PHP</summary>

```python
deleted = bitxpay("DELETE", "/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d")
```

```php
$deleted = bitxpay('DELETE', '/api/v2/webhook_endpoints/we_5Hk2QzW9nTx4LmRv7BpC3d');
```

</details>

**Response:** the id of the webhook endpoint, with `deleted`:

```json
{
  "id": "we_5Hk2QzW9nTx4LmRv7BpC3d",
  "object": "webhook_endpoint",
  "deleted": true
}
```

### Test helpers

Test helpers simulate what happens outside your integration, such as a payer who pays. They work with test keys only. A live key gets `livemode_unsupported`.

#### Simulate a payment

```http
POST /api/v2/test_helpers/payment_links/{id}/simulate_payment
```

Plays a payer on the payment page of an open payment link. [Test mode](#test-mode) shows what each `outcome` does to the link.

- **Scope:** `payment_link:write`
- **Path parameter:** `id`, the id of the payment link
- **Idempotency key:** optional
- **Event:** `payment_link.completed`, `payment_link.partially_paid` or `payment_link.expired`

**Body parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `outcome` | string | Yes | What the payer does. `paid`: pays the amount. `partially_paid`: pays half of it. `overpaid`: pays 120% of it. `expired`: pays nothing until the time is over, which is possible only for an unpaid link. |
| `expand` | array of strings | No | Related objects to include in the response: `customer`. See [Expand related objects](#expand-related-objects). |

**Example**

```js
const paymentLink = await bitxpay('POST', '/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment', {
  outcome: 'paid',
});
```

<details>
<summary>JSON body, Python and PHP</summary>

```json
{
  "outcome": "paid"
}
```

```python
payment_link = bitxpay("POST", "/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment", {
    "outcome": "paid",
})
```

```php
$paymentLink = bitxpay('POST', '/api/v2/test_helpers/payment_links/plink_7Rw2NcX5kHq9TzLm3BvJ6s/simulate_payment', [
    'outcome' => 'paid',
]);
```

</details>

**Response:** the [payment link](#the-payment-link-object) as the payment left it. After `paid`, these fields have changed:

```json
{
  "status": "complete",
  "payment_status": "paid",
  "completed_at": 1797163275
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `livemode_unsupported` | You use a live key. |
| 400 | `parameter_missing` | `outcome` is missing. |
| 400 | `payment_link_not_open` | The link is already `complete` or `expired`, or its `starts_at` is in the future. |
| 400 | `payment_link_not_editable` | You send `expired`, but a part of the amount has already arrived. |
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |

## Migrate from API v1

API v2 replaces the v1 merchant endpoints under `/api/v1/payment_links` and `/api/v1/merchant/`. v1 keeps working while you migrate, and both versions see the same payment links, plans and subscriptions. So you can move one endpoint at a time. We will announce the end of v1 in advance, with a date.

The BITXpay SDKs for JavaScript, Python and PHP call v1. For v2, use the [signing helper](#signing-helper) in this document.

### What changes in every request

| Topic | v1 | v2 |
|---|---|---|
| Signed text | Method, path, timestamp and body, one after another | [Six lines](#sign-a-request) that also cover the query string and the idempotency key |
| Creates | No idempotency key | An `Idempotency-Key` is required |
| Response | `{"message": ..., "data": ...}` | The object itself. Errors are `{"error": ...}`. |
| Ids | UUIDs | Ids with a prefix, such as `plink_...`. v2 also accepts the UUIDs you have stored, and answers with the new id. |
| Lists | `page` and `limit`, with totals | `limit`, `starting_after` and `ending_before`, without totals |
| Times | RFC 3339, such as `2027-02-01T12:00:00Z` | Unix seconds, such as `1801483200` |
| Amounts | JSON numbers, such as `100.5` | Decimal strings, such as `"100.50"` |
| Currencies | Uppercase, such as `USD` | Lowercase, such as `usd` |
| Test mode | `is_test` on the object | The mode of the key. Objects show it as `livemode`. |
| Your own data | `webhook_metadata`, any JSON | `metadata`, up to 50 text values |
| Empty fields | Left out | Always present, as `null` |

Your v1 keys also work with v2. If a key answers `insufficient_scope`, create a new key in the dashboard. New keys have every scope.

### Payment links in v1 and v2

| v1 | v2 |
|---|---|
| `POST /api/v1/payment_links` | `POST /api/v2/payment_links` |
| `GET /api/v1/payment_links` | `GET /api/v2/payment_links` |
| `GET /api/v1/payment_links/{id}` | `GET /api/v2/payment_links/{id}` |
| `PUT /api/v1/payment_links/{id}/status` with `activate` or `deactivate` | `POST /api/v2/payment_links/{id}` with `"active": true` or `"active": false` |
| `PUT /api/v1/payment_links/{id}/status` with `expire` | `POST /api/v2/payment_links/{id}/expire` |
| `DELETE /api/v1/payment_links/{id}` | `POST /api/v2/payment_links/{id}` with `"active": false` |
| `GET /api/v1/payment_links/currencies` | `GET /api/v2/currencies` and `GET /api/v2/networks` |

These fields have new names:

| v1 field | v2 field |
|---|---|
| `payment_name` | `name` |
| `payment_url` | `url` |
| `order_id` | `reference`. v2 never creates one for you. An `order_id` that v1 generated shows as `null`. |
| `customer_id`, `customer_name`, `customer_email` | `customer`, the id of a [customer](#customers) that you create once. Its `reference` is your own id for the customer. |
| `product_name`, `product_description` | `name`, `description` |
| `cart` | None. Keep the cart in your own system, under the link's `reference`. |
| `max_uses` | None. A v2 payment link is paid once, so create one for each order. |
| `auto_fill` | None. `reference` and `customer` are optional. |
| `is_active` | `active` |
| `payment_status` | `status` and `payment_status`, as the next table shows |

| v1 `payment_status` | v2 `status` | v2 `payment_status` |
|---|---|---|
| `pending`, `processing` | `open` | `unpaid` |
| `underpaid_processing` | `open` | `partially_paid` |
| `completed` | `complete` | `paid` |
| `overpaid_completed`, `refund_requested_overpaid_completed`, `refunded_overpaid_completed` | `complete` | `overpaid` |
| `expired`, `cancelled` | `expired` | `unpaid` |
| `underpaid_expired` | `expired` | `partially_paid` |

### Subscriptions in v1 and v2

v1 has a subscriber and a subscription link. In v2 both are one [subscription](#subscriptions), from checkout to its end. The id of a v1 subscriber is also the id of its subscription: send the UUID, and v2 answers with the `sub_` id.

| v1 | v2 |
|---|---|
| `GET /api/v1/merchant/subscription_plans` | `GET /api/v2/plans` |
| `GET /api/v1/merchant/subscription_plans/{id}` | `GET /api/v2/plans/{id}` |
| `POST` and `PUT /api/v1/merchant/subscription_plans` | None. Create and change plans in the dashboard. |
| `POST /api/v1/merchant/subscribers` | `POST /api/v2/customers`, then `POST /api/v2/subscriptions` |
| `GET /api/v1/merchant/subscribers`, `GET /api/v1/merchant/subscription_links` | `GET /api/v2/subscriptions` |
| `GET /api/v1/merchant/subscribers/plan/{plan_id}` | `GET /api/v2/subscriptions?plan={id}` |
| `GET /api/v1/merchant/subscribers/invitations` | `GET /api/v2/subscriptions?status=incomplete` |
| `GET /api/v1/merchant/subscribers/{id}`, `GET /api/v1/merchant/subscription_links/{id}` | `GET /api/v2/subscriptions/{id}` |
| `PUT /api/v1/merchant/subscribers/{id}` with `status` `cancelled` | `POST /api/v2/subscriptions/{id}/cancel` |
| `PUT /api/v1/merchant/subscribers/{id}` with a name or an email | `POST /api/v2/customers/{id}` |
| None | `GET /api/v2/charges?subscription={id}`, the payments of a subscription, failed ones included |

These fields have new names:

| v1 field | v2 field |
|---|---|
| `status` of the subscriber and `status` of the link | `status` |
| `subscription_link_url` | `checkout.url`, while the subscription is `incomplete` |
| `success_return_url`, `failure_return_url` | `success_url`, `cancel_url` |
| `subscribed_at` | `start_date` |
| `trial_ends_at` | `trial_end` |
| `next_billing_at` | `current_period_end` and `next_charge_attempt` |
| `paid_periods` | `billing_cycles_completed` |
| `wallet_address` | `payer.wallet_address` |
| `webhook_metadata` | `metadata` |

v1 emails the checkout link when you create a subscriber. v2 does so only if you send `"send_email": true`.

### Move your webhooks

v1 webhooks keep receiving v1 events. v2 events go only to the [webhook endpoints](#webhook-endpoints) you create with the API. [Webhooks from the dashboard](#webhooks-from-the-dashboard) explains the difference.

1. Create a v2 webhook endpoint, and [verify its signatures](#verify-the-signature) with its own `secret`.
2. Handle both formats for a while. The same payment then arrives twice, as a v1 event and as a v2 event, so make sure you fulfill each order only once.
3. Delete the v1 webhook in the dashboard.

| v1 event | v2 event |
|---|---|
| A payment link is paid. | `payment_link.completed` |
| A payment link is paid in part. | `payment_link.partially_paid` |
| A payment link expires. | `payment_link.expired` |
| A subscription is charged. | `charge.succeeded` or `charge.failed` |
| A subscription starts, renews or is canceled. | `subscription.updated` or `subscription.canceled` |

## Support

Write to [support@bitxpay.com](mailto:support@bitxpay.com). For a failed request, include its request id, such as `req_7Kd2WmQ9xLz4TnRb`, and the environment. Never send your private key or a webhook secret.
