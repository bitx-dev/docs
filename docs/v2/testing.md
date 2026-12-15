---
title: "Testing"
description: "How to test a BITXpay integration: test mode, the sandbox and the API console."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Testing

You can test in two ways. The important difference is whether real funds move:

| | Test key | Live key in the sandbox |
|---|---|---|
| Payments | Simulated. No funds move. | Real transactions on the networks that `GET /networks` lists |
| Payment links, customers, events, webhook endpoints | Yes | Yes |
| Plans, subscriptions, charges | No | Yes |
| Environment | Sandbox or production | Sandbox |

## Test mode

Test mode is on when you sign requests with a [test key](/v2/authentication#live-and-test-keys). Everything works as in live mode, with two differences: your objects have `"livemode": false`, and no payer can pay your payment links. You simulate the payment instead.

::: info
The dashboard does not offer test keys yet. See [Live and test keys](/v2/authentication#live-and-test-keys).
:::

Use the test helper [simulate a payment](/v2/reference/test-helpers#simulate-a-payment). It plays the payer and returns the link as the payment left it:

| `outcome` | What the simulated payer does | The link becomes |
|---|---|---|
| `paid` | Pays the amount. | `complete`, `paid` |
| `partially_paid` | Pays half of the amount. | `open`, `partially_paid` |
| `overpaid` | Pays 120% of the amount. | `complete`, `overpaid` |
| `expired` | Pays nothing until the time is over. Only for unpaid links. | `expired`, `unpaid` |

Test webhook endpoints receive the same events as live ones. So you can test the whole way, from creating a link to fulfilling the order.

## The sandbox

The sandbox is a separate environment with its own dashboard, accounts and keys. It is the place to try your integration with real wallets, and the only place besides production to try subscriptions.

Most requests move no funds, also with a live key. You can create customers, create, change and expire payment links, and receive the events. Only a payment or the charge of a subscription moves funds.

::: warning
Check the networks before you pay anything in the sandbox. `GET /networks` lists the networks it accepts. Ids such as `base` and `ethereum` are the real networks, and payments there use real funds. Test networks have ids of their own, such as `base-sepolia`. The [list of network ids](/v2/reference/networks#network-ids) shows which is which.
:::

## API console

The API console runs complete flows in your browser, step by step: a payment link from creation to its event, webhook endpoints, a subscription, and the most common errors. It shows every request and response, so it is a good way to see the API work before you write code.

| Environment | Address |
|---|---|
| Sandbox | [sandboxapi.bitxpay.com/docs/v2/console](https://sandboxapi.bitxpay.com/docs/v2/console) |
| Production | [api.bitxpay.com/docs/v2/console](https://api.bitxpay.com/docs/v2/console) |

Connect it with an API key of the same environment. The console signs requests in your browser. It never sends or stores the private key.

The payment link flow needs a test key. The subscription flow needs a live key, and its charges are real. The other flows work with both.

## What to test

- A link that is paid, one that is paid in part, one that is overpaid and one that expires.
- An event that arrives twice. Your code must fulfill the order only once.
- An event with a wrong signature. Your code must answer `400`.
- A request that you send twice with the same idempotency key.
- A wrong parameter. Your code must write `code`, `message` and `request_id` to its log.
