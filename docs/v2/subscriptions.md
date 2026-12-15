---
title: "Sell subscriptions"
description: "A subscription charges a customer's wallet for a plan each billing period. The customer authorizes the charges once, on chain, from their own wallet."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Sell subscriptions

A subscription charges a customer's wallet for a [plan](/v2/reference/plans) each billing period. The customer authorizes the charges once, on chain, from their own wallet. BITXpay then collects each payment when it is due.

::: warning
Subscriptions have no test mode. Every charge moves real funds. This is also true in the sandbox when the plan is on a real network. To try subscriptions, use a plan with a very small amount.
:::

## How a subscription works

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

## Start a subscription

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

## Follow the status of a subscription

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

## When a charge fails

A failed charge has a `failure_code`:

| Code | Reason | What helps |
|---|---|---|
| `insufficient_balance` | The wallet did not hold enough of any token the customer authorized. | Ask the customer to add funds. |
| `insufficient_allowance` | The wallet's on-chain authorization did not cover the amount. | Ask the customer to authorize a higher amount from their wallet. Otherwise cancel the subscription and create a new one. |
| `quote_unavailable` | BITXpay could not price the amount in the customer's tokens. | Nothing. BITXpay tries again, and this failure does not count toward `unpaid`. |
| `processing_error` | The charge could not be completed. | Nothing at first. Contact support if it happens again. |

BITXpay makes each new attempt as a new charge. After several failures in a row, the subscription becomes `unpaid`. The plan sets how many, in `onchain.cancel_after_missed`. The default is 5.

## Cancel or replace a subscription

`POST /subscriptions/{id}/cancel` ends a subscription at once. BITXpay does not charge it again. `current_period_end` still shows until when the customer has paid.

The customer's wallet keeps its on-chain authorization until the customer revokes it there. A customer can also cancel from their own wallet. The reason is then `revoked_onchain`.

A subscription cannot change its plan or its customer. Cancel it and create a new one instead.
