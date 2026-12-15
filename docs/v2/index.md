---
title: "Merchant API v2"
description: "The BITXpay Merchant API lets your server accept crypto payments."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# BITXpay Merchant API v2

The BITXpay Merchant API lets your server accept crypto payments. Create payment links and subscriptions, follow their payments, and receive a signed event each time something happens.

This documentation has two parts. The guides explain the integration step by step. The [API reference](/v2/reference/) describes every endpoint, object and field.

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

## What you can build

- **One-time payments.** Create a [payment link](/v2/reference/payment-links) for an amount and send the payer to its page. BITXpay hosts the page, where the payer chooses a network and an asset and pays from their wallet.
- **Recurring payments.** Create a [subscription](/v2/reference/subscriptions) to one of your plans. The customer authorizes it once from their wallet, and BITXpay collects the payment for each billing period.
- **Automatic updates.** Register a [webhook endpoint](/v2/reference/webhook-endpoints). BITXpay sends it a signed event when a payment arrives, a charge fails or a subscription ends.

The API is a REST API: your server sends JSON requests and reads JSON responses. Call it only from your server. A browser or a mobile app would expose your private key.

## How a payment works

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

## Objects

| Object | What it is | Id prefix |
|---|---|---|
| [Account](/v2/reference/account) | Your merchant account. | `acct_` |
| [Customer](/v2/reference/customers) | A person or business you take payments from. | `cus_` |
| [Payment link](/v2/reference/payment-links) | A request for one amount, with its own payment page. | `plink_` |
| [Payment](/v2/reference/payments) | One transfer a payer made to a payment link. | `py_` |
| [Plan](/v2/reference/plans) | What a subscription charges, and how often. You create plans in the dashboard. | `plan_` |
| [Subscription](/v2/reference/subscriptions) | A customer's subscription to a plan, from checkout to its end. | `sub_` |
| [Charge](/v2/reference/charges) | One attempt to collect a subscription's payment. | `ch_` |
| [Event](/v2/reference/events) | A record of something that happened to one of your objects. | `evt_` |
| [Webhook endpoint](/v2/reference/webhook-endpoints) | A URL of yours that BITXpay sends events to. | `we_` |

## Environments

BITXpay has two environments. Each has its own dashboard, accounts, API keys and data.

| | Production | Sandbox |
|---|---|---|
| API | `https://api.bitxpay.com/api/v2` | `https://sandboxapi.bitxpay.com/api/v2` |
| Dashboard | [app.bitxpay.com](https://app.bitxpay.com) | [sandbox.bitxpay.com](https://sandbox.bitxpay.com) |
| Purpose | Your real business | Building and trying your integration |

A key works only in the environment whose dashboard created it.

::: warning
The sandbox does not simulate payments. A payment made there with a live key is a real transaction on the network the payer chose. Only a test key simulates payments. Read [Testing](/v2/testing) before you make your first payment.
:::

## Conventions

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

## Support

Write to [support@bitxpay.com](mailto:support@bitxpay.com). For a failed request, include its request id, such as `req_7Kd2WmQ9xLz4TnRb`, and the environment. Never send your private key or a webhook secret.
