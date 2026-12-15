---
title: "API reference"
description: "Every endpoint of the BITXpay Merchant API v2 with its scope, and the errors that all endpoints share."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# API reference

All paths start with the address of the environment: `https://api.bitxpay.com` in production, `https://sandboxapi.bitxpay.com` in the sandbox.

The examples use the [signing helper](/v2/authentication#signing-helper), which signs and sends each request. The Node.js examples also need `import { randomUUID } from 'node:crypto';`, and the Python examples need `import uuid`.

## All endpoints

| Endpoint | What it does | Scope |
|---|---|---|
| `GET /account` | [Retrieve the account](/v2/reference/account#retrieve-the-account) | None |
| `GET /currencies` | [List currencies](/v2/reference/currencies#list-currencies) | None |
| `GET /networks` | [List networks](/v2/reference/networks#list-networks) | None |
| `POST /customers` | [Create a customer](/v2/reference/customers#create-a-customer) | `customer:write` |
| `GET /customers` | [List customers](/v2/reference/customers#list-customers) | `customer:read` |
| `GET /customers/{id}` | [Retrieve a customer](/v2/reference/customers#retrieve-a-customer) | `customer:read` |
| `POST /customers/{id}` | [Update a customer](/v2/reference/customers#update-a-customer) | `customer:write` |
| `DELETE /customers/{id}` | [Delete a customer](/v2/reference/customers#delete-a-customer) | `customer:write` |
| `POST /payment_links` | [Create a payment link](/v2/reference/payment-links#create-a-payment-link) | `payment_link:write` |
| `GET /payment_links` | [List payment links](/v2/reference/payment-links#list-payment-links) | `payment_link:read` |
| `GET /payment_links/{id}` | [Retrieve a payment link](/v2/reference/payment-links#retrieve-a-payment-link) | `payment_link:read` |
| `POST /payment_links/{id}` | [Update a payment link](/v2/reference/payment-links#update-a-payment-link) | `payment_link:write` |
| `POST /payment_links/{id}/expire` | [Expire a payment link](/v2/reference/payment-links#expire-a-payment-link) | `payment_link:write` |
| `GET /payment_links/{id}/payments` | [List payments of a payment link](/v2/reference/payments#list-payments-of-a-payment-link) | `payment_link:read` |
| `GET /plans` | [List plans](/v2/reference/plans#list-plans) | `subscription:read` |
| `GET /plans/{id}` | [Retrieve a plan](/v2/reference/plans#retrieve-a-plan) | `subscription:read` |
| `POST /subscriptions` | [Create a subscription](/v2/reference/subscriptions#create-a-subscription) | `subscription:write` |
| `GET /subscriptions` | [List subscriptions](/v2/reference/subscriptions#list-subscriptions) | `subscription:read` |
| `GET /subscriptions/{id}` | [Retrieve a subscription](/v2/reference/subscriptions#retrieve-a-subscription) | `subscription:read` |
| `POST /subscriptions/{id}` | [Update a subscription](/v2/reference/subscriptions#update-a-subscription) | `subscription:write` |
| `POST /subscriptions/{id}/cancel` | [Cancel a subscription](/v2/reference/subscriptions#cancel-a-subscription) | `subscription:write` |
| `GET /charges` | [List charges](/v2/reference/charges#list-charges) | `subscription:read` |
| `GET /charges/{id}` | [Retrieve a charge](/v2/reference/charges#retrieve-a-charge) | `subscription:read` |
| `GET /events` | [List events](/v2/reference/events#list-events) | `event:read` |
| `GET /events/{id}` | [Retrieve an event](/v2/reference/events#retrieve-an-event) | `event:read` |
| `POST /webhook_endpoints` | [Create a webhook endpoint](/v2/reference/webhook-endpoints#create-a-webhook-endpoint) | `webhook:write` |
| `GET /webhook_endpoints` | [List webhook endpoints](/v2/reference/webhook-endpoints#list-webhook-endpoints) | `webhook:read` |
| `GET /webhook_endpoints/{id}` | [Retrieve a webhook endpoint](/v2/reference/webhook-endpoints#retrieve-a-webhook-endpoint) | `webhook:read` |
| `POST /webhook_endpoints/{id}` | [Update a webhook endpoint](/v2/reference/webhook-endpoints#update-a-webhook-endpoint) | `webhook:write` |
| `DELETE /webhook_endpoints/{id}` | [Delete a webhook endpoint](/v2/reference/webhook-endpoints#delete-a-webhook-endpoint) | `webhook:write` |
| `POST /test_helpers/payment_links/{id}/simulate_payment` | [Simulate a payment](/v2/reference/test-helpers#simulate-a-payment) | `payment_link:write` |

The paths in this table leave out `/api/v2`, which is the same for all endpoints.

## Common errors

These errors can come from every endpoint. The sections below list only the errors that are special to one endpoint. [Error codes](/v2/errors#error-codes) has the complete list.

| Status | Code | When |
|---|---|---|
| 400 | `parameter_invalid` | A parameter has a wrong type, format or value. |
| 400 | `parameter_unknown` | You send a parameter that the endpoint does not have. |
| 400 | `body_invalid` | The body is not a JSON object. |
| 400 | `idempotency_key_missing`, `idempotency_key_invalid`, `idempotency_key_reused` | See [Idempotent requests](/v2/making-requests#idempotent-requests). |
| 401 | `api_key_invalid`, `api_key_expired`, `timestamp_invalid`, `timestamp_out_of_range`, `signature_invalid` | See [Authentication errors](/v2/authentication#authentication-errors). |
| 403 | `insufficient_scope` | The API key does not have the scope of the endpoint. |
| 403 | `account_inactive` | The account cannot use the API. |
| 404 | `resource_missing` | The object in the path does not exist, or belongs to another account or mode. |
| 409 | `idempotency_key_in_use` | A request with the same idempotency key is still running. |
| 429 | `rate_limited` | The API key made too many requests. See [Rate limits](/v2/making-requests#rate-limits). |
| 500 | `internal_error` | Something went wrong at BITXpay. Send the request again. |
