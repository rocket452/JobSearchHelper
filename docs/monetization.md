# Monetization Setup

Chrome Web Store Payments are deprecated, so ApplySignal uses ExtensionPay for checkout, paid-user login, and subscription management. See the Chrome developer note: https://developer.chrome.com/docs/webstore/cws-payments-deprecation

## Plans

- Free: scores up to 60 new jobs per day.
- Pro: removes the daily scoring cap when ExtensionPay reports the user as paid.

## ExtensionPay Setup

1. Create an ExtensionPay account at https://extensionpay.com/.
2. Register ApplySignal in ExtensionPay.
3. In `billing.js`, set `EXTENSIONPAY_EXTENSION_ID` to the id registered in ExtensionPay.
4. Optionally set `EXTENSIONPAY_PLAN_NICKNAME` if you want the Upgrade button to open a specific plan directly.
5. Configure monthly, yearly, one-time, or trial settings in ExtensionPay.

The current default id is:

```js
const EXTENSIONPAY_EXTENSION_ID = 'applysignal';
```

Register that same id in ExtensionPay, or change the constant before packaging.

## Runtime Flow

- `ExtPay.js` is bundled locally; the extension does not execute remote JavaScript.
- `background.js` initializes ExtensionPay with `extpay.startBackground()`.
- The popup calls `extpay.getUser()` and writes normalized local plan state to `chrome.storage.local` under `applysignalBilling`.
- LinkedIn content scripts read `applysignalBilling` only; they do not call ExtensionPay directly.
- The Free-limit upgrade notice sends a message to `background.js`, which opens `extpay.openPaymentPage()`.
- The popup `Manage` button also uses `extpay.openPaymentPage()`, as ExtensionPay uses that same page for subscription management.
- The popup `Log in` button uses `extpay.openLoginPage()` for users who already paid on another browser/profile.

## Manual QA

After loading the unpacked extension:

1. Open the popup.
2. Confirm Free usage is shown.
3. Click Upgrade and confirm the ExtensionPay page opens.
4. Use ExtensionPay test mode and Stripe test cards for payment testing.
5. After successful payment, confirm the popup shows Pro and LinkedIn scoring is unlimited.

Temporary local Pro state for UI testing:

```js
chrome.storage.local.set({
  applysignalBilling: {
    provider: 'extensionpay',
    plan: 'pro',
    status: 'active',
    licenseEmail: 'qa@example.com',
    subscriptionStatus: 'active',
    paidAt: new Date().toISOString(),
    lastSyncedAt: new Date().toISOString()
  }
});
```

Reset to Free:

```js
chrome.storage.local.set({
  applysignalBilling: {
    provider: 'extensionpay',
    plan: 'free',
    status: 'free'
  }
});
```

## Third-Party Notice

`ExtPay.js` is bundled from the `extpay` npm package. It is AGPL-3.0-or-later licensed. Confirm your release and source-distribution obligations before publishing.
