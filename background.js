importScripts('ExtPay.js', 'billing.js');

const billingApi = globalThis.ApplySignalBilling;
const billingStorageKey = billingApi.BILLING_STORAGE_KEY;

const extpay = ExtPay(billingApi.EXTENSIONPAY_EXTENSION_ID);
extpay.startBackground();

function setLocalStorage(items) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(items, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

function getExtensionPay() {
  return ExtPay(billingApi.EXTENSIONPAY_EXTENSION_ID);
}

function saveBillingState(state) {
  return setLocalStorage({
    [billingStorageKey]: billingApi.normalizeBillingState(state)
  });
}

function saveBillingStateFromUser(user) {
  return saveBillingState(billingApi.createBillingStateFromExtensionPayUser(user));
}

function syncExtensionPayUser() {
  return getExtensionPay()
    .getUser()
    .then((user) => {
      const billingState = billingApi.createBillingStateFromExtensionPayUser(user);
      return saveBillingState(billingState).then(() => billingState);
    });
}

function openExtensionPayPage(action) {
  const extensionPay = getExtensionPay();
  const planNickname = billingApi.EXTENSIONPAY_PLAN_NICKNAME || undefined;

  if (action === 'login') {
    return extensionPay.openLoginPage();
  }

  return extensionPay.openPaymentPage(planNickname);
}

function handleBillingMessage(message, _sender, sendResponse) {
  if (!message || typeof message !== 'object') return false;

  if (message.type === 'applysignal:billing:sync-user') {
    syncExtensionPayUser()
      .then((billingState) => sendResponse({ ok: true, billing: billingState }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  }

  if (
    message.type === 'applysignal:billing:open-payment' ||
    message.type === 'applysignal:billing:open-login'
  ) {
    openExtensionPayPage(message.type === 'applysignal:billing:open-login' ? 'login' : 'payment')
      .then(() => syncExtensionPayUser())
      .then((billingState) => sendResponse({ ok: true, billing: billingState }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  }

  return false;
}

chrome.runtime.onMessage.addListener(handleBillingMessage);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (!['sync', 'local'].includes(areaName) || !changes.extensionpay_user?.newValue) return;

  saveBillingStateFromUser(changes.extensionpay_user.newValue).catch((error) => {
    console.error('ApplySignal failed to save ExtensionPay billing state', error);
  });
});

chrome.runtime.onInstalled.addListener(() => {
  syncExtensionPayUser().catch((error) => {
    console.warn('ApplySignal could not sync ExtensionPay billing state on install', error);
  });
});
