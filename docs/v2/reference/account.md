---
title: "Account"
description: "An account is your merchant account at BITXpay. Every API key belongs to one account."
---

<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->

# Account

An account is your merchant account at BITXpay. Every API key belongs to one account.

## The account object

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
| `livemode` | boolean | `true` for a live API key, `false` for a test key. See [Live and test keys](/v2/authentication#live-and-test-keys). |
| `status` | string | The account status, such as `active`. Separate from the verification status. |
| `created` | timestamp | When the account was created, as Unix seconds. |
| `profile` | object | Display name, logo, website and profile completion. See [Account profile](#account-profile). |
| `contact` | object | The account's email address and phone number. See [Account contact](#account-contact). |
| `address` | object | The account address. See [Account address fields](#account-address-fields). |
| `individual` | object or null | Personal details for an individual account; `null` for a business account. See [Individual details](#individual-details). |
| `business` | object or null | Business details for a business account; `null` for an individual account. See [Business details](#business-details). |
| `tax_ids` | array of objects | Tax identifiers. An empty array when none are present. See [Account tax identifiers](#account-tax-identifiers). |
| `verification` | object | Account verification and KYC details. See [Account verification](#account-verification). |

### Account profile

| Field | Type | Description |
|---|---|---|
| `profile.display_name` | string or null | The account's display name. |
| `profile.logo_url` | string or null | The URL of the profile logo, or `null` when unset. |
| `profile.website` | string or null | The account's website, or `null` when unset. |
| `profile.completed` | boolean | Whether the profile is complete. Does not indicate KYC verification. |

### Account contact

| Field | Type | Description |
|---|---|---|
| `contact.email` | string | The email address of the account. |
| `contact.phone` | string or null | The phone number, or `null` when unset. |

### Account address fields

Both `address` and `individual.residential_address` use these fields. Address fields without a value are returned as `null`.

| Field | Type | Description |
|---|---|---|
| `line1` | string or null | Street address. |
| `city` | string or null | City. |
| `state` | string or null | State, province or region. |
| `postal_code` | string or null | Postal or ZIP code. |
| `country` | string or null | Country code, such as `US` or `PK`. |

### Individual details

The `individual` object is populated for `type: "individual"`.

| Field | Type | Description |
|---|---|---|
| `individual.first_name` | string or null | First name. |
| `individual.last_name` | string or null | Last name. |
| `individual.date_of_birth` | string or null | Date of birth in `YYYY-MM-DD` format. |
| `individual.citizenship` | string or null | Country of citizenship, or `null` when unset. |
| `individual.country_of_birth` | string or null | Country of birth, or `null` when unset. |
| `individual.residential_address` | object | Residential address, using the [account address fields](#account-address-fields). |

### Business details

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

### Account tax identifiers

Each object in `tax_ids` has these fields:

| Field | Type | Description |
|---|---|---|
| `type` | string | Tax identifier type, such as `vat`. |
| `value` | string | Tax identifier value. |
| `country` | string or null | Country associated with the tax identifier, or `null` when unset. |

### Account verification

| Field | Type | Description |
|---|---|---|
| `verification.status` | string | Account verification status, such as `pending`. |
| `verification.kyc_status` | string | Know Your Customer (KYC) status, such as `pending`. |
| `verification.kyc_verified` | boolean | Whether KYC verification has completed successfully. |

An account can have `status: "active"` while verification is `pending` and `profile.completed` is `false`, as shown in both examples.

## Retrieve the account

```http
GET /api/v2/account
```

Returns the account of your API key. It is a good first request, because it shows that your key and your signature work.

- **Authentication:** [signed API key request](/v2/authentication#sign-a-request).
- **Scope:** none.
- **Parameters:** none. No account id or request body is needed.

**Example**

::: code-group

```js [Node.js]
const account = await bitxpay('GET', '/api/v2/account');
```

```python [Python]
account = bitxpay("GET", "/api/v2/account")
```

```php [PHP]
$account = bitxpay('GET', '/api/v2/account');
```

:::

**Response:** `200 OK` with the [account object](#the-account-object) directly, without a wrapper. The response includes either business or individual details according to the account's `type`.
