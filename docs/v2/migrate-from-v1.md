---
title: "Migrate from API v1"
description: "API v2 replaces the v1 merchant endpoints under /api/v1/payment_links and /api/v1/merchant/."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Migrate from API v1

API v2 replaces the v1 merchant endpoints under `/api/v1/payment_links` and `/api/v1/merchant/`. v1 keeps working while you migrate, and both versions see the same payment links, plans and subscriptions. So you can move one endpoint at a time. We will announce the end of v1 in advance, with a date.

The BITXpay SDKs for JavaScript, Python and PHP call v1. For v2, use the [signing helper](/v2/authentication#signing-helper) in this documentation.

## What changes in every request

| Topic | v1 | v2 |
|---|---|---|
| Signed text | Method, path, timestamp and body, one after another | [Six lines](/v2/authentication#sign-a-request) that also cover the query string and the idempotency key |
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

## Payment links in v1 and v2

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
| `customer_id`, `customer_name`, `customer_email` | `customer`, the id of a [customer](/v2/reference/customers) that you create once. Its `reference` is your own id for the customer. |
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

## Subscriptions in v1 and v2

v1 has a subscriber and a subscription link. In v2 both are one [subscription](/v2/reference/subscriptions), from checkout to its end. The id of a v1 subscriber is also the id of its subscription: send the UUID, and v2 answers with the `sub_` id.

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

## Move your webhooks

v1 webhooks keep receiving v1 events. v2 events go only to the [webhook endpoints](/v2/reference/webhook-endpoints) you create with the API. [Webhooks from the dashboard](/v2/webhooks#webhooks-from-the-dashboard) explains the difference.

1. Create a v2 webhook endpoint, and [verify its signatures](/v2/webhooks#verify-the-signature) with its own `secret`.
2. Handle both formats for a while. The same payment then arrives twice, as a v1 event and as a v2 event, so make sure you fulfill each order only once.
3. Delete the v1 webhook in the dashboard.

| v1 event | v2 event |
|---|---|
| A payment link is paid. | `payment_link.completed` |
| A payment link is paid in part. | `payment_link.partially_paid` |
| A payment link expires. | `payment_link.expired` |
| A subscription is charged. | `charge.succeeded` or `charge.failed` |
| A subscription starts, renews or is canceled. | `subscription.updated` or `subscription.canceled` |
