const DEFAULT_PREFERENCES = {
  easyApplyPositive: true,
  lowPriorityDisplay: 'show',
  hideApplied: false,
  hideViewed: false,
  hidePromoted: false,
  staleJobAgeDays: 'off'
};

const DAILY_ACTIVITY_KEY = 'applysignalDailyActivity';
const LEGACY_DAILY_STATS_KEY = 'applysignalDailyStats';
const billingApi = globalThis.ApplySignalBilling;

let currentBilling = billingApi.getDefaultBillingState();

const easyApplyField = document.getElementById('easyApplyPositive');
const lowPriorityDisplayField = document.getElementById('lowPriorityDisplay');
const hideAppliedField = document.getElementById('hideApplied');
const hideViewedField = document.getElementById('hideViewed');
const hidePromotedField = document.getElementById('hidePromoted');
const staleJobAgeDaysField = document.getElementById('staleJobAgeDays');
const planName = document.getElementById('planName');
const planBadge = document.getElementById('planBadge');
const usageMeter = document.getElementById('usageMeter');
const usageText = document.getElementById('usageText');
const upgradeButton = document.getElementById('upgradeButton');
const loginButton = document.getElementById('loginButton');
const portalButton = document.getElementById('portalButton');
const planNote = document.getElementById('planNote');
const statusText = document.getElementById('statusText');
const prefsForm = document.getElementById('prefsForm');

function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStorage(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, (result) => {
      resolve(result || {});
    });
  });
}

function setStorage(items) {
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

function getErrorText(error) {
  return String(error?.message || error || 'Unable to sync billing status.');
}

function getExtensionPay() {
  return ExtPay(billingApi.EXTENSIONPAY_EXTENSION_ID);
}

function getPaymentPlanNickname() {
  return billingApi.EXTENSIONPAY_PLAN_NICKNAME || undefined;
}

function normalizePreferences(result) {
  const prefs = { ...DEFAULT_PREFERENCES, ...result };
  return {
    easyApplyPositive: prefs.easyApplyPositive !== false,
    lowPriorityDisplay: ['show', 'dim', 'hide'].includes(prefs.lowPriorityDisplay)
      ? prefs.lowPriorityDisplay
      : DEFAULT_PREFERENCES.lowPriorityDisplay,
    hideApplied: prefs.hideApplied === true,
    hideViewed: prefs.hideViewed === true,
    hidePromoted: prefs.hidePromoted === true,
    staleJobAgeDays: ['off', '14', '30', '60'].includes(prefs.staleJobAgeDays)
      ? prefs.staleJobAgeDays
      : DEFAULT_PREFERENCES.staleJobAgeDays
  };
}

function renderPreferences(prefs) {
  easyApplyField.checked = prefs.easyApplyPositive;
  lowPriorityDisplayField.value = prefs.lowPriorityDisplay;
  hideAppliedField.checked = prefs.hideApplied;
  hideViewedField.checked = prefs.hideViewed;
  hidePromotedField.checked = prefs.hidePromoted;
  staleJobAgeDaysField.value = prefs.staleJobAgeDays;
}

function normalizeDailyActivity(value) {
  if (!value || typeof value !== 'object' || value.dateKey !== getTodayKey()) {
    return { dateKey: getTodayKey(), levelsByKey: {} };
  }

  const levelsByKey = value.levelsByKey && typeof value.levelsByKey === 'object'
    ? value.levelsByKey
    : {};
  return { ...value, levelsByKey };
}

function getDailyScoreCount(activity) {
  return Object.keys(activity.levelsByKey || {}).length;
}

function formatCurrentPeriodEnd(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function renderPlan(billingState, activity) {
  currentBilling = billingApi.normalizeBillingState(billingState);
  const used = getDailyScoreCount(activity);
  const isPro = billingApi.isPro(currentBilling);
  const limit = billingApi.getDailyScoreLimit(currentBilling);

  planName.textContent = billingApi.getPlanLabel(currentBilling);
  upgradeButton.hidden = isPro;
  loginButton.hidden = isPro;
  portalButton.hidden = !isPro;

  if (isPro) {
    planBadge.textContent = 'Unlimited';
    usageMeter.style.width = '100%';
    usageText.textContent = 'Unlimited scoring is active.';

    const periodEnd = formatCurrentPeriodEnd(currentBilling.currentPeriodEnd);
    planNote.textContent = periodEnd
      ? `ExtensionPay Pro is active until ${periodEnd}.`
      : 'ExtensionPay Pro removes the daily scoring cap.';
    return;
  }

  const usagePercent = Math.min(100, Math.round((used / limit) * 100));
  planBadge.textContent = `${limit}/day`;
  usageMeter.style.width = `${usagePercent}%`;
  usageText.textContent = `${Math.min(used, limit)}/${limit} free scores used today.`;
  planNote.textContent = currentBilling.lastError
    ? `Unable to sync ExtensionPay: ${currentBilling.lastError}`
    : currentBilling.status === billingApi.PAST_DUE_STATUS
    ? 'Billing needs attention; Free limits are active for now.'
    : 'Free scores reset daily. Use Log in if you already paid.';
}

async function saveBillingState(billingState) {
  currentBilling = billingApi.normalizeBillingState(billingState);
  await setStorage({ [billingApi.BILLING_STORAGE_KEY]: currentBilling });
  return currentBilling;
}

async function syncBillingFromExtensionPay(activity) {
  try {
    const user = await getExtensionPay().getUser();
    const billingState = await saveBillingState(billingApi.createBillingStateFromExtensionPayUser(user));
    renderPlan(billingState, activity);
    return billingState;
  } catch (error) {
    const billingState = await saveBillingState({
      ...currentBilling,
      lastError: getErrorText(error),
      lastSyncedAt: new Date().toISOString()
    });
    renderPlan(billingState, activity);
    return billingState;
  }
}

async function loadPopupState() {
  const defaultBilling = billingApi.getDefaultBillingState();
  const result = await getStorage({
    ...DEFAULT_PREFERENCES,
    [billingApi.BILLING_STORAGE_KEY]: defaultBilling,
    [DAILY_ACTIVITY_KEY]: null,
    [LEGACY_DAILY_STATS_KEY]: null
  });

  renderPreferences(normalizePreferences(result));
  const storedActivity = result[DAILY_ACTIVITY_KEY] || result[LEGACY_DAILY_STATS_KEY];
  const activity = normalizeDailyActivity(storedActivity);
  renderPlan(
    billingApi.normalizeBillingState(result[billingApi.BILLING_STORAGE_KEY]),
    activity
  );
  syncBillingFromExtensionPay(activity);
}

async function openUpgradePage() {
  try {
    await getExtensionPay().openPaymentPage(getPaymentPlanNickname());
  } catch (error) {
    planNote.textContent = `Unable to open ExtensionPay: ${getErrorText(error)}`;
  }
}

async function openCustomerPortal() {
  await openUpgradePage();
}

async function openLoginPage() {
  try {
    await getExtensionPay().openLoginPage();
  } catch (error) {
    planNote.textContent = `Unable to open ExtensionPay login: ${getErrorText(error)}`;
  }
}

function savePreferences(event) {
  if (event) {
    event.preventDefault();
  }

  const prefs = {
    easyApplyPositive: easyApplyField.checked,
    lowPriorityDisplay: lowPriorityDisplayField.value,
    hideApplied: hideAppliedField.checked,
    hideViewed: hideViewedField.checked,
    hidePromoted: hidePromotedField.checked,
    staleJobAgeDays: staleJobAgeDaysField.value
  };

  chrome.storage.local.set(prefs, () => {
    if (chrome.runtime.lastError) {
      statusText.textContent = 'Unable to save preferences.';
      statusText.style.color = '#b00020';
      return;
    }
    statusText.textContent = 'Preferences saved.';
    statusText.style.color = '#0f6d0f';
    setTimeout(() => {
      statusText.textContent = '';
    }, 2500);
  });
}

prefsForm.addEventListener('submit', savePreferences);
upgradeButton.addEventListener('click', openUpgradePage);
loginButton.addEventListener('click', openLoginPage);
portalButton.addEventListener('click', openCustomerPortal);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  const relevantKeys = [
    billingApi.BILLING_STORAGE_KEY,
    DAILY_ACTIVITY_KEY,
    LEGACY_DAILY_STATS_KEY
  ];
  if (Object.keys(changes).some((key) => relevantKeys.includes(key))) {
    loadPopupState();
  }
});

document.addEventListener('DOMContentLoaded', loadPopupState);
