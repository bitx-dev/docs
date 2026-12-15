---
layout: home
title: BITXpay
titleTemplate: Cryptocurrency Payment Gateway

hero:
  name: BITXpay
  text: Global Payment Infrastructure
  tagline: Enterprise-grade cryptocurrency payment gateway. Move value globally with speed, security, and full compliance.
  actions:
    - theme: brand
      text: "Get Started →"
      link: /v2/
    - theme: alt
      text: API References
      link: /v2/reference/

features:
  - icon:
      src: /icons/multi-network.svg
      alt: Multi-network support
      width: 30
      height: 30
      wrap: true
    title: Multi-Network Support
    details: Accept payments across 16 blockchain networks including Bitcoin, Ethereum, Solana, and 13 EVM-compatible chains.
  - icon:
      src: /icons/security.svg
      alt: Enterprise Security
      width: 30
      height: 30
      wrap: true
    title: Enterprise Security
    details: Bank-grade security with Ed25519 signature authentication, encrypted communications, and regulatory compliance.
  - icon:
      src: /icons/realtime-settlement.svg
      alt: Real-Time Settlement
      width: 30
      height: 30
      wrap: true
    title: Real-Time Settlement
    details: Process payments 24/7 with instant on-chain confirmations and real-time webhook notifications.
  - icon:
      src: /icons/self-custodial.svg
      alt: Self-Custodial Wallet
      width: 30
      height: 30
      wrap: true
    title: Self-Custodial
    details: Full ownership and control of your funds. No third-party custody—your keys, your crypto.
  - icon:
      src: /icons/crypto-to-fiat-bridge.svg
      alt: Crypto-to-Fiat Bridge
      width: 30
      height: 30
      wrap: true
    title: Crypto-to-Fiat Bridge
    details: Seamless conversion between cryptocurrencies and 30+ local currencies for global settlement.
  - icon:
      src: /icons/developer-first-api.svg
      alt: Developer-First APIs
      width: 30
      height: 30
      wrap: true
    title: Developer-First APIs
    details: RESTful APIs, comprehensive SDKs, and detailed documentation for rapid integration.
---

<script setup>
import { withBase } from 'vitepress'
</script>

<!-- ## Popular Resources -->

<section class="popular-resources-section">
<h2  class="doc-resources-title">Popular Resources</h2>
<div class="popular-resources">
  <a :href="withBase('/v2/quickstart')" class="resource-card">
    <div class="resource-icon">
      <img :src="withBase('/icons/quick-start.svg')" alt="" />
    </div>
    <div class="resource-content">
      <h4>Quickstart</h4>
      <p>From a new API key to a paid payment link</p>
    </div>
  </a>
  <a :href="withBase('/v2/authentication')" class="resource-card">
    <div class="resource-icon">
      <img :src="withBase('/icons/authentication.svg')" alt="" />
    </div>
    <div class="resource-content">
      <h4>Authentication</h4>
      <p>Sign every request with your API key</p>
    </div>
  </a>
  <a :href="withBase('/v2/reference/networks')" class="resource-card">
    <div class="resource-icon">
      <img :src="withBase('/icons/networks.svg')" alt="" />
    </div>
    <div class="resource-content">
      <h4>Networks</h4>
      <p>Networks and assets your payers can use</p>
    </div>
  </a>
  <a :href="withBase('/v2/reference/payment-links')" class="resource-card">
    <div class="resource-icon">
      <img :src="withBase('/icons/payment-api.svg')" alt="" />
    </div>
    <div class="resource-content">
      <h4>Payment Links API</h4>
      <p>Create and manage payment links</p>
    </div>
  </a>
  <a :href="withBase('/v2/webhooks')" class="resource-card">
    <div class="resource-icon">
      <img :src="withBase('/icons/developer-first-api.svg')" alt="" />
    </div>
    <div class="resource-content">
      <h4>Webhooks</h4>
      <p>Receive a signed event for every change</p>
    </div>
  </a>
</div>
</section>

<!-- Documentation Overview -->

<section class="doc-overview" aria-labelledby="doc-overview-title">
<h2 id="doc-overview-title" class="doc-overview-title">Documentation Overview</h2>

<div class="doc-sections">
<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/introduction.svg')" alt="" />
    </div>
    <h3>Get Started</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Everything you need to integrate BITXpay into your application</p>
    <ul class="doc-links">
      <li><a :href="withBase('/v2/')">Overview</a></li>
      <li><a :href="withBase('/v2/quickstart')">Quickstart</a></li>
      <li><a :href="withBase('/v2/authentication')">Authentication</a></li>
      <li><a :href="withBase('/v2/making-requests')">Making Requests</a></li>
      <li><a :href="withBase('/v2/errors')">Errors</a></li>
    </ul>
  </div>
</div>

<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/integration.svg')" alt="" />
    </div>
    <h3>Guides</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Step-by-step guides for payments, subscriptions and events</p>
    <ul class="doc-links">
      <li><a :href="withBase('/v2/payment-links')">Accept Payments with Payment Links</a></li>
      <li><a :href="withBase('/v2/subscriptions')">Sell Subscriptions</a></li>
      <li><a :href="withBase('/v2/webhooks')">Webhooks</a></li>
    </ul>
  </div>
</div>

<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/api-reference.svg')" alt="" />
    </div>
    <h3>API Reference</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Every endpoint, object and field</p>
    <ul class="doc-links">
      <li><a :href="withBase('/v2/reference/')">All Endpoints</a></li>
      <li><a :href="withBase('/v2/reference/customers')">Customers</a></li>
      <li><a :href="withBase('/v2/reference/payment-links')">Payment Links</a></li>
      <li><a :href="withBase('/v2/reference/subscriptions')">Subscriptions</a></li>
      <li><a :href="withBase('/v2/reference/webhook-endpoints')">Webhook Endpoints</a></li>
    </ul>
  </div>
</div>

<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/tools.svg')" alt="" />
    </div>
    <h3>Testing</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Test your integration before you accept real payments</p>
    <ul class="doc-links">
      <li><a :href="withBase('/v2/testing')">Testing</a></li>
      <li><a :href="withBase('/v2/go-live-checklist')">Go-Live Checklist</a></li>
    </ul>
  </div>
</div>

<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/security-v2.svg')" alt="" />
    </div>
    <h3>Migration</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Move an existing integration from API v1</p>
    <ul class="doc-links">
      <li><a :href="withBase('/v2/migrate-from-v1')">Migrate from API v1</a></li>
      <li><a :href="withBase('/get-started/')">API v1 Documentation</a></li>
    </ul>
  </div>
</div>

<div class="doc-card">
  <div class="doc-card-header">
    <div class="doc-icon">
      <img :src="withBase('/icons/contribute.svg')" alt="" />
    </div>
    <h3>Contribute</h3>
  </div>
  <div class="doc-card-desc-container">
    <p class="doc-card-desc">Help us improve BITXpay documentation</p>
    <ul class="doc-links">
      <li><a :href="withBase('/contribution/')">Contribution Guidelines</a></li>
    </ul>
  </div>
</div>

</div>

</section>
