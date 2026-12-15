---
title: "Networks"
description: "These are the networks your payers can pay on, with the assets BITXpay accepts on each of them."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Networks

These are the networks your payers can pay on, with the assets BITXpay accepts on each of them.

## The network object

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

## Network ids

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

## List networks

```http
GET /api/v2/networks
```

Returns all networks that payers can use right now, sorted by id. The list comes complete, without pages.

- **Scope:** none

**Example**

::: code-group

```js [Node.js]
const networks = await bitxpay('GET', '/api/v2/networks');
```

```python [Python]
networks = bitxpay("GET", "/api/v2/networks")
```

```php [PHP]
$networks = bitxpay('GET', '/api/v2/networks');
```

:::

**Response:** a [list](/v2/making-requests#pagination) of [networks](#the-network-object). Its `has_more` is always `false`.

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | `service_unavailable` | A service this request needs is not available right now. Send the request again later. |
