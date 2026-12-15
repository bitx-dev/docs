---
title: "Authentication"
description: "Every request carries the id of your API key and a signature made with the key's private key."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Authentication

Every request carries the id of your API key and a signature made with the key's private key. BITXpay keeps only the matching public key, so nobody else can sign requests for your account.

## Create an API key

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

## Live and test keys

Every key has a mode, which cannot change:

| | Live key | Test key |
|---|---|---|
| Payments | Real transactions with real funds | Simulated. No funds move. |
| Objects it works on | Live objects, with `"livemode": true` | Test objects, with `"livemode": false` |
| Customers, payment links, events, webhook endpoints | Yes | Yes |
| Plans, subscriptions, charges | Yes | No: `testmode_unsupported` |
| [Test helpers](/v2/reference/test-helpers) | No: `livemode_unsupported` | Yes |
| [Rate limit](/v2/making-requests#rate-limits) | 100 requests per second | 25 requests per second |

Live and test objects are separate. A test key never sees a live object, and a live key never sees a test object.

The mode belongs to the key, not to the environment. An object created in the sandbox with a live key has `"livemode": true`.

::: info
The dashboard creates live keys only. It does not offer test keys yet.
:::

## Scopes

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

Reading the account, the currencies and the networks needs no scope. The [endpoint list](/v2/reference/#all-endpoints) shows the scope of each endpoint.

## Sign a request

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

## Signing helper

Copy the helper for your language. It takes the method, the path, the body and the idempotency key. It returns the object in the response, or throws an error with the API's error code. All examples in this documentation use it.

### Node.js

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

### Python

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

### PHP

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

### Shell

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

## Check your signing code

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

::: warning
This private key is public. Use it only for this check.
:::

## Keep your keys safe

- Store the private key in a secret manager or an environment variable. Never commit it to a repository, log it or send it in a message.
- Use the key only on your server, never in a web page or a mobile app.
- Use a different key for each system, so you can replace one without stopping the others.
- To replace a key, create a new one, move your server to it, then remove the old key on the **API Keys** page. A removed key stops working at once.

## Authentication errors

| Status | Code | What to do |
|---|---|---|
| 401 | `api_key_invalid` | `X-API-Key` is missing, unknown or removed. Check the key id, and that the key belongs to the environment you call. |
| 401 | `api_key_expired` | The key has passed its expiry date. Create a new key. |
| 401 | `timestamp_invalid` | `X-API-Timestamp` is missing or is not in RFC 3339 format. |
| 401 | `timestamp_out_of_range` | The timestamp is more than five minutes from BITXpay's clock. Sign each request just before you send it, and synchronize your server's clock. |
| 401 | `signature_invalid` | The signature is missing or does not match. [Check your signing code](#check-your-signing-code). |
| 401 | No code in the response | The path is wrong. Compare it with the [list of endpoints](/v2/reference/#all-endpoints). |
| 403 | `insufficient_scope` | The key does not have the scope the request needs. Create a new key in the dashboard: it has every scope. |
| 403 | `account_inactive` | The account cannot use the API. Contact support. |
