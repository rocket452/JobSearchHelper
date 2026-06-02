(function () {
  const BILLING_STORAGE_KEY = 'applysignalBilling';
  const PAYMENT_PROVIDER = 'extensionpay';
  const EXTENSIONPAY_EXTENSION_ID = 'applysignal';
  const EXTENSIONPAY_PLAN_NICKNAME = 'lifetime';
  const FREE_PLAN = 'free';
  const PRO_PLAN = 'pro';
  const FREE_STATUS = 'free';
  const ACTIVE_STATUS = 'active';
  const TRIALING_STATUS = 'trialing';
  const PAST_DUE_STATUS = 'past_due';
  const CANCELED_STATUS = 'canceled';
  const FREE_DAILY_SCORE_LIMIT = 60;

  const DEFAULT_BILLING_STATE = {
    provider: PAYMENT_PROVIDER,
    plan: FREE_PLAN,
    status: FREE_STATUS,
    licenseEmail: '',
    providerUserId: '',
    subscriptionStatus: '',
    planNickname: '',
    paidAt: '',
    currentPeriodEnd: '',
    lastSyncedAt: '',
    lastError: ''
  };

  function getDefaultBillingState() {
    return { ...DEFAULT_BILLING_STATE };
  }

  function normalizeBillingState(value) {
    const state = value && typeof value === 'object' ? value : {};
    const plan = state.plan === PRO_PLAN ? PRO_PLAN : FREE_PLAN;
    const validStatuses = [FREE_STATUS, ACTIVE_STATUS, TRIALING_STATUS, PAST_DUE_STATUS, CANCELED_STATUS];
    const status = validStatuses.includes(state.status) ? state.status : (plan === PRO_PLAN ? ACTIVE_STATUS : FREE_STATUS);

    return {
      provider: PAYMENT_PROVIDER,
      plan,
      status,
      licenseEmail: typeof state.licenseEmail === 'string' ? state.licenseEmail.trim() : '',
      providerUserId: typeof state.providerUserId === 'string' ? state.providerUserId.trim() : '',
      subscriptionStatus: typeof state.subscriptionStatus === 'string' ? state.subscriptionStatus.trim() : '',
      planNickname: typeof state.planNickname === 'string' ? state.planNickname.trim() : '',
      paidAt: typeof state.paidAt === 'string' ? state.paidAt.trim() : '',
      currentPeriodEnd: typeof state.currentPeriodEnd === 'string' ? state.currentPeriodEnd.trim() : '',
      lastSyncedAt: typeof state.lastSyncedAt === 'string' ? state.lastSyncedAt.trim() : '',
      lastError: typeof state.lastError === 'string' ? state.lastError.trim() : ''
    };
  }

  function isPaidStatus(status) {
    return status === ACTIVE_STATUS || status === TRIALING_STATUS;
  }

  function isExpired(currentPeriodEnd) {
    if (!currentPeriodEnd) return false;
    const timestamp = Date.parse(currentPeriodEnd);
    return Number.isFinite(timestamp) && timestamp <= Date.now();
  }

  function isPro(state) {
    const billing = normalizeBillingState(state);
    return billing.plan === PRO_PLAN && isPaidStatus(billing.status) && !isExpired(billing.currentPeriodEnd);
  }

  function getDailyScoreLimit(state) {
    return isPro(state) ? Number.POSITIVE_INFINITY : FREE_DAILY_SCORE_LIMIT;
  }

  function getPlanLabel(state) {
    const billing = normalizeBillingState(state);
    if (isPro(billing)) return billing.status === TRIALING_STATUS ? 'Pro trial' : 'Pro';
    if (billing.plan === PRO_PLAN && billing.status === PAST_DUE_STATUS) return 'Past due';
    return 'Free';
  }

  function getIsoString(value) {
    if (!value) return '';
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
    if (typeof value === 'string') {
      const timestamp = Date.parse(value);
      return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : value;
    }
    return '';
  }

  function getSubscriptionStatus(user) {
    if (typeof user?.subscriptionStatus === 'string') return user.subscriptionStatus;
    return user?.paid ? ACTIVE_STATUS : FREE_STATUS;
  }

  function getBillingStatusFromExtensionPayUser(user) {
    if (!user || user.paid !== true) {
      const subscriptionStatus = getSubscriptionStatus(user);
      return subscriptionStatus === PAST_DUE_STATUS || subscriptionStatus === CANCELED_STATUS
        ? subscriptionStatus
        : FREE_STATUS;
    }

    const subscriptionStatus = getSubscriptionStatus(user);
    if (subscriptionStatus === PAST_DUE_STATUS) return PAST_DUE_STATUS;
    return ACTIVE_STATUS;
  }

  function getPlanNickname(user) {
    const nickname = user?.plan?.nickname;
    return typeof nickname === 'string' ? nickname : '';
  }

  function createBillingStateFromExtensionPayUser(user) {
    const status = getBillingStatusFromExtensionPayUser(user);
    return normalizeBillingState({
      provider: PAYMENT_PROVIDER,
      plan: status === ACTIVE_STATUS || status === TRIALING_STATUS ? PRO_PLAN : FREE_PLAN,
      status,
      licenseEmail: typeof user?.email === 'string' ? user.email : '',
      providerUserId: typeof user?.id === 'string' ? user.id : '',
      subscriptionStatus: typeof user?.subscriptionStatus === 'string' ? user.subscriptionStatus : '',
      planNickname: getPlanNickname(user),
      paidAt: getIsoString(user?.paidAt),
      currentPeriodEnd: getIsoString(user?.subscriptionCancelAt),
      lastSyncedAt: new Date().toISOString(),
      lastError: ''
    });
  }

  function createBillingErrorState(message) {
    return normalizeBillingState({
      ...DEFAULT_BILLING_STATE,
      lastSyncedAt: new Date().toISOString(),
      lastError: typeof message === 'string' ? message : String(message || 'Unable to sync billing status.')
    });
  }

  globalThis.ApplySignalBilling = {
    BILLING_STORAGE_KEY,
    PAYMENT_PROVIDER,
    EXTENSIONPAY_EXTENSION_ID,
    EXTENSIONPAY_PLAN_NICKNAME,
    FREE_DAILY_SCORE_LIMIT,
    FREE_PLAN,
    PRO_PLAN,
    FREE_STATUS,
    ACTIVE_STATUS,
    TRIALING_STATUS,
    PAST_DUE_STATUS,
    CANCELED_STATUS,
    getDefaultBillingState,
    normalizeBillingState,
    isPro,
    getDailyScoreLimit,
    getPlanLabel,
    createBillingStateFromExtensionPayUser,
    createBillingErrorState
  };
})();
