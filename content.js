const DEFAULT_PREFERENCES = {
  easyApplyPositive: true,
  lowPriorityDisplay: 'show',
  hideApplied: false,
  hideViewed: false,
  hidePromoted: false,
  staleJobAgeDays: 'off'
};

let currentPreferences = { ...DEFAULT_PREFERENCES };
let currentBilling = getDefaultBillingState();
let lastHref = location.href;

const BADGE_SELECTOR = '.applysignal-badge';
const CHIP_SELECTOR = '.applysignal-reason-chip';
const HISTORY_CHIPS_SELECTOR = '.applysignal-history-chips';
const VISUAL_HOST_CLASS = 'applysignal-visual-host';
const VISUAL_HOST_SELECTOR = `.${VISUAL_HOST_CLASS}`;
const DETAIL_STATUS_SELECTOR = '.applysignal-detail-status';
const LOADING_BANNER_SELECTOR = '.applysignal-loading-banner';
const SUMMARY_SELECTOR = '.applysignal-summary';
const QUOTA_BADGE_SELECTOR = '.applysignal-quota-badge';
const FILTER_PAGINATION_NOTICE_SELECTOR = '.applysignal-filter-pagination-notice';
const TOOLTIP_SELECTOR = '.applysignal-tooltip';
const DEBUG_STATE_ID = 'applysignal-debug-state';
const DETAIL_PANE_SELECTOR = [
  '.jobs-search__job-details',
  '.jobs-details',
  '.jobs-details__main-content',
  '.job-details-jobs-unified-top-card',
  '.job-details-jobs-unified-top-card__container',
  '.job-details-jobs-unified-top-card__container--two-pane',
  '.job-details-jobs-unified-top-card__sticky-header',
  '.scaffold-layout__detail'
].join(',');
const BADGE_RIGHT_OFFSET = '58px';
const PAGE_STYLE_ID = 'applysignal-page-styles';
const APPLYSIGNAL_CARD_STATE_SELECTOR = [
  '[data-applysignal-checked]',
  '[data-applysignal-level]',
  '[data-applysignal-score]',
  '[data-applysignal-filter]',
  '[data-applysignal-filter-reasons]',
  '[data-applysignal-history-risk]',
  '[data-applysignal-job-key]',
  '[data-applysignal-quota-limited]',
  '[data-applysignal-quota-date]',
  '[data-applysignal-quota-job-key]',
  '[data-applysignal-summary-strong]',
  '[data-applysignal-summary-maybe]',
  '[data-applysignal-summary-low]',
  '[data-applysignal-summary-applied]',
  '[data-applysignal-summary-skipped]'
].join(',');
const APPLYSIGNAL_PAGE_ARTIFACT_SELECTOR = [
  SUMMARY_SELECTOR,
  FILTER_PAGINATION_NOTICE_SELECTOR,
  BADGE_SELECTOR,
  QUOTA_BADGE_SELECTOR,
  CHIP_SELECTOR,
  HISTORY_CHIPS_SELECTOR,
  VISUAL_HOST_SELECTOR,
  DETAIL_STATUS_SELECTOR,
  TOOLTIP_SELECTOR,
  APPLYSIGNAL_CARD_STATE_SELECTOR
].join(',');
const JOB_LINK_SELECTOR = [
  'a[href*="/jobs/view/"]',
  'a[href*="currentJobId="]'
].join(',');
const JOBS_ROUTE_LINK_SELECTOR = [
  'a[href*="/jobs/collections/"]',
  'a[href*="/jobs/search/"]'
].join(',');
const DISMISS_JOB_BUTTON_SELECTOR = [
  'button[aria-label^="Dismiss"]',
  'button[aria-label^="dismiss"]',
  'button[aria-label*="dismiss" i]'
].join(',');
const FALLBACK_JOB_SEED_SELECTOR = [
  'main a',
  'main [role="link"]',
  'main [role="heading"]',
  'main button[aria-label*="dismiss" i]'
].join(',');
const FALLBACK_JOB_ROW_SELECTOR = [
  'main li',
  'main article',
  'main [role="listitem"]',
  'main [role="option"]',
  'main [aria-label*="job" i]',
  'main [aria-label*="dismiss" i]'
].join(',');
const FALLBACK_JOB_SIGNAL_PATTERN = /\b(promoted|easy apply|alumni|benefits?|be an early applicant|viewed)\b/i;
const COLLECTION_JOB_ROW_SIGNAL_PATTERN =
  /\b(verified job|promoted|viewed|easy apply|apply|actively reviewing|applicants?|remote|hybrid|on-site|full-time|part-time|contract|benefits?|alumni|connections?|401\(k\)|salary|\$\d)/i;
const COLLECTION_JOB_LOCATION_PATTERN =
  /\b(remote|hybrid|on-site|united states|[a-z][a-z .'-]+,\s*[a-z]{2})\b/i;
const JOB_ID_ATTRIBUTES = [
  'data-occludable-job-id',
  'data-job-id',
  'data-entity-urn',
  'data-chameleon-result-urn',
  'data-urn'
];
const JOB_ID_ATTRIBUTE_SELECTOR = JOB_ID_ATTRIBUTES.map((attribute) => `[${attribute}]`).join(',');
const JOB_HISTORY_KEY = 'applysignalJobHistory';
const DAILY_ACTIVITY_KEY = 'applysignalDailyActivity';
const LEGACY_DAILY_STATS_KEY = 'applysignalDailyStats';
const DAILY_LIMIT_RESET_MARKER_KEY = 'applysignalDailyLimitResetMarker';
const DAILY_LIMIT_RESET_MARKER_VALUE = '2026-05-29-reset-v4';
const JOB_HISTORY_RESET_MARKER_KEY = 'applysignalJobHistoryResetMarker';
const JOB_HISTORY_RESET_MARKER_VALUE = '2026-05-29-history-reset-v1';
const BILLING_STORAGE_KEY = globalThis.ApplySignalBilling?.BILLING_STORAGE_KEY || 'applysignalBilling';
const FREE_DAILY_SCORE_LIMIT = globalThis.ApplySignalBilling?.FREE_DAILY_SCORE_LIMIT || 60;
const MAX_JOB_HISTORY_ENTRIES = 1000;
const MAX_DAILY_ACTIVITY_ENTRIES = 2000;
const DAY_MS = 24 * 60 * 60 * 1000;
const REAPPEARED_GAP_MS = 12 * 60 * 60 * 1000;
const JOB_CARD_SELECTOR = [
  'li[data-occludable-job-id]',
  '.jobs-search-results__list-item',
  '.jobs-search-results-list__list-item',
  '.jobs-search-results-list__list-item-container',
  '.jobs-search-two-pane__job-card-container',
  'li.scaffold-layout__list-item',
  '.scaffold-layout__list-item',
  'li.discovery-templates-entity-item',
  'li.jobs-collections-module__list-item',
  'div.jobs-collections-module__list-item',
  'li.jobs-collection__list-item',
  'div.jobs-collection__list-item',
  '.job-card-container',
  '.base-card',
  '.job-search-card',
  '[data-job-id]',
  '[data-entity-urn*="jobPosting"]',
  '[data-chameleon-result-urn*="jobPosting"]',
  '[data-view-name*="job" i]',
  'li:has(a[href*="/jobs/view/"])',
  'li:has(a[href*="currentJobId="])',
  'article:has(a[href*="/jobs/view/"])',
  'article:has(a[href*="currentJobId="])',
  'div[role="listitem"]:has(a[href*="/jobs/view/"])',
  'div[role="listitem"]:has(a[href*="currentJobId="])',
  'li:has(button[aria-label*="dismiss" i])',
  'article:has(button[aria-label*="dismiss" i])',
  'div[role="listitem"]:has(button[aria-label*="dismiss" i])',
  '[role="option"]:has(a[href*="/jobs/view/"])',
  '[role="option"]:has(a[href*="currentJobId="])',
  '[role="option"]:has(button[aria-label*="dismiss" i])',
  '.jobs-collections-module__job-card',
  '.jobs-collections-module__job-card-container'
].join(',');
const JOB_CARD_SHELL_SELECTOR = [
  '.job-card-container',
  '.base-card',
  '.job-search-card',
  '[data-job-id]',
  '[data-entity-urn*="jobPosting"]',
  '[data-chameleon-result-urn*="jobPosting"]',
  '.jobs-collections-module__job-card',
  '.jobs-collections-module__job-card-container'
].join(',');
const JOB_CARD_CONTAINER_SELECTOR = [
  'li[data-occludable-job-id]',
  '.jobs-search-results__list-item',
  '.jobs-search-results-list__list-item',
  '.jobs-search-results-list__list-item-container',
  '.jobs-search-two-pane__job-card-container',
  'li.scaffold-layout__list-item',
  '.scaffold-layout__list-item',
  'li.discovery-templates-entity-item',
  'li.jobs-collections-module__list-item',
  'div.jobs-collections-module__list-item',
  'li.jobs-collection__list-item',
  'div.jobs-collection__list-item',
  '.jobs-collections-module__job-card-container',
  '.jobs-collections-module__job-card',
  '.job-card-container',
  '.job-search-card',
  '.base-card',
  '[data-view-name*="job" i]',
  'li:has(a[href*="/jobs/view/"])',
  'li:has(a[href*="currentJobId="])',
  'article:has(a[href*="/jobs/view/"])',
  'article:has(a[href*="currentJobId="])',
  'div[role="listitem"]:has(a[href*="/jobs/view/"])',
  'div[role="listitem"]:has(a[href*="currentJobId="])',
  'li:has(button[aria-label*="dismiss" i])',
  'article:has(button[aria-label*="dismiss" i])',
  'div[role="listitem"]:has(button[aria-label*="dismiss" i])',
  '[role="option"]:has(a[href*="/jobs/view/"])',
  '[role="option"]:has(a[href*="currentJobId="])',
  '[role="option"]:has(button[aria-label*="dismiss" i])'
].join(',');
const LINKEDIN_JOBS_ORIGIN = 'https://www.linkedin.com';
const LINKEDIN_JOBS_PATH = '/jobs';
const ROUTE_REFRESH_SCAN_DELAYS = [150, 500, 1200, 2500, 5000];
const COLLECTION_ROUTE_REFRESH_SCAN_DELAYS = [150, 500, 1200, 2500, 5000, 8000, 12000, 18000];
const POTENTIAL_NAVIGATION_SCAN_DELAYS = [100, 350, 900, 1800, 3500, 6500];
const EMPTY_SCAN_RETRY_DELAYS = [500, 1000, 2000, 4000, 8000];
const JOBS_PAGE_RECOVERY_SCAN_DELAYS = [120, 400, 900, 1600, 2600, 4000, 6000, 8500, 12000, 17000, 23000];
const ACTIVE_SCROLL_DEFER_MS = 450;
const LIGHTWEIGHT_JOB_CANDIDATE_SELECTOR = [
  JOB_LINK_SELECTOR,
  'li[data-occludable-job-id]',
  '.job-card-container',
  '.jobs-search-results__list-item',
  '[data-job-id]',
  '[data-entity-urn*="jobPosting"]',
  '[data-chameleon-result-urn*="jobPosting"]'
].join(',');
const PAGINATION_CONTAINER_SELECTOR = [
  '.jobs-search-results-list__pagination',
  '.jobs-search-pagination',
  '.artdeco-pagination',
  'nav[aria-label*="pagination" i]',
  'nav[aria-label*="page" i]'
].join(',');

let nextTooltipId = 0;
let jobHistory = {};
let dailyActivity = getEmptyDailyActivity();
let activeSummaryFilter = '';
let activeSelectedJobKey = '';
let analysisByJobIdentity = new Map();
let analysisByJobTitle = new Map();
let currentPageCardState = new WeakMap();
let currentPageCardElements = new Set();
let historySaveTimer = null;
let dailyActivitySaveTimer = null;
let loadingBannerShownAt = 0;
let loadingBannerHideTimer = null;
let loadingBannerAutoHideTimer = null;
let uiRefreshTimer = null;
let uiRefreshTimerIsRaf = false;
let pendingFallbackScanTimer = null;
let pendingEmptyScanRetryTimer = null;
let routeRefreshTimers = [];
let potentialNavigationScanTimers = [];
let jobsPageRecoveryScanTimers = [];
let jobsPageRecoveryRunId = 0;
let emptyScanRetryCount = 0;
let seenHistoryKeysOnPage = new Set();
let lastApplySignalCleanupHref = '';
let lastApplySignalScanStats = null;
let extensionContextInvalidated = false;
let domObserver = null;
let observedDomRoot = null;
let lastScrollAt = 0;

function ensurePageStyles() {
  if (document.getElementById(PAGE_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = PAGE_STYLE_ID;
  style.textContent = `
    [data-applysignal-level] {
      transition: opacity 0.16s ease, filter 0.16s ease;
    }

    li[data-applysignal-level] > div > .job-card-container,
    .job-card-container[data-applysignal-level],
    .applysignal-visual-host[data-applysignal-level] {
      transition: background-color 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease, filter 0.16s ease;
    }

    li[data-applysignal-level],
    li[data-applysignal-quota-limited],
    .job-card-container[data-applysignal-level],
    .job-card-container[data-applysignal-quota-limited],
    .applysignal-visual-host[data-applysignal-level],
    .applysignal-visual-host[data-applysignal-quota-limited],
    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level],
    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-quota-limited] {
      --applysignal-link-gutter: 112px;
    }

    li[data-applysignal-level] :is(${JOB_LINK_SELECTOR}),
    li[data-applysignal-quota-limited] :is(${JOB_LINK_SELECTOR}),
    .applysignal-visual-host[data-applysignal-level] :is(${JOB_LINK_SELECTOR}),
    .job-card-container[data-applysignal-quota-limited] :is(${JOB_LINK_SELECTOR}),
    .applysignal-visual-host[data-applysignal-quota-limited] :is(${JOB_LINK_SELECTOR}),
    .job-card-container[data-applysignal-level] :is(${JOB_LINK_SELECTOR}) {
      display: block;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      padding-right: var(--applysignal-link-gutter);
      min-width: 0;
      overflow-wrap: normal;
      word-break: normal;
      white-space: normal;
    }

    li[data-applysignal-level="strong"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="strong"],
    .applysignal-visual-host[data-applysignal-level="strong"] {
      background: linear-gradient(90deg, rgba(22, 163, 74, 0.13), rgba(22, 163, 74, 0.035) 58%, transparent) !important;
      box-shadow: inset 5px 0 0 #16a34a !important;
    }

    li[data-applysignal-level="maybe"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="maybe"],
    .applysignal-visual-host[data-applysignal-level="maybe"] {
      background: linear-gradient(90deg, rgba(217, 119, 6, 0.11), rgba(217, 119, 6, 0.025) 56%, transparent) !important;
      box-shadow: inset 4px 0 0 #d97706 !important;
    }

    li[data-applysignal-level="low"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="low"],
    .applysignal-visual-host[data-applysignal-level="low"] {
      background: linear-gradient(90deg, rgba(185, 28, 28, 0.11), rgba(185, 28, 28, 0.03) 58%, transparent) !important;
      box-shadow: inset 4px 0 0 #b91c1c !important;
    }

    li[data-applysignal-filter="dim"] > div > .job-card-container,
    .job-card-container[data-applysignal-filter="dim"],
    .applysignal-visual-host[data-applysignal-filter="dim"] {
      opacity: 0.58;
      filter: grayscale(0.28);
    }

    li[data-applysignal-filter="dim"]:hover > div > .job-card-container,
    .job-card-container[data-applysignal-filter="dim"]:hover,
    .applysignal-visual-host[data-applysignal-filter="dim"]:hover {
      opacity: 1;
      filter: none;
    }

    li[data-applysignal-filter="hide"],
    .job-card-container[data-applysignal-filter="hide"],
    .applysignal-visual-host[data-applysignal-filter="hide"] {
      display: none !important;
    }

    body[data-applysignal-summary-filter="strong"] li[data-applysignal-level]:not([data-applysignal-summary-strong="true"]),
    body[data-applysignal-summary-filter="strong"] .job-card-container[data-applysignal-level]:not([data-applysignal-summary-strong="true"]),
    body[data-applysignal-summary-filter="strong"] .applysignal-visual-host[data-applysignal-level]:not([data-applysignal-summary-strong="true"]) {
      display: none !important;
    }

    body[data-applysignal-summary-filter="maybe"] li[data-applysignal-level]:not([data-applysignal-summary-maybe="true"]),
    body[data-applysignal-summary-filter="maybe"] .job-card-container[data-applysignal-level]:not([data-applysignal-summary-maybe="true"]),
    body[data-applysignal-summary-filter="maybe"] .applysignal-visual-host[data-applysignal-level]:not([data-applysignal-summary-maybe="true"]) {
      display: none !important;
    }

    body[data-applysignal-summary-filter="low"] li[data-applysignal-level]:not([data-applysignal-summary-low="true"]),
    body[data-applysignal-summary-filter="low"] .job-card-container[data-applysignal-level]:not([data-applysignal-summary-low="true"]),
    body[data-applysignal-summary-filter="low"] .applysignal-visual-host[data-applysignal-level]:not([data-applysignal-summary-low="true"]) {
      display: none !important;
    }

    body[data-applysignal-summary-filter="applied"] li[data-applysignal-level]:not([data-applysignal-summary-applied="true"]),
    body[data-applysignal-summary-filter="applied"] .job-card-container[data-applysignal-level]:not([data-applysignal-summary-applied="true"]),
    body[data-applysignal-summary-filter="applied"] .applysignal-visual-host[data-applysignal-level]:not([data-applysignal-summary-applied="true"]) {
      display: none !important;
    }

    body[data-applysignal-summary-filter="skipped"] li[data-applysignal-level]:not([data-applysignal-summary-skipped="true"]),
    body[data-applysignal-summary-filter="skipped"] .job-card-container[data-applysignal-level]:not([data-applysignal-summary-skipped="true"]),
    body[data-applysignal-summary-filter="skipped"] .applysignal-visual-host[data-applysignal-level]:not([data-applysignal-summary-skipped="true"]) {
      display: none !important;
    }

    li[data-applysignal-history-risk="medium"] > div > .job-card-container,
    .job-card-container[data-applysignal-history-risk="medium"],
    .applysignal-visual-host[data-applysignal-history-risk="medium"] {
      outline: 1px solid rgba(217, 119, 6, 0.38);
      outline-offset: -1px;
    }

    li[data-applysignal-history-risk="high"] > div > .job-card-container,
    .job-card-container[data-applysignal-history-risk="high"],
    .applysignal-visual-host[data-applysignal-history-risk="high"] {
      outline: 1px solid rgba(185, 28, 28, 0.44);
      outline-offset: -1px;
    }

    .applysignal-quota-badge {
      position: absolute;
      top: 10px;
      right: 58px;
      z-index: 20;
      box-sizing: border-box;
      max-width: min(128px, calc(100% - 96px));
      height: 28px;
      padding: 0 10px;
      border: 1px solid rgba(37, 99, 235, 0.26);
      border-radius: 999px;
      background: rgba(239, 246, 255, 0.96);
      color: #1d4ed8;
      box-shadow: 0 2px 10px rgba(37, 99, 235, 0.14);
      font-family: Arial, sans-serif;
      font-size: 11px;
      font-weight: 700;
      line-height: 26px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      pointer-events: none;
    }

    @media (prefers-color-scheme: dark) {
      li[data-applysignal-level="strong"] > div > .job-card-container,
      .job-card-container[data-applysignal-level="strong"],
      .applysignal-visual-host[data-applysignal-level="strong"] {
        background: linear-gradient(90deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.045) 58%, transparent) !important;
      }

      li[data-applysignal-level="maybe"] > div > .job-card-container,
      .job-card-container[data-applysignal-level="maybe"],
      .applysignal-visual-host[data-applysignal-level="maybe"] {
        background: linear-gradient(90deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.045) 56%, transparent) !important;
      }

      li[data-applysignal-level="low"] > div > .job-card-container,
      .job-card-container[data-applysignal-level="low"],
      .applysignal-visual-host[data-applysignal-level="low"] {
        background: linear-gradient(90deg, rgba(220, 38, 38, 0.2), rgba(220, 38, 38, 0.05) 58%, transparent) !important;
      }
    }

    .applysignal-tooltip {
      position: fixed;
      top: 0;
      left: 0;
      width: 264px;
      max-width: calc(100vw - 16px);
      max-height: 360px;
      box-sizing: border-box;
      padding: 10px;
      background: #1d232a;
      color: #eef2f8;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      font-size: 12px;
      font-family: Arial, sans-serif;
      line-height: 1.35;
      text-align: left;
      white-space: normal;
      z-index: 2147483647;
      overflow: auto;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.12s ease, visibility 0s linear 0.12s;
    }

    .applysignal-tooltip[data-open="true"] {
      opacity: 1;
      visibility: visible;
      pointer-events: none;
      transition: opacity 0.12s ease;
    }

    .applysignal-tooltip__title {
      font-weight: 700;
      margin-bottom: 6px;
    }

    .applysignal-tooltip__score {
      margin-bottom: 8px;
      opacity: 0.9;
    }

    .applysignal-tooltip__history {
      margin-bottom: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(238, 242, 248, 0.2);
    }

    .applysignal-tooltip__history div {
      margin-bottom: 4px;
    }

    .applysignal-tooltip__sections {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .applysignal-tooltip__section {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .applysignal-tooltip__section-title {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.2;
    }

    .applysignal-tooltip__section-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .applysignal-tooltip__section-item {
      margin: 0;
    }

    .applysignal-tooltip__section--positive .applysignal-tooltip__section-title {
      color: #b7f0c5;
    }

    .applysignal-tooltip__section--positive .applysignal-tooltip__section-item {
      color: #eefaf0;
    }

    .applysignal-tooltip__section--caution .applysignal-tooltip__section-title {
      color: #ffd29a;
    }

    .applysignal-tooltip__section--caution .applysignal-tooltip__section-item {
      color: #ffe2d8;
    }

    .applysignal-tooltip__empty {
      color: rgba(238, 242, 248, 0.75);
      font-style: italic;
    }

    .applysignal-reason-chip {
      position: absolute;
      top: 50px;
      right: 58px;
      z-index: 19;
      max-width: min(210px, calc(100% - 136px));
      box-sizing: border-box;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(0, 0, 0, 0.08);
      background: rgba(255, 255, 255, 0.92);
      color: #3b4450;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      font-size: 11px;
      font-family: Arial, sans-serif;
      font-weight: 700;
      line-height: 1.25;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      pointer-events: none;
    }

    .applysignal-reason-chip[data-applysignal-chip-level="strong"] {
      border-color: rgba(22, 163, 74, 0.35);
      background: rgba(230, 247, 234, 0.95);
      color: #137333;
    }

    .applysignal-reason-chip[data-applysignal-chip-level="maybe"] {
      border-color: rgba(217, 119, 6, 0.35);
      background: rgba(255, 247, 229, 0.95);
      color: #8a5200;
    }

    .applysignal-reason-chip[data-applysignal-chip-level="low"] {
      border-color: rgba(185, 28, 28, 0.3);
      background: rgba(253, 236, 234, 0.95);
      color: #a50e0e;
    }

    .applysignal-history-chips {
      position: absolute;
      top: 76px;
      right: 58px;
      z-index: 18;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      max-width: min(220px, calc(100% - 120px));
      pointer-events: none;
    }

    .applysignal-history-chip {
      box-sizing: border-box;
      max-width: 100%;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(217, 119, 6, 0.38);
      background: rgba(255, 247, 229, 0.96);
      color: #8a5200;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
      font-size: 11px;
      font-family: Arial, sans-serif;
      font-weight: 700;
      line-height: 1.25;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .applysignal-history-chip[data-applysignal-history-severity="high"] {
      border-color: rgba(185, 28, 28, 0.38);
      background: rgba(253, 236, 234, 0.96);
      color: #a50e0e;
    }

    .applysignal-detail-status {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: auto;
      min-width: 0;
      height: 24px;
      margin-left: 8px;
      padding: 0 8px;
      gap: 4px;
      border-radius: 999px;
      border: 1px solid currentColor;
      font-family: Arial, sans-serif;
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      vertical-align: middle;
      flex: 0 0 auto;
      cursor: help;
      user-select: none;
    }

    .applysignal-detail-status__icon {
      display: inline-grid;
      place-items: center;
      width: 14px;
      height: 14px;
      line-height: 1;
      flex: 0 0 auto;
    }

    .applysignal-detail-status__text {
      line-height: 1;
      white-space: nowrap;
    }

    .applysignal-detail-status--strong {
      background: #e6f7ea;
      color: #137333;
      border-color: #8ccf9a;
    }

    .applysignal-detail-status--maybe {
      background: #fff7e5;
      color: #b35f00;
      border-color: #f0c27b;
    }

    .applysignal-detail-status--low {
      background: #fdecea;
      color: #a50e0e;
      border-color: #f0a19c;
    }

    .applysignal-loading-banner {
      position: fixed;
      top: 92px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      box-sizing: border-box;
      min-width: 220px;
      max-width: min(420px, calc(100vw - 24px));
      padding: 10px 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      background: rgba(29, 35, 42, 0.96);
      color: #eef2f8;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.26);
      font-family: Arial, sans-serif;
      pointer-events: none;
    }

    .applysignal-loading-banner__spinner {
      flex: 0 0 auto;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid rgba(238, 242, 248, 0.28);
      border-top-color: #7dd3fc;
      animation: applysignal-spin 0.8s linear infinite;
    }

    .applysignal-loading-banner__text {
      font-size: 12px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: 0;
    }

    .applysignal-loading-banner__subtext {
      margin-top: 1px;
      font-size: 11px;
      line-height: 1.2;
      color: rgba(238, 242, 248, 0.75);
    }

    @keyframes applysignal-spin {
      to {
        transform: rotate(360deg);
      }
    }

    .applysignal-summary {
      box-sizing: border-box;
      width: 100%;
      padding: 10px 14px 12px;
      border-bottom: 1px solid rgba(140, 149, 159, 0.28);
      background: #ffffff;
      color: #1f2328;
      font-family: Arial, sans-serif;
    }

    .applysignal-summary__title {
      margin: 0 0 8px;
      font-size: 14px;
      font-weight: 700;
      line-height: 1.25;
    }

    .applysignal-summary__items {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .applysignal-summary__item {
      appearance: none;
      flex: 1 1 88px;
      min-width: 88px;
      box-sizing: border-box;
      padding: 6px 8px;
      border: 1px solid rgba(140, 149, 159, 0.25);
      border-left: 4px solid #8b949e;
      border-radius: 6px;
      background: #f7f9fb;
      color: #1f2328;
      cursor: pointer;
      text-align: left;
      font: inherit;
    }

    .applysignal-summary__item--strong {
      border-left-color: #16a34a;
      background: rgba(230, 247, 234, 0.72);
    }

    .applysignal-summary__item--maybe {
      border-left-color: #d97706;
      background: rgba(255, 247, 229, 0.78);
    }

    .applysignal-summary__item--low {
      border-left-color: #b91c1c;
      background: rgba(253, 236, 234, 0.72);
    }

    .applysignal-summary__item--applied {
      border-left-color: #2563eb;
      background: rgba(219, 234, 254, 0.68);
    }

    .applysignal-summary__item--skipped {
      border-left-color: #64748b;
      background: rgba(241, 245, 249, 0.9);
    }

    .applysignal-summary__item:hover {
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      transform: translateY(-1px);
    }

    .applysignal-summary__item:focus-visible {
      outline: 2px solid #2563eb;
      outline-offset: 2px;
    }

    .applysignal-summary__item[data-applysignal-active="true"] {
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.22);
      transform: translateY(-1px);
    }

    .applysignal-summary__value {
      display: block;
      font-size: 18px;
      font-weight: 700;
      line-height: 1.1;
    }

    .applysignal-summary__label {
      display: block;
      margin-top: 2px;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.2;
      color: #48515d;
      overflow-wrap: anywhere;
    }

    .applysignal-quota-notice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-sizing: border-box;
      margin-top: 10px;
      padding: 9px 10px;
      border: 1px solid rgba(37, 99, 235, 0.22);
      border-left: 4px solid #2563eb;
      border-radius: 6px;
      background: rgba(219, 234, 254, 0.72);
      color: #1f3a68;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.3;
    }

    .applysignal-quota-notice__text {
      min-width: 0;
    }

    .applysignal-quota-notice__button {
      appearance: none;
      flex: 0 0 auto;
      margin: 0;
      padding: 0;
      border: none;
      background: transparent;
      color: #0a66c2;
      cursor: pointer;
      font: inherit;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .applysignal-filter-pagination-notice {
      box-sizing: border-box;
      margin: 8px 12px 10px;
      padding: 8px 10px;
      border: 1px solid rgba(37, 99, 235, 0.22);
      border-left: 4px solid #2563eb;
      border-radius: 6px;
      background: rgba(219, 234, 254, 0.72);
      color: #1f3a68;
      font-family: Arial, sans-serif;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.3;
    }

    @media (max-width: 640px) {
      li[data-applysignal-level],
      li[data-applysignal-quota-limited],
      .job-card-container[data-applysignal-level],
      .job-card-container[data-applysignal-quota-limited],
      .applysignal-visual-host[data-applysignal-level],
      .applysignal-visual-host[data-applysignal-quota-limited],
      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level],
      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-quota-limited] {
        --applysignal-link-gutter: 96px;
      }

      .applysignal-badge {
        top: 8px !important;
        right: 42px !important;
      }

      .applysignal-quota-badge {
        top: 8px;
        right: 42px;
        max-width: min(112px, calc(100% - 88px));
      }

      .applysignal-reason-chip {
        top: 46px;
        right: 42px;
        max-width: min(170px, calc(100% - 104px));
        padding: 3px 7px;
        font-size: 10.5px;
      }

      .applysignal-tooltip {
        width: min(312px, calc(100vw - 16px));
        max-height: min(360px, calc(100vh - 16px));
      }

      .applysignal-loading-banner {
        top: 12px;
        min-width: 0;
        width: calc(100vw - 24px);
      }

      .applysignal-summary {
        padding: 8px 10px 10px;
      }

      .applysignal-summary__items {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .applysignal-summary__item {
        min-width: 0;
        padding: 6px 7px;
      }
    }

    @media (max-width: 420px) {
      li[data-applysignal-level],
      li[data-applysignal-quota-limited],
      .job-card-container[data-applysignal-level],
      .job-card-container[data-applysignal-quota-limited],
      .applysignal-visual-host[data-applysignal-level],
      .applysignal-visual-host[data-applysignal-quota-limited],
      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level],
      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-quota-limited] {
        --applysignal-link-gutter: 88px;
      }

      .applysignal-badge {
        right: 36px !important;
        transform: scale(0.94);
        transform-origin: top right;
      }

      .applysignal-quota-badge {
        right: 36px;
        max-width: min(104px, calc(100% - 76px));
      }

      .applysignal-reason-chip {
        right: 36px;
        max-width: min(150px, calc(100% - 92px));
      }

      .applysignal-quota-notice {
        align-items: flex-start;
        flex-direction: column;
        gap: 6px;
      }
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level] {
      transition: background-color 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease, filter 0.16s ease;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level] :is(${JOB_LINK_SELECTOR}),
    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-quota-limited] :is(${JOB_LINK_SELECTOR}) {
      display: block;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      padding-right: var(--applysignal-link-gutter);
      min-width: 0;
      overflow-wrap: normal;
      word-break: normal;
      white-space: normal;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="strong"] {
      background: linear-gradient(90deg, rgba(22, 163, 74, 0.13), rgba(22, 163, 74, 0.035) 58%, transparent) !important;
      box-shadow: inset 5px 0 0 #16a34a !important;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="maybe"] {
      background: linear-gradient(90deg, rgba(217, 119, 6, 0.11), rgba(217, 119, 6, 0.025) 56%, transparent) !important;
      box-shadow: inset 4px 0 0 #d97706 !important;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="low"] {
      background: linear-gradient(90deg, rgba(185, 28, 28, 0.11), rgba(185, 28, 28, 0.03) 58%, transparent) !important;
      box-shadow: inset 4px 0 0 #b91c1c !important;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-filter="dim"] {
      opacity: 0.58;
      filter: grayscale(0.28);
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-filter="dim"]:hover {
      opacity: 1;
      filter: none;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-filter="hide"] {
      display: none !important;
    }

    body[data-applysignal-summary-filter="strong"] :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level]:not([data-applysignal-summary-strong="true"]),
    body[data-applysignal-summary-filter="maybe"] :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level]:not([data-applysignal-summary-maybe="true"]),
    body[data-applysignal-summary-filter="low"] :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level]:not([data-applysignal-summary-low="true"]),
    body[data-applysignal-summary-filter="applied"] :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level]:not([data-applysignal-summary-applied="true"]),
    body[data-applysignal-summary-filter="skipped"] :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level]:not([data-applysignal-summary-skipped="true"]) {
      display: none !important;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-history-risk="medium"] {
      outline: 1px solid rgba(217, 119, 6, 0.38);
      outline-offset: -1px;
    }

    :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-history-risk="high"] {
      outline: 1px solid rgba(185, 28, 28, 0.44);
      outline-offset: -1px;
    }

    @media (prefers-color-scheme: dark) {
      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="strong"] {
        background: linear-gradient(90deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.045) 58%, transparent) !important;
      }

      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="maybe"] {
        background: linear-gradient(90deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.045) 56%, transparent) !important;
      }

      :is(${JOB_CARD_SHELL_SELECTOR})[data-applysignal-level="low"] {
        background: linear-gradient(90deg, rgba(220, 38, 38, 0.2), rgba(220, 38, 38, 0.05) 58%, transparent) !important;
      }
    }

    @media (max-width: 640px) {
    }

    @media (max-width: 420px) {
    }
  `;

  (document.head || document.documentElement).appendChild(style);
}

function normalizeStaleJobAgeDays(value) {
  return ['off', '14', '30', '60'].includes(value) ? value : DEFAULT_PREFERENCES.staleJobAgeDays;
}

function getBillingApi() {
  return globalThis.ApplySignalBilling || null;
}

function getDefaultBillingState() {
  const billing = getBillingApi();
  return billing?.getDefaultBillingState?.() || {
    provider: 'extensionpay',
    plan: 'free',
    status: 'free',
    licenseEmail: '',
    providerUserId: '',
    subscriptionStatus: '',
    planNickname: '',
    paidAt: '',
    currentPeriodEnd: '',
    lastSyncedAt: '',
    lastError: ''
  };
}

function normalizeBillingState(value) {
  const billing = getBillingApi();
  if (billing?.normalizeBillingState) {
    return billing.normalizeBillingState(value);
  }

  return getDefaultBillingState();
}

function isProPlanActive() {
  return getBillingApi()?.isPro?.(currentBilling) === true;
}

function getActiveDailyScoreLimit() {
  const billing = getBillingApi();
  if (billing?.getDailyScoreLimit) {
    return billing.getDailyScoreLimit(currentBilling);
  }

  return FREE_DAILY_SCORE_LIMIT;
}

function stopExtensionBackedWork() {
  clearTimeout(historySaveTimer);
  clearTimeout(dailyActivitySaveTimer);
  historySaveTimer = null;
  dailyActivitySaveTimer = null;
}

function markExtensionContextInvalidated() {
  if (extensionContextInvalidated) return;

  extensionContextInvalidated = true;
  stopExtensionBackedWork();
}

function isExtensionContextAvailable() {
  if (extensionContextInvalidated) return false;

  try {
    return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id) && Boolean(chrome.storage?.local);
  } catch (error) {
    if (isExtensionContextInvalidatedError(error)) {
      markExtensionContextInvalidated();
    }
    return false;
  }
}

function getChromeLastError() {
  try {
    return chrome.runtime?.lastError || null;
  } catch (error) {
    if (isExtensionContextInvalidatedError(error)) {
      markExtensionContextInvalidated();
    }
    return null;
  }
}

function isExtensionContextInvalidatedError(error) {
  return /extension context invalidated/i.test(String(error?.message || error));
}

function logChromeStorageError(message, error) {
  if (!error) return;
  if (isExtensionContextInvalidatedError(error)) {
    markExtensionContextInvalidated();
    return;
  }
  console.error(message, error);
}

function suppressExpectedExtensionInvalidation(event) {
  const error = event?.error || event?.reason || event;
  if (!isExtensionContextInvalidatedError(error)) return;

  markExtensionContextInvalidated();
  event?.preventDefault?.();
  event?.stopImmediatePropagation?.();
}

window.addEventListener('error', suppressExpectedExtensionInvalidation, true);
window.addEventListener('unhandledrejection', suppressExpectedExtensionInvalidation, true);

function safeChromeStorageGet(keys, fallback, errorMessage) {
  if (!isExtensionContextAvailable()) {
    return Promise.resolve(fallback);
  }

  try {
    return Promise.resolve(chrome.storage.local.get(keys)).catch((error) => {
      logChromeStorageError(errorMessage, error);
      return fallback;
    });
  } catch (error) {
    logChromeStorageError(errorMessage, error);
    return Promise.resolve(fallback);
  }
}

function safeChromeStorageSet(items, errorMessage) {
  if (!isExtensionContextAvailable()) return;

  try {
    Promise.resolve(chrome.storage.local.set(items)).catch((error) => {
      logChromeStorageError(errorMessage, error);
    });
  } catch (error) {
    logChromeStorageError(errorMessage, error);
  }
}

function safeChromeStorageRemove(keys, errorMessage) {
  if (!isExtensionContextAvailable()) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    try {
      chrome.storage.local.remove(keys, () => {
        const error = getChromeLastError();
        if (error) {
          logChromeStorageError(errorMessage, error);
        }
        resolve();
      });
    } catch (error) {
      logChromeStorageError(errorMessage, error);
      resolve();
    }
  });
}

function safeChromeStorageSetAsync(items, errorMessage) {
  if (!isExtensionContextAvailable()) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    try {
      chrome.storage.local.set(items, () => {
        const error = getChromeLastError();
        if (error) {
          logChromeStorageError(errorMessage, error);
        }
        resolve();
      });
    } catch (error) {
      logChromeStorageError(errorMessage, error);
      resolve();
    }
  });
}

function safeGetStorage() {
  return safeChromeStorageGet(DEFAULT_PREFERENCES, { ...DEFAULT_PREFERENCES }, 'ApplySignal storage error').then((result) => {
    const stored = { ...DEFAULT_PREFERENCES, ...result };
    stored.easyApplyPositive = stored.easyApplyPositive !== false;
    if (!['show', 'dim', 'hide'].includes(stored.lowPriorityDisplay)) {
      stored.lowPriorityDisplay = DEFAULT_PREFERENCES.lowPriorityDisplay;
    }
    stored.hideApplied = stored.hideApplied === true;
    stored.hideViewed = stored.hideViewed === true;
    stored.hidePromoted = stored.hidePromoted === true;
    stored.staleJobAgeDays = normalizeStaleJobAgeDays(stored.staleJobAgeDays);
    return stored;
  });
}

function safeGetBilling() {
  const defaultBilling = getDefaultBillingState();
  return safeChromeStorageGet(
    { [BILLING_STORAGE_KEY]: defaultBilling },
    { [BILLING_STORAGE_KEY]: defaultBilling },
    'ApplySignal billing storage error'
  ).then((result) => normalizeBillingState(result[BILLING_STORAGE_KEY]));
}

function safeGetJobHistory() {
  return safeChromeStorageGet({ [JOB_HISTORY_KEY]: {} }, {}, 'ApplySignal history storage error').then((result) => {
    const storedHistory = result[JOB_HISTORY_KEY];
    return storedHistory && typeof storedHistory === 'object' ? storedHistory : {};
  });
}

function safeGetDailyActivity() {
  return safeChromeStorageGet(
    { [DAILY_ACTIVITY_KEY]: null, [LEGACY_DAILY_STATS_KEY]: null },
    { [DAILY_ACTIVITY_KEY]: null, [LEGACY_DAILY_STATS_KEY]: null },
    'ApplySignal daily activity storage error'
  ).then((result) => {
    const storedActivity = result[DAILY_ACTIVITY_KEY] || result[LEGACY_DAILY_STATS_KEY];
    return normalizeDailyActivity(storedActivity);
  });
}

function maybeResetDailyLimitOnce() {
  return safeChromeStorageGet(
    { [DAILY_LIMIT_RESET_MARKER_KEY]: '' },
    { [DAILY_LIMIT_RESET_MARKER_KEY]: '' },
    'ApplySignal daily limit reset storage error'
  ).then((result) => {
    if (result[DAILY_LIMIT_RESET_MARKER_KEY] === DAILY_LIMIT_RESET_MARKER_VALUE) {
      return false;
    }

    return safeChromeStorageRemove(
      [DAILY_ACTIVITY_KEY, LEGACY_DAILY_STATS_KEY],
      'ApplySignal failed to clear daily limit state'
    ).then(() => safeChromeStorageSetAsync(
      { [DAILY_LIMIT_RESET_MARKER_KEY]: DAILY_LIMIT_RESET_MARKER_VALUE },
      'ApplySignal failed to persist daily limit reset marker'
    )).then(() => true);
  });
}

function maybeResetJobHistoryOnce() {
  return safeChromeStorageGet(
    { [JOB_HISTORY_RESET_MARKER_KEY]: '' },
    { [JOB_HISTORY_RESET_MARKER_KEY]: '' },
    'ApplySignal job history reset storage error'
  ).then((result) => {
    if (result[JOB_HISTORY_RESET_MARKER_KEY] === JOB_HISTORY_RESET_MARKER_VALUE) {
      return false;
    }

    return safeChromeStorageRemove(
      [JOB_HISTORY_KEY],
      'ApplySignal failed to clear job history state'
    ).then(() => safeChromeStorageSetAsync(
      { [JOB_HISTORY_RESET_MARKER_KEY]: JOB_HISTORY_RESET_MARKER_VALUE },
      'ApplySignal failed to persist job history reset marker'
    )).then(() => true);
  });
}

function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getEmptyDailyActivity(dateKey = getTodayKey()) {
  return {
    dateKey,
    levelsByKey: {},
    appliedKeys: [],
    skippedKeys: []
  };
}

function getUniqueStringList(value) {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item) => typeof item === 'string' && item))).slice(-MAX_DAILY_ACTIVITY_ENTRIES);
}

function normalizeDailyActivity(value) {
  const todayKey = getTodayKey();
  if (!value || typeof value !== 'object' || value.dateKey !== todayKey) {
    return getEmptyDailyActivity(todayKey);
  }

  const normalized = getEmptyDailyActivity(todayKey);
  const levelsByKey = value.levelsByKey && typeof value.levelsByKey === 'object' ? value.levelsByKey : {};
  const levelEntries = Object.entries(levelsByKey)
    .filter(([key, level]) => typeof key === 'string' && ['strong', 'maybe', 'low'].includes(level))
    .slice(-MAX_DAILY_ACTIVITY_ENTRIES);

  normalized.levelsByKey = Object.fromEntries(levelEntries);
  normalized.appliedKeys = getUniqueStringList(value.appliedKeys);
  normalized.skippedKeys = getUniqueStringList(value.skippedKeys);
  return normalized;
}

function pruneJobHistory(history) {
  const entries = Object.entries(history);
  if (entries.length <= MAX_JOB_HISTORY_ENTRIES) return history;

  return Object.fromEntries(
    entries
      .sort(([, a], [, b]) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0))
      .slice(0, MAX_JOB_HISTORY_ENTRIES)
  );
}

function scheduleJobHistorySave() {
  clearTimeout(historySaveTimer);
  historySaveTimer = setTimeout(() => {
    if (!isExtensionContextAvailable()) return;

    jobHistory = pruneJobHistory(jobHistory);
    safeChromeStorageSet({ [JOB_HISTORY_KEY]: jobHistory }, 'ApplySignal failed to save job history');
  }, 500);
}

function scheduleDailyActivitySave() {
  clearTimeout(dailyActivitySaveTimer);
  dailyActivitySaveTimer = setTimeout(() => {
    if (!isExtensionContextAvailable()) return;

    dailyActivity = normalizeDailyActivity(dailyActivity);
    safeChromeStorageSet({ [DAILY_ACTIVITY_KEY]: dailyActivity }, 'ApplySignal failed to save daily activity');
  }, 350);
}

function ensureDailyActivityForToday() {
  const todayKey = getTodayKey();
  if (!dailyActivity || dailyActivity.dateKey !== todayKey) {
    dailyActivity = getEmptyDailyActivity(todayKey);
    scheduleDailyActivitySave();
  }

  return dailyActivity;
}

function recordDailyLevel(jobKey, level) {
  if (!jobKey || !['strong', 'maybe', 'low'].includes(level)) return;

  const activity = ensureDailyActivityForToday();
  if (activity.levelsByKey[jobKey] === level) return;

  activity.levelsByKey[jobKey] = level;
  const entries = Object.entries(activity.levelsByKey);
  if (entries.length > MAX_DAILY_ACTIVITY_ENTRIES) {
    activity.levelsByKey = Object.fromEntries(entries.slice(-MAX_DAILY_ACTIVITY_ENTRIES));
  }

  scheduleDailyActivitySave();
}

function getDailyScoreCount() {
  const activity = ensureDailyActivityForToday();
  return Object.keys(activity.levelsByKey || {}).length;
}

function hasDailyScore(jobKey) {
  const activity = ensureDailyActivityForToday();
  return Boolean(jobKey && activity.levelsByKey?.[jobKey]);
}

function getDailyScoreQuotaState() {
  const used = getDailyScoreCount();
  const limit = getActiveDailyScoreLimit();
  const isUnlimited = !Number.isFinite(limit);
  const remaining = isUnlimited ? null : Math.max(0, limit - used);
  return {
    limit,
    remaining,
    used,
    isLimited: !isUnlimited && remaining <= 0,
    isUnlimited,
    plan: isProPlanActive() ? 'pro' : 'free'
  };
}

function canScoreJobToday(jobKey) {
  const quota = getDailyScoreQuotaState();
  return quota.isUnlimited || hasDailyScore(jobKey) || quota.used < quota.limit;
}

function recordDailyAction(action, jobKey) {
  if (!jobKey || !['applied', 'skipped'].includes(action)) return;

  const activity = ensureDailyActivityForToday();
  const listName = action === 'applied' ? 'appliedKeys' : 'skippedKeys';
  const keys = new Set(activity[listName] || []);
  if (keys.has(jobKey)) return;

  keys.add(jobKey);
  activity[listName] = Array.from(keys).slice(-MAX_DAILY_ACTIVITY_ENTRIES);
  scheduleDailyActivitySave();
}

function resetCurrentPageCardState() {
  currentPageCardState = new WeakMap();
  currentPageCardElements = new Set();
}

function setCurrentPageCardState(card, jobKey, analysis, dailyFlags = {}) {
  if (!card || !jobKey || !analysis) return;

  currentPageCardElements.add(card);
  currentPageCardState.set(card, {
    key: jobKey,
    level: analysis.level,
    applied: dailyFlags.applied === true,
    skipped: dailyFlags.skipped === true
  });
}

function removeCurrentPageCardState(card) {
  if (!card) return;

  currentPageCardElements.delete(card);
  currentPageCardState.delete(card);
}

function getCurrentSummaryCounts() {
  const counts = {
    strong: 0,
    maybe: 0,
    low: 0,
    applied: 0,
    skipped: 0
  };

  for (const card of Array.from(currentPageCardElements)) {
    if (!card.isConnected) {
      currentPageCardElements.delete(card);
      currentPageCardState.delete(card);
      continue;
    }

    const state = currentPageCardState.get(card);
    if (!state) continue;

    if (state.level in counts) {
      counts[state.level] += 1;
    }

    if (state.applied) {
      counts.applied += 1;
    }

    if (state.skipped) {
      counts.skipped += 1;
    }
  }

  return counts;
}

function getDailyActionFlags(jobKey) {
  const activity = ensureDailyActivityForToday();
  return {
    applied: activity.appliedKeys.includes(jobKey),
    skipped: activity.skippedKeys.includes(jobKey)
  };
}

function extractJobIdFromHref(href) {
  if (!href) return null;

  try {
    const url = new URL(href, location.origin);
    const match = url.pathname.match(/\/jobs\/view\/(\d+)/);
    if (match) return match[1];

    return url.searchParams.get('currentJobId') || url.searchParams.get('jobId') || null;
  } catch (error) {
    return null;
  }
}

function extractJobIdFromText(value) {
  if (!value) return null;

  const match = String(value).match(/(?:jobPosting|jobs?)[^\d]*(\d{6,})|(\d{6,})/i);
  return match?.[1] || match?.[2] || null;
}

function getJobIdFromOwnAttributes(element) {
  if (!element) return null;

  for (const attribute of JOB_ID_ATTRIBUTES) {
    const jobId = extractJobIdFromText(element.getAttribute?.(attribute));
    if (jobId) return jobId;
  }

  return null;
}

function getJobIdFromElement(element) {
  if (!element) return null;

  let cursor = element;
  while (cursor && cursor !== document.body && cursor !== document.documentElement) {
    const hrefJobId = extractJobIdFromHref(cursor.href);
    if (hrefJobId) return hrefJobId;

    const jobId = getJobIdFromOwnAttributes(cursor);
    if (jobId) return jobId;

    cursor = cursor.parentElement;
  }

  return null;
}

function getJobIdsInElement(element) {
  const ids = new Set();
  if (!element) return ids;

  const addId = (jobId) => {
    if (jobId) ids.add(jobId);
  };

  addId(element.href ? extractJobIdFromHref(element.href) : null);
  addId(getJobIdFromOwnAttributes(element));

  if (typeof element.querySelectorAll !== 'function') {
    return ids;
  }

  element.querySelectorAll(JOB_LINK_SELECTOR).forEach((link) => {
    addId(extractJobIdFromHref(link.href));
    addId(getJobIdFromOwnAttributes(link));
  });

  element.querySelectorAll(JOB_ID_ATTRIBUTE_SELECTOR).forEach((candidate) => {
    addId(getJobIdFromOwnAttributes(candidate));
  });

  return ids;
}

function getJobReferenceFromLink(link) {
  if (!link) return '';

  const jobId = extractJobIdFromHref(link.href) || getJobIdFromOwnAttributes(link);
  if (jobId) return `id:${jobId}`;

  const title = normalizeText(link.textContent || link.innerText || '');
  if (title) return `title:${title}`;

  return link.href ? `href:${link.href}` : '';
}

function isDirectJobViewLink(link) {
  if (!link?.href) return false;

  try {
    return new URL(link.href, location.origin).pathname.startsWith('/jobs/view/');
  } catch (error) {
    return false;
  }
}

function hasLikelyCollectionJobContent(element, jobLink = null) {
  const linkText = normalizeText(jobLink?.innerText || jobLink?.textContent || '');
  if (['more', 'clear'].includes(linkText)) return false;

  const text = normalizeText(element?.innerText || element?.textContent || '');
  return text.length >= 40 && COLLECTION_JOB_ROW_SIGNAL_PATTERN.test(text);
}

function getElementArea(element) {
  const rect = element?.getBoundingClientRect?.();
  return rect ? rect.width * rect.height : 0;
}

function hasLikelyCollectionJobRowText(text) {
  return COLLECTION_JOB_ROW_SIGNAL_PATTERN.test(text) && COLLECTION_JOB_LOCATION_PATTERN.test(text);
}

function getJobReferencesInElement(element) {
  const references = new Set();
  if (!element) return references;

  const addReference = (reference) => {
    if (reference) references.add(reference);
  };

  if (element.matches?.(JOB_LINK_SELECTOR)) {
    addReference(getJobReferenceFromLink(element));
  }

  if (typeof element.querySelectorAll !== 'function') {
    return references;
  }

  element.querySelectorAll(JOB_LINK_SELECTOR).forEach((link) => {
    addReference(getJobReferenceFromLink(link));
  });

  return references;
}

function getSelectorMatches(root, selector) {
  if (typeof root?.querySelectorAll !== 'function') return [];

  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (error) {
    return selector
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .flatMap((part) => {
        try {
          return Array.from(root.querySelectorAll(part));
        } catch (selectorError) {
          return [];
        }
      });
  }
}

function matchesSelector(element, selector) {
  if (!element || typeof element.matches !== 'function') return false;

  try {
    return element.matches(selector);
  } catch (error) {
    return selector
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .some((part) => {
        try {
          return element.matches(part);
        } catch (selectorError) {
          return false;
        }
      });
  }
}

function closestSelector(element, selector) {
  if (!element) return null;

  try {
    return element.closest(selector);
  } catch (error) {
    let cursor = element;
    while (cursor && cursor !== document.body && cursor !== document.documentElement) {
      if (matchesSelector(cursor, selector)) return cursor;
      cursor = cursor.parentElement;
    }
  }

  return null;
}

function hasMultipleDistinctJobs(element) {
  if (getJobIdFromOwnAttributes(element)) return false;
  if ((element.querySelectorAll?.(DISMISS_JOB_BUTTON_SELECTOR).length || 0) === 1) return false;

  return getJobIdsInElement(element).size > 1 || getJobReferencesInElement(element).size > 1;
}

function getJobTitleText(card, jobLink = null) {
  const linkedText = normalizeText(jobLink?.textContent || jobLink?.innerText || '');
  if (linkedText) return linkedText;

  const titleCandidate = card?.querySelector?.('a, h3, h2, [role="heading"], strong');
  return normalizeText(titleCandidate?.textContent || card?.textContent || '').slice(0, 120);
}

function isLikelySingleJobCardElement(element, text) {
  return (
    matchesSelector(element, JOB_CARD_CONTAINER_SELECTOR) ||
    matchesSelector(element, JOB_CARD_SHELL_SELECTOR) ||
    Boolean(element.querySelector?.(DISMISS_JOB_BUTTON_SELECTOR)) ||
    FALLBACK_JOB_SIGNAL_PATTERN.test(text)
  );
}

function getSingleDismissJobCard(element) {
  let cursor = element?.parentElement || null;
  let fallback = null;
  let depth = 0;

  while (cursor && cursor !== document.body && cursor !== document.documentElement && depth < 10) {
    const dismissCount = cursor.querySelectorAll?.(DISMISS_JOB_BUTTON_SELECTOR).length || 0;
    if (dismissCount > 1) break;

    const text = normalizeText(cursor.textContent || '');
    const hasJobSignal =
      Boolean(cursor.querySelector?.(JOB_LINK_SELECTOR)) ||
      Boolean(getJobIdFromElement(cursor)) ||
      FALLBACK_JOB_SIGNAL_PATTERN.test(text);

    if (dismissCount === 1 && hasJobSignal && text.length > 40 && text.length < 1400) {
      fallback = cursor;
    }

    cursor = cursor.parentElement;
    depth += 1;
  }

  return fallback;
}

function getBestSingleJobAncestor(element, { includeSelf = false } = {}) {
  let cursor = includeSelf ? element : element?.parentElement || null;
  let fallback = null;
  let depth = 0;

  while (cursor && cursor !== document.body && cursor !== document.documentElement && depth < 10) {
    const ownJobId = getJobIdFromOwnAttributes(cursor);
    const jobIds = getJobIdsInElement(cursor);
    const jobReferences = getJobReferencesInElement(cursor);
    if (!ownJobId && (jobIds.size > 1 || jobReferences.size > 1)) break;

    const text = normalizeText(cursor.textContent || '');
    const hasSingleJobReference = Boolean(ownJobId) || jobIds.size === 1 || jobReferences.size === 1;
    if (hasSingleJobReference && text.length > 20 && text.length < 1200 && isLikelySingleJobCardElement(cursor, text)) {
      fallback = cursor;
    }

    cursor = cursor.parentElement;
    depth += 1;
  }

  return fallback;
}

function isVisibleElement(element) {
  if (!element) return false;

  const style = window.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden') return false;

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function isInJobCardContext(element) {
  return Boolean(closestSelector(element, JOB_CARD_SELECTOR));
}

function isJobDetailPaneElement(element) {
  return Boolean(closestSelector(element, DETAIL_PANE_SELECTOR));
}

function isLikelyFallbackJobRow(element, { allowTextOnly = false } = {}) {
  if (!element || element === document.body || element === document.documentElement) return false;
  if (closestSelector(element, 'header, nav')) return false;
  if (!isVisibleElement(element) || isJobDetailPaneElement(element)) return false;

  const rect = element.getBoundingClientRect();
  if (rect.width < 180 || rect.height < 36 || rect.height > 280) return false;

  const text = normalizeText(element.innerText || element.textContent || '');
  if (text.length < 40 || text.length > 1100) return false;

  const hasSingleJobReference = getJobIdsInElement(element).size === 1 || getJobReferencesInElement(element).size === 1;
  const dismissCount = element.querySelectorAll?.(DISMISS_JOB_BUTTON_SELECTOR).length || 0;
  const hasJobLink = Boolean(element.querySelector?.(JOB_LINK_SELECTOR));

  if (hasSingleJobReference || (dismissCount === 1 && COLLECTION_JOB_ROW_SIGNAL_PATTERN.test(text))) {
    return true;
  }

  return allowTextOnly && !hasMultipleDistinctJobs(element) && (hasJobLink || hasLikelyCollectionJobRowText(text));
}

function getNearestVisibleJobLinkContainer(link) {
  if (!link) return null;

  const linkReference = getJobReferenceFromLink(link);
  let cursor = link;
  let fallback = null;
  let depth = 0;

  while (cursor && cursor !== document.body && cursor !== document.documentElement && depth < 14) {
    if (isJobDetailPaneElement(cursor)) break;

    if (isVisibleElement(cursor)) {
      const jobIds = getJobIdsInElement(cursor);
      const jobReferences = getJobReferencesInElement(cursor);
      const hasThisLink =
        cursor === link ||
        !linkReference ||
        jobReferences.has(linkReference) ||
        cursor.contains(link);
      const hasMultipleJobs = !getJobIdFromOwnAttributes(cursor) && (jobIds.size > 1 || jobReferences.size > 1);
      const text = normalizeText(getCardSearchText(cursor));
      const rect = cursor.getBoundingClientRect();
      const isUsableHost = rect.width >= 24 && rect.height >= 14 && text.length >= 6;

      if (hasThisLink && isUsableHost && !hasMultipleJobs) {
        fallback = cursor;
      }

      if (hasMultipleJobs && fallback) break;
    }

    cursor = cursor.parentElement;
    depth += 1;
  }

  return fallback;
}

function getLikelyFallbackJobRows(root, { includeGenericBlocks = false } = {}) {
  const selector = includeGenericBlocks
    ? `${FALLBACK_JOB_ROW_SELECTOR}, main div`
    : FALLBACK_JOB_ROW_SELECTOR;
  const rows = getSelectorMatches(root, selector)
    .filter((element) => isLikelyFallbackJobRow(element, { allowTextOnly: true }))
    .sort((a, b) => getElementArea(b) - getElementArea(a));
  const accepted = [];

  rows.forEach((row) => {
    if (!accepted.some((existing) => existing.contains(row))) {
      accepted.push(row);
    }
  });

  return accepted;
}

function cacheJobAnalysis(jobKey, jobLink, analysis) {
  if (!jobKey || !analysis) return;

  analysis.jobTitleText = normalizeText(jobLink?.textContent || jobLink?.innerText || analysis.jobTitleText || '');
  analysisByJobIdentity.set(jobKey, analysis);
  if (analysis.jobTitleText) {
    analysisByJobTitle.set(analysis.jobTitleText, analysis);
  }

  const href = jobLink?.href;
  const jobId = extractJobIdFromHref(href);
  if (href) {
    analysisByJobIdentity.set(`href:${href}`, analysis);
  }
  if (jobId) {
    analysisByJobIdentity.set(`id:${jobId}`, analysis);
    analysisByJobIdentity.set(`href:${jobId}`, analysis);
  }
}

function createLoadingBanner() {
  const banner = document.createElement('div');
  banner.className = 'applysignal-loading-banner';
  banner.setAttribute('role', 'status');
  banner.setAttribute('aria-live', 'polite');

  const spinner = document.createElement('span');
  spinner.className = 'applysignal-loading-banner__spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const textWrap = document.createElement('span');

  const text = document.createElement('span');
  text.className = 'applysignal-loading-banner__text';
  text.textContent = 'ApplySignal loading';

  const subtext = document.createElement('div');
  subtext.className = 'applysignal-loading-banner__subtext';
  subtext.textContent = 'Scanning visible job cards';

  textWrap.appendChild(text);
  textWrap.appendChild(subtext);
  banner.appendChild(spinner);
  banner.appendChild(textWrap);
  return banner;
}

function showLoadingBanner() {
  if (!document.body) return null;

  let banner = document.querySelector(LOADING_BANNER_SELECTOR);
  if (!banner) {
    banner = createLoadingBanner();
    document.body.appendChild(banner);
  }

  loadingBannerShownAt = Date.now();
  clearTimeout(loadingBannerHideTimer);
  loadingBannerHideTimer = null;
  clearTimeout(loadingBannerAutoHideTimer);
  loadingBannerAutoHideTimer = setTimeout(() => hideLoadingBanner({ delay: false }), 10000);
  return banner;
}

function hideLoadingBanner({ delay = true } = {}) {
  const banner = document.querySelector(LOADING_BANNER_SELECTOR);
  if (!banner) return;

  const minVisibleMs = 350;
  const elapsed = Date.now() - loadingBannerShownAt;
  const remaining = delay ? Math.max(0, minVisibleMs - elapsed) : 0;

  clearTimeout(loadingBannerHideTimer);
  clearTimeout(loadingBannerAutoHideTimer);
  loadingBannerHideTimer = setTimeout(() => {
    banner.remove();
    loadingBannerHideTimer = null;
    loadingBannerAutoHideTimer = null;
  }, remaining);
}

function getDetailPaneJobLink() {
  const anchors = Array.from(document.querySelectorAll(JOB_LINK_SELECTOR));
  const candidates = anchors.filter((anchor) => isVisibleElement(anchor) && !isInJobCardContext(anchor));

  if (!candidates.length) return null;

  const titledCandidate = candidates.find((anchor) => anchor.closest('h1, h2, [role="heading"]'));
  return titledCandidate || candidates[0];
}

function getDetailPaneTitleContainer(expectedTitleText = '') {
  const containers = Array.from(document.querySelectorAll('main h1, main h2, main [role="heading"], h1, h2, [role="heading"]'));
  const visibleContainers = containers.filter((container) => isVisibleElement(container) && !isInJobCardContext(container));

  if (expectedTitleText) {
    const exactMatch = visibleContainers.find((container) => {
      const containerText = normalizeText(container.textContent || '');
      return containerText === expectedTitleText || containerText.includes(expectedTitleText);
    });

    if (exactMatch) return exactMatch;
  }

  const indexedTitleMatch = visibleContainers.find((container) => analysisByJobTitle.has(normalizeText(container.textContent || '')));
  if (indexedTitleMatch) return indexedTitleMatch;

  const anchorMatch = visibleContainers.find((container) => container.querySelector(JOB_LINK_SELECTOR));
  if (anchorMatch) return anchorMatch;

  return visibleContainers[0] || null;
}

function getDetailPaneRoot(titleContainer = null, detailLink = null) {
  const anchors = [titleContainer, detailLink].filter(Boolean);

  for (const anchor of anchors) {
    const pane = anchor.closest?.(DETAIL_PANE_SELECTOR);
    if (pane && isVisibleElement(pane)) return pane;
  }

  const panes = Array.from(document.querySelectorAll(DETAIL_PANE_SELECTOR)).filter(isVisibleElement);
  return panes.find((pane) => pane.querySelector('h1, h2, [role="heading"]')) || panes[0] || null;
}

function getCachedDetailPaneAnalysis(titleContainer, detailLink) {
  const titleText = normalizeText(titleContainer?.textContent || '');
  const keys = new Set();

  if (detailLink) {
    const detailJobKey = getJobIdentity(detailLink, detailLink);
    const detailJobId = extractJobIdFromHref(detailLink.href);
    if (detailJobKey) keys.add(detailJobKey);
    if (detailLink.href) keys.add(`href:${detailLink.href}`);
    if (detailJobId) {
      keys.add(`id:${detailJobId}`);
      keys.add(`href:${detailJobId}`);
    }
  }

  for (const key of keys) {
    const analysis = analysisByJobIdentity.get(key);
    if (analysis) return analysis;
  }

  if (titleText) {
    const titleAnalysis = analysisByJobTitle.get(titleText);
    if (titleAnalysis) return titleAnalysis;
  }

  const selectedAnalysis = activeSelectedJobKey ? analysisByJobIdentity.get(activeSelectedJobKey) : null;
  if (selectedAnalysis?.jobTitleText && selectedAnalysis.jobTitleText === titleText) {
    return selectedAnalysis;
  }

  return null;
}

function analyzeDetailPane(titleContainer, detailLink) {
  const detailRoot = getDetailPaneRoot(titleContainer, detailLink);
  if (!detailRoot || !hasMeaningfulVisibleText(detailRoot)) return null;

  const jobLink = detailLink && detailRoot.contains(detailLink)
    ? detailLink
    : detailRoot.querySelector(JOB_LINK_SELECTOR);
  const history = updateJobHistory(detailRoot, jobLink);
  const analysis = analyzeJobCard(detailRoot, currentPreferences, history);
  analysis.history = history;
  analysis.jobTitleText = normalizeText(titleContainer?.textContent || '') || getJobTitleText(detailRoot, jobLink);
  analysis.dailyFlags = getDailyActionFlags(history.key);
  cacheJobAnalysis(history.key, jobLink, analysis);
  return analysis;
}

function createAnalysisTooltip(analysis, tooltipId) {
  const tooltip = document.createElement('div');
  tooltip.id = tooltipId;
  tooltip.className = 'applysignal-tooltip';
  tooltip.setAttribute('role', 'tooltip');

  const title = document.createElement('div');
  title.className = 'applysignal-tooltip__title';
  title.textContent = analysis.label;

  const scoreLine = document.createElement('div');
  scoreLine.className = 'applysignal-tooltip__score';
  scoreLine.textContent = `ApplySignal score: ${formatSignedScore(analysis.score)}`;

  const historyList = document.createElement('div');
  historyList.className = 'applysignal-tooltip__history';
  if (analysis.history) {
    const historyLines = [
      `First seen: ${analysis.history.firstSeen} (${analysis.history.firstSeenAgo})`,
      `Seen: ${analysis.history.seenCount} ${analysis.history.seenCount === 1 ? 'time' : 'times'}`,
      `LinkedIn says: ${analysis.history.linkedInSays}`,
      `Status: ${analysis.history.status}`
    ];

    if (analysis.history.reappeared) {
      historyLines.push(`Reappeared: ${analysis.history.reappearedCount} ${analysis.history.reappearedCount === 1 ? 'time' : 'times'}`);
    }

    historyLines.forEach((line) => {
      const item = document.createElement('div');
      item.textContent = line;
      historyList.appendChild(item);
    });
  }

  tooltip.appendChild(title);
  tooltip.appendChild(scoreLine);
  if (analysis.history) {
    tooltip.appendChild(historyList);
  }
  tooltip.appendChild(createTooltipReasonSections(analysis));
  return tooltip;
}

function positionAnalysisTooltip(trigger, tooltip) {
  const triggerRect = trigger.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const viewportPadding = 8;
  const preferredLeft = triggerRect.right + 10;
  const maxLeft = window.innerWidth - tooltipRect.width - viewportPadding;
  const left = Math.max(viewportPadding, Math.min(preferredLeft, maxLeft));
  const top = Math.max(
    viewportPadding,
    Math.min(triggerRect.top, window.innerHeight - tooltipRect.height - viewportPadding)
  );

  tooltip.style.left = `${left}px`;
  tooltip.style.right = 'auto';
  tooltip.style.top = `${top}px`;
  tooltip.style.bottom = 'auto';
  tooltip.style.transform = 'none';
}

function attachAnalysisTooltip(trigger, tooltip) {
  let isPinnedOpen = false;

  const openTooltip = () => {
    tooltip.setAttribute('data-open', 'true');
    positionAnalysisTooltip(trigger, tooltip);
    window.addEventListener('scroll', positionAnalysisTooltipBound, true);
    window.addEventListener('resize', positionAnalysisTooltipBound);
  };

  const closeTooltip = () => {
    isPinnedOpen = false;
    tooltip.removeAttribute('data-open');
    window.removeEventListener('scroll', positionAnalysisTooltipBound, true);
    window.removeEventListener('resize', positionAnalysisTooltipBound);
    document.removeEventListener('click', closePinnedTooltip);
  };

  const closeHoverTooltip = () => {
    if (!isPinnedOpen) {
      closeTooltip();
    }
  };

  const closePinnedTooltip = (event) => {
    const path = event.composedPath?.() || [];
    if (path.includes(trigger) || path.includes(tooltip)) return;
    closeTooltip();
  };

  const togglePinnedTooltip = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isPinnedOpen) {
      closeTooltip();
      return;
    }

    isPinnedOpen = true;
    openTooltip();
    document.addEventListener('click', closePinnedTooltip);
  };

  const positionAnalysisTooltipBound = () => positionAnalysisTooltip(trigger, tooltip);

  trigger.addEventListener('mouseenter', openTooltip);
  trigger.addEventListener('mouseleave', closeHoverTooltip);
  trigger.addEventListener('focus', openTooltip);
  trigger.addEventListener('blur', closeTooltip);
  trigger.addEventListener('click', togglePinnedTooltip);

  return { openTooltip, closeTooltip };
}

function removeAnalysisTooltip(trigger) {
  const tooltipId = trigger.dataset.applysignalTooltipId;
  if (tooltipId) {
    document.getElementById(tooltipId)?.remove();
  }
}

function createDetailStatusBadge(analysis) {
  const badge = document.createElement('span');
  badge.className = `applysignal-detail-status applysignal-detail-status--${analysis.level}`;
  badge.dataset.applysignalDetailStatus = analysis.level;
  badge.dataset.applysignalTooltipId = `applysignal-tooltip-${++nextTooltipId}`;
  badge.setAttribute('tabindex', '0');
  badge.setAttribute('aria-label', `ApplySignal ${analysis.label}`);
  badge.setAttribute('aria-describedby', badge.dataset.applysignalTooltipId);

  const icon = document.createElement('span');
  icon.className = 'applysignal-detail-status__icon';
  if (analysis.level === 'low') {
    icon.appendChild(createLowBadgeIcon(13));
  } else {
    icon.textContent = analysis.badgeText;
  }

  const text = document.createElement('span');
  text.className = 'applysignal-detail-status__text';
  text.textContent = analysis.label;

  badge.appendChild(icon);
  badge.appendChild(text);

  const tooltip = createAnalysisTooltip(analysis, badge.dataset.applysignalTooltipId);
  document.body.appendChild(tooltip);
  attachAnalysisTooltip(badge, tooltip);
  return badge;
}

function syncDetailPaneStatus() {
  document.querySelectorAll(DETAIL_STATUS_SELECTOR).forEach((element) => {
    removeAnalysisTooltip(element);
    element.remove();
  });

  const titleContainer = getDetailPaneTitleContainer();
  if (!titleContainer) return;

  const detailLink = getDetailPaneJobLink();
  const analysis = getCachedDetailPaneAnalysis(titleContainer, detailLink) || analyzeDetailPane(titleContainer, detailLink);

  if (!analysis) return;

  titleContainer.appendChild(createDetailStatusBadge(analysis));
}

function handleJobSelectionClick(event) {
  if (!isLinkedInJobsPage()) return;
  if (!(event.target instanceof Element)) return;

  const jobLink = event.target.closest(JOB_LINK_SELECTOR);
  if (!jobLink) return;

  const card = getStableJobCard(jobLink);
  if (!card || card === document.body || card === document.documentElement) return;

  activeSelectedJobKey = getJobIdentity(card, jobLink);
}

function observeJobSelection() {
  document.addEventListener('click', handleJobSelectionClick, true);
}

function setBooleanDataAttribute(element, name, value) {
  if (!element) return;
  if (value) {
    element.setAttribute(name, 'true');
  } else {
    element.removeAttribute(name);
  }
}

function applySummaryFlags(card, flags) {
  const shell = getVisualCardShell(card);
  const summaryFlags = {
    strong: flags?.strong === true,
    maybe: flags?.maybe === true,
    low: flags?.low === true,
    applied: flags?.applied === true,
    skipped: flags?.skipped === true
  };

  setBooleanDataAttribute(card, 'data-applysignal-summary-strong', summaryFlags.strong);
  setBooleanDataAttribute(card, 'data-applysignal-summary-maybe', summaryFlags.maybe);
  setBooleanDataAttribute(card, 'data-applysignal-summary-low', summaryFlags.low);
  setBooleanDataAttribute(card, 'data-applysignal-summary-applied', summaryFlags.applied);
  setBooleanDataAttribute(card, 'data-applysignal-summary-skipped', summaryFlags.skipped);

  if (shell) {
    setBooleanDataAttribute(shell, 'data-applysignal-summary-strong', summaryFlags.strong);
    setBooleanDataAttribute(shell, 'data-applysignal-summary-maybe', summaryFlags.maybe);
    setBooleanDataAttribute(shell, 'data-applysignal-summary-low', summaryFlags.low);
    setBooleanDataAttribute(shell, 'data-applysignal-summary-applied', summaryFlags.applied);
    setBooleanDataAttribute(shell, 'data-applysignal-summary-skipped', summaryFlags.skipped);
  }
}

function clearSummaryFlags(card) {
  const shell = getVisualCardShell(card);
  [
    'data-applysignal-summary-strong',
    'data-applysignal-summary-maybe',
    'data-applysignal-summary-low',
    'data-applysignal-summary-applied',
    'data-applysignal-summary-skipped'
  ].forEach((attr) => {
    card.removeAttribute(attr);
    shell?.removeAttribute(attr);
  });
}

function isLinkedInJobsPage() {
  return (
    location.origin === LINKEDIN_JOBS_ORIGIN &&
    (location.pathname === LINKEDIN_JOBS_PATH || location.pathname.startsWith(`${LINKEDIN_JOBS_PATH}/`))
  );
}

function isLinkedInJobsCollectionPage() {
  return isLinkedInJobsPage() && location.pathname.startsWith(`${LINKEDIN_JOBS_PATH}/collections/`);
}

function applySummaryFilterToPage() {
  if (!document.body) return;

  if (activeSummaryFilter) {
    document.body.setAttribute('data-applysignal-summary-filter', activeSummaryFilter);
  } else {
    document.body.removeAttribute('data-applysignal-summary-filter');
  }
}

function getSummaryFilterLabel(filterKey) {
  const labels = {
    strong: 'Worth applying',
    maybe: 'Review first',
    low: 'Low priority',
    applied: 'Applied today',
    skipped: 'Skipped today'
  };

  return labels[filterKey] || 'selected';
}

function getPaginationContainer() {
  const directMatch = Array.from(document.querySelectorAll(PAGINATION_CONTAINER_SELECTOR)).find(isVisibleElement);
  if (directMatch) return directMatch;

  const paginationButtons = Array.from(document.querySelectorAll('button[aria-label], a[aria-label]')).filter((element) => {
    const label = element.getAttribute('aria-label') || '';
    return /\b(next|previous)\b/i.test(label) && /page/i.test(label);
  });

  const visibleButton = paginationButtons.find(isVisibleElement);
  return visibleButton?.closest('nav, section, div') || null;
}

function hasAvailableNextPage(pagination) {
  const nextControl = Array.from(pagination.querySelectorAll('button[aria-label], a[aria-label]')).find((element) => {
    const label = element.getAttribute('aria-label') || '';
    return /\bnext\b/i.test(label) && /page/i.test(label);
  });

  if (!nextControl) return true;
  return !nextControl.disabled && nextControl.getAttribute('aria-disabled') !== 'true';
}

function updateFilterPaginationNotice() {
  document.querySelectorAll(FILTER_PAGINATION_NOTICE_SELECTOR).forEach((notice) => notice.remove());
  if (!activeSummaryFilter || !shouldShowSummaryDashboard()) return;

  const pagination = getPaginationContainer();
  if (!pagination?.parentElement) return;
  if (!hasAvailableNextPage(pagination)) return;

  const notice = document.createElement('div');
  notice.className = FILTER_PAGINATION_NOTICE_SELECTOR.slice(1);
  notice.setAttribute('role', 'note');
  notice.textContent = `Looking for ${getSummaryFilterLabel(activeSummaryFilter)} jobs? Check the next page for more matches.`;

  pagination.parentElement.insertBefore(notice, pagination);
}

function cancelScheduledUiRefresh() {
  if (uiRefreshTimer === null) return;

  if (uiRefreshTimerIsRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(uiRefreshTimer);
  } else {
    clearTimeout(uiRefreshTimer);
  }

  uiRefreshTimer = null;
  uiRefreshTimerIsRaf = false;
}

function clearRouteRefreshTimers() {
  routeRefreshTimers.forEach((timer) => clearTimeout(timer));
  routeRefreshTimers = [];
}

function clearPotentialNavigationScanTimers() {
  potentialNavigationScanTimers.forEach((timer) => clearTimeout(timer));
  potentialNavigationScanTimers = [];
}

function clearJobsPageRecoveryScanTimers() {
  jobsPageRecoveryScanTimers.forEach((timer) => clearTimeout(timer));
  jobsPageRecoveryScanTimers = [];
}

function hasApplySignalCoverage() {
  return Boolean(
    document.querySelector(BADGE_SELECTOR) ||
    document.querySelector(QUOTA_BADGE_SELECTOR) ||
    document.querySelector('[data-applysignal-checked]')
  );
}

function hasLightweightJobCandidates() {
  return Boolean(document.querySelector(LIGHTWEIGHT_JOB_CANDIDATE_SELECTOR));
}

function isActivelyScrolling() {
  return Date.now() - lastScrollAt < ACTIVE_SCROLL_DEFER_MS;
}

function handleScrollActivity() {
  lastScrollAt = Date.now();
}

function scheduleJobsPageRecoveryScans({ forceRestart = false } = {}) {
  if (!document.body || !isLinkedInJobsPage()) return;
  if (!forceRestart && jobsPageRecoveryScanTimers.length) return;

  clearJobsPageRecoveryScanTimers();
  const runId = ++jobsPageRecoveryRunId;

  JOBS_PAGE_RECOVERY_SCAN_DELAYS.forEach((delayMs, index) => {
    const timer = setTimeout(() => {
      jobsPageRecoveryScanTimers = jobsPageRecoveryScanTimers.filter((activeTimer) => activeTimer !== timer);

      if (runId !== jobsPageRecoveryRunId || !isLinkedInJobsPage()) return;
      if (hasApplySignalCoverage()) {
        clearJobsPageRecoveryScanTimers();
        return;
      }

      if (index > 1 && isActivelyScrolling()) return;
      if (!hasLightweightJobCandidates()) return;

      scanJobCards({ forceRefresh: index < 4 });
      if (hasApplySignalCoverage()) {
        clearJobsPageRecoveryScanTimers();
      }
    }, delayMs);

    jobsPageRecoveryScanTimers.push(timer);
  });
}

function scheduleRouteRefreshScans() {
  clearRouteRefreshTimers();

  const delays = isLinkedInJobsCollectionPage()
    ? COLLECTION_ROUTE_REFRESH_SCAN_DELAYS
    : ROUTE_REFRESH_SCAN_DELAYS;

  delays.forEach((delayMs, index) => {
    const timer = setTimeout(() => {
      routeRefreshTimers = routeRefreshTimers.filter((activeTimer) => activeTimer !== timer);
      if (index > 1 && hasApplySignalCoverage()) return;
      if (index > 1 && isActivelyScrolling() && hasLightweightJobCandidates()) {
        scheduleFallbackRescan(1200);
        return;
      }
      scanJobCards({ forceRefresh: index < 2 });
    }, delayMs);

    routeRefreshTimers.push(timer);
  });
}

function refreshVisibleUi({ hideBannerDelay = true } = {}) {
  uiRefreshTimer = null;
  uiRefreshTimerIsRaf = false;
  if (!isLinkedInJobsPage()) {
    clearApplySignalPageState();
    return;
  }
  clearDetailPaneCardTreatment();
  updateSummary();
  syncDetailPaneStatus();
  hideLoadingBanner({ delay: hideBannerDelay });
}

function scheduleUiRefresh() {
  if (!isLinkedInJobsPage()) {
    clearApplySignalPageState();
    return;
  }

  if (uiRefreshTimer !== null) return;

  if (typeof requestAnimationFrame === 'function') {
    uiRefreshTimerIsRaf = true;
    uiRefreshTimer = requestAnimationFrame(refreshVisibleUi);
  } else {
    uiRefreshTimerIsRaf = false;
    uiRefreshTimer = setTimeout(refreshVisibleUi, 0);
  }
}

function scheduleFallbackRescan(delayMs = 2500) {
  if (!isLinkedInJobsPage()) return;

  clearTimeout(pendingFallbackScanTimer);
  pendingFallbackScanTimer = setTimeout(() => {
    pendingFallbackScanTimer = null;
    if (isActivelyScrolling() && hasApplySignalCoverage()) {
      scheduleFallbackRescan(1200);
      return;
    }
    scanJobCards();
  }, delayMs);
}

function scheduleEmptyScanRetry() {
  if (!isLinkedInJobsPage() || pendingEmptyScanRetryTimer !== null) return;
  if (emptyScanRetryCount >= EMPTY_SCAN_RETRY_DELAYS.length) return;

  const delayMs = EMPTY_SCAN_RETRY_DELAYS[emptyScanRetryCount];
  pendingEmptyScanRetryTimer = setTimeout(() => {
    pendingEmptyScanRetryTimer = null;
    emptyScanRetryCount += 1;
    if (isActivelyScrolling() && hasApplySignalCoverage()) {
      scheduleEmptyScanRetry();
      return;
    }
    scanJobCards();
  }, delayMs);
}

function toggleSummaryFilter(filterKey) {
  activeSummaryFilter = activeSummaryFilter === filterKey ? '' : filterKey;
  applySummaryFilterToPage();
  updateSummary();
}

function normalizeText(text) {
  return text
    .replace(/[\s\u00A0]+/g, ' ')
    .trim()
    .toLowerCase();
}

function formatSignedScore(score) {
  return score > 0 ? `+${score}` : String(score);
}

function getSignalChipLevel(points) {
  if (points > 0) return 'strong';
  if (points <= -2) return 'low';
  return 'maybe';
}

function formatHistoryDate(timestamp) {
  if (!timestamp) return 'Unknown';

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric'
  }).format(new Date(timestamp));
}

function getAgeDays(timestamp, now = Date.now()) {
  if (!timestamp) return 0;
  return Math.max(0, Math.floor((now - timestamp) / DAY_MS));
}

function formatRelativeAge(timestamp, now = Date.now()) {
  const ageDays = getAgeDays(timestamp, now);
  if (ageDays <= 0) return 'today';
  if (ageDays === 1) return '1d ago';
  if (ageDays < 14) return `${ageDays}d ago`;

  const weeks = Math.floor(ageDays / 7);
  if (weeks < 8) return `${weeks}w ago`;

  const months = Math.floor(ageDays / 30);
  if (months < 12) return `${months}mo ago`;

  const years = Math.floor(ageDays / 365);
  return `${years}y ago`;
}

function getLinkedInPostingText(text) {
  const match = /\b(?:reposted|posted)\s+\d+\s*(?:minute|hour|day|week|month)s?\s+ago\b/i.exec(text);
  if (!match) return 'Not shown';

  return match[0].replace(/^\w/, (char) => char.toUpperCase());
}

function getCurrentHistoryStatus(text) {
  if (/no longer accepting applications/i.test(text)) return 'Closed';
  if (/\balready applied\b|\bapplied\b/i.test(text)) return 'Applied';
  if (/promoted/i.test(text)) return 'Still promoted';
  if (/actively reviewing applicants/i.test(text)) return 'Actively reviewing';
  if (/\bviewed\b/i.test(text)) return 'Viewed';
  return 'Visible';
}

function parseSalary(text) {
  const normalized = text.replace(/\u2011|\u2013|\u2014/g, '-');
  const annualRange = /\$\s*([\d,]+(?:\.\d+)?)(k?)\s*-\s*\$\s*([\d,]+(?:\.\d+)?)(k?)\s*(?:\/yr|\/year|per year|year|yr)/i;
  const annualSingle = /\$\s*([\d,]+(?:\.\d+)?)(k?)\s*(?:\/yr|\/year|per year|year|yr)/i;
  const hourlyRange = /\$\s*([\d,]+(?:\.\d+)?)(k?)\s*-\s*\$\s*([\d,]+(?:\.\d+)?)(k?)\s*(?:\/hr|\/hour|per hour|hour|hr)/i;
  const hourlySingle = /\$\s*([\d,]+(?:\.\d+)?)(k?)\s*(?:\/hr|\/hour|per hour|hour|hr)/i;

  const parseValue = (value, suffix) => {
    let num = Number(value.replace(/,/g, ''));
    if (Number.isNaN(num)) return null;
    if (suffix.toLowerCase() === 'k') {
      num *= 1000;
    }
    return num;
  };

  let match = annualRange.exec(normalized);
  if (match) {
    const min = parseValue(match[1], match[2]);
    return { minAnnual: min, raw: match[0], type: 'annual' };
  }

  match = annualSingle.exec(normalized);
  if (match) {
    const min = parseValue(match[1], match[2]);
    return { minAnnual: min, raw: match[0], type: 'annual' };
  }

  match = hourlyRange.exec(normalized);
  if (match) {
    const min = parseValue(match[1], match[2]);
    return { minHourly: min, raw: match[0], type: 'hourly' };
  }

  match = hourlySingle.exec(normalized);
  if (match) {
    const min = parseValue(match[1], match[2]);
    return { minHourly: min, raw: match[0], type: 'hourly' };
  }

  return null;
}

function parseApplicantCount(text) {
  const overMatch = /\bover\s+([\d,]+)\s+applicants?\b/i.exec(text);
  if (overMatch) {
    return {
      count: Number(overMatch[1].replace(/,/g, '')),
      isApproximateHigh: true
    };
  }

  const plusMatch = /\b([\d,]+)\+\s+applicants?\b/i.exec(text);
  if (plusMatch) {
    return {
      count: Number(plusMatch[1].replace(/,/g, '')),
      isApproximateHigh: true
    };
  }

  const countMatch = /\b([\d,]+)\s+applicants?\b/i.exec(text);
  if (countMatch) {
    return {
      count: Number(countMatch[1].replace(/,/g, '')),
      isApproximateHigh: false
    };
  }

  return null;
}

function parsePostingAge(text) {
  const match = /\b(reposted|posted)?\s*(\d+)\s*(minute|hour|day|week|month)s?\s+ago\b/i.exec(text);
  if (!match) return null;

  const amount = Number(match[2]);
  const unit = match[3].toLowerCase();
  const multipliers = {
    minute: 1 / 1440,
    hour: 1 / 24,
    day: 1,
    week: 7,
    month: 30
  };

  return {
    days: amount * multipliers[unit],
    isRepost: /reposted/i.test(match[1] || '')
  };
}

function getCardSearchText(card) {
  const baseText = normalizeText(card.textContent || '');
  const ownAriaLabel = card.getAttribute?.('aria-label') || '';
  const ownTitle = card.getAttribute?.('title') || '';
  const ariaLabels = Array.from(card.querySelectorAll('[aria-label]'))
    .map((element) => element.getAttribute('aria-label'))
    .filter(Boolean)
    .join(' ');

  return `${baseText} ${ownAriaLabel} ${ownTitle} ${ariaLabels}`.trim();
}

function getSignalDisplayLabel(signal) {
  const rawLabel = signal.chipLabel || signal.label;
  const labelOverrides = {
    'Actively reviewing applicants': 'Actively reviewing',
    'Benefits signal visible': 'Benefits visible',
    'Network or alumni signal visible': 'Alumni/network signal',
    'Verified signal visible': 'Verified company/job signal',
    'Salary not visible': 'Salary not shown',
    'Salary is visible': 'Salary visible'
  };

  return labelOverrides[rawLabel] || rawLabel;
}

function getGroupedReasonSections(signals) {
  const positive = [];
  const caution = [];

  [...signals]
    .sort((a, b) => Math.abs(b.points) - Math.abs(a.points))
    .forEach((signal) => {
      const item = {
        points: signal.points,
        label: getSignalDisplayLabel(signal)
      };

      if (signal.points > 0) {
        positive.push(item);
      } else if (signal.points < 0) {
        caution.push(item);
      }
    });

  return [
    { key: 'positive', title: 'Good signals', tone: 'positive', items: positive },
    { key: 'caution', title: 'Caution signals', tone: 'caution', items: caution }
  ].filter((section) => section.items.length);
}

function getHistoryInsights(history) {
  const signals = [];
  const warnings = [];

  if (!history) {
    return { signals, warnings, risk: '' };
  }

  if (history.reappeared) {
    signals.push({
      points: -3,
      label: 'Reappeared after disappearing',
      chipLabel: 'Reappeared'
    });
    warnings.push({
      label: 'Reappeared',
      severity: 'high'
    });
  }

  if (history.firstSeenAgeDays >= 14) {
    signals.push({
      points: -2,
      label: 'First seen 14+ days ago',
      chipLabel: `First seen ${history.firstSeenAgo}`
    });
    warnings.push({
      label: `First seen ${history.firstSeenAgo}`,
      severity: 'high'
    });
  }

  if (history.seenCount >= 3) {
    signals.push({
      points: -1,
      label: 'Seen 3+ times',
      chipLabel: `Seen ${history.seenCount} times`
    });
    warnings.push({
      label: `Seen ${history.seenCount} times`,
      severity: 'medium'
    });
  }

  return {
    signals,
    warnings,
    risk: warnings.some((warning) => warning.severity === 'high') ? 'high' : warnings.length ? 'medium' : ''
  };
}

function analyzeJobCard(card, preferences, history = null) {
  const text = getCardSearchText(card);
  const signals = [];
  const historyInsights = getHistoryInsights(history);
  const isApplied = /\balready applied\b|\bapplied\b/i.test(text);
  const isViewed = /\bviewed\b/i.test(text);
  const isPromoted = /promoted/i.test(text);

  const addSignal = (points, label, chipLabel = label) => {
    signals.push({ points, label, chipLabel });
  };

  if (/no longer accepting applications/i.test(text)) {
    addSignal(-10, 'No longer accepting applications');
  }

  if (isApplied) {
    addSignal(-4, 'Already applied');
  }

  if (/actively reviewing applicants/i.test(text)) {
    addSignal(4, 'Actively reviewing applicants', 'Actively reviewing');
  }

  if (/\bbe an early applicant\b|\bearly applicant\b/i.test(text)) {
    addSignal(3, 'Early applicant signal');
  }

  const applicantInfo = parseApplicantCount(text);
  if (applicantInfo && Number.isFinite(applicantInfo.count)) {
    if (applicantInfo.isApproximateHigh || applicantInfo.count >= 100) {
      addSignal(-4, 'High applicant count', '100+ applicants');
    } else if (applicantInfo.count <= 10) {
      addSignal(3, 'Low applicant count');
    } else if (applicantInfo.count <= 50) {
      addSignal(2, 'Moderate applicant count');
    } else {
      addSignal(-1, 'Applicant count is getting crowded');
    }
  }

  const salaryInfo = parseSalary(text);
  if (salaryInfo) {
    if (salaryInfo.type === 'annual') {
      addSignal(2, 'Salary is visible');
    } else if (salaryInfo.type === 'hourly') {
      addSignal(1, 'Hourly pay is visible');
    }
  }

  const postingAge = parsePostingAge(text);
  if (postingAge) {
    if (postingAge.isRepost) {
      addSignal(-3, 'Reposted listing', 'Reposted');
    }

    if (postingAge.days <= 1) {
      addSignal(
        postingAge.isRepost ? 1 : 3,
        postingAge.isRepost ? 'Reposted today' : 'Posted today',
        postingAge.isRepost ? 'Reposted today' : 'Fresh'
      );
    } else if (postingAge.days <= 3) {
      if (!postingAge.isRepost) {
        addSignal(2, 'Recently posted', 'Fresh');
      }
    } else if (postingAge.days <= 7) {
      if (!postingAge.isRepost) {
        addSignal(1, 'Posted this week', 'Fresh');
      }
    } else if (postingAge.days >= 30) {
      addSignal(-4, postingAge.isRepost ? 'Reposted for a month or more' : 'Old listing');
    } else if (postingAge.days >= 14) {
      addSignal(-2, postingAge.isRepost ? 'Reposted for weeks' : 'Stale listing');
    }
  }

  if (preferences.easyApplyPositive && /easy apply/i.test(text)) {
    addSignal(1, 'Easy Apply available');
  }

  if (/\bbenefit\b|\bbenefits\b|\b401\(k\)\b|\bvision\b|\bdental\b|\bmedical\b/i.test(text)) {
    addSignal(1, 'Benefits signal visible');
  }

  if (/\balumni\b|\bconnection\b|\bconnections\b/i.test(text)) {
    addSignal(1, 'Network or alumni signal visible');
  }

  if (/\bverification\b|\bverified\b/i.test(text)) {
    addSignal(1, 'Verified signal visible');
  }

  if (/\brecruiter\b|\bhiring team\b|\bhiring manager\b/i.test(text)) {
    addSignal(1, 'Hiring contact signal visible');
  }

  const allSignals = [...signals, ...historyInsights.signals];
  const score = allSignals.reduce((total, signal) => total + signal.points, 0);
  let level = 'maybe';
  let label = 'Review first';
  let badgeText = '\u26A0';

  if (score <= -3) {
    level = 'low';
    label = 'Low priority';
    badgeText = '\u2715';
  } else if (score >= 3) {
    level = 'strong';
    label = 'Worth applying';
    badgeText = '\u2713';
  }

  if (isApplied) {
    level = 'low';
    label = 'Already applied';
    badgeText = '\u2715';
  }

  const sortedSignals = [...allSignals].sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  const appliedSignal = allSignals.find((signal) => signal.label === 'Already applied');
  const topSignal = appliedSignal || sortedSignals[0] || null;
  const topReason = topSignal?.chipLabel || 'No strong signals';
  const reasonSections = getGroupedReasonSections(allSignals);
  const reasons = allSignals.map((signal) => {
    const prefix = signal.points > 0 ? '+' : '-';
    return `${prefix} ${getSignalDisplayLabel(signal)}`;
  });

  if (!reasons.length) {
    reasons.push('No strong visible signals found');
  }

  return {
    score,
    level,
    badgeText,
    label,
    topReason,
    topReasonPoints: topSignal?.points ?? 0,
    historyRisk: historyInsights.risk,
    historyWarnings: historyInsights.warnings,
    isApplied,
    isViewed,
    isPromoted,
    postingAgeDays: postingAge?.days ?? null,
    reasonSections,
    reasons
  };
}

function getSingleJobRowFromElement(element) {
  let cursor = element?.parentElement || null;
  let fallback = null;
  let depth = 0;

  while (cursor && cursor !== document.body && cursor !== document.documentElement && depth < 12) {
    if (isJobDetailPaneElement(cursor)) break;

    const text = normalizeText(cursor.textContent || '');
    const hasSingleJobReference = getJobIdsInElement(cursor).size === 1 || getJobReferencesInElement(cursor).size === 1;
    const isReasonableRow = text.length >= 40 && text.length <= 1800 && isVisibleElement(cursor);

    if (hasSingleJobReference && isReasonableRow) {
      fallback = cursor;
    }

    if (!hasSingleJobReference && fallback) {
      break;
    }

    cursor = cursor.parentElement;
    depth += 1;
  }

  return fallback;
}

function getStableJobCard(anchor) {
  return (
    getSingleDismissJobCard(anchor) ||
    getSingleJobRowFromElement(anchor) ||
    getBestSingleJobAncestor(anchor) ||
    closestSelector(anchor, JOB_CARD_CONTAINER_SELECTOR) ||
    getFallbackJobCardFromElement(anchor) ||
    closestSelector(anchor, JOB_CARD_SELECTOR) ||
    closestSelector(anchor, 'li, article')
  );
}

function getFallbackJobCardFromElement(element) {
  let cursor = element?.parentElement || null;
  let depth = 0;
  let firstSignalCandidate = null;

  while (cursor && cursor !== document.body && cursor !== document.documentElement && depth < 8) {
    const text = normalizeText(cursor.textContent || '');
    const hasDismissAction = Boolean(cursor.querySelector(DISMISS_JOB_BUTTON_SELECTOR));
    const hasJobSignal =
      Boolean(cursor.querySelector(JOB_LINK_SELECTOR)) ||
      Boolean(getJobIdFromElement(cursor)) ||
      FALLBACK_JOB_SIGNAL_PATTERN.test(text);

    if (text.length > 40 && text.length < 900 && hasDismissAction && hasJobSignal) {
      return cursor;
    }

    if (!firstSignalCandidate && text.length > 40 && text.length < 900 && hasJobSignal) {
      firstSignalCandidate = cursor;
    }

    cursor = cursor.parentElement;
    depth += 1;
  }

  return firstSignalCandidate;
}

function getJobIdentity(card, jobLink) {
  const jobId = getJobIdFromElement(card) || getJobIdFromElement(jobLink);
  if (jobId) return `id:${jobId}`;

  if (jobLink?.href) {
    try {
      const url = new URL(jobLink.href, location.origin);
      const match = url.pathname.match(/\/jobs\/view\/(\d+)/);
      if (match) return `href:${match[1]}`;
    } catch (error) {
      // Fall through to the raw href below.
    }

    return `href:${jobLink.href}`;
  }

  return `text:${getJobTitleText(card, jobLink)}`;
}

function updateJobHistory(card, jobLink) {
  const historyKey = getJobIdentity(card, jobLink);
  const text = getCardSearchText(card);
  const now = Date.now();
  const existing = jobHistory[historyKey] || {};
  const previousLastSeenAt = Number(existing.lastSeenAt) || 0;
  const isNewSighting = !seenHistoryKeysOnPage.has(historyKey);
  const isReappeared = Boolean(
    existing.firstSeenAt &&
    previousLastSeenAt &&
    isNewSighting &&
    now - previousLastSeenAt >= REAPPEARED_GAP_MS
  );
  const entry = {
    firstSeenAt: existing.firstSeenAt || now,
    lastSeenAt: now,
    seenCount: Number(existing.seenCount) || 0,
    lastLinkedInPostingText: getLinkedInPostingText(text),
    lastStatus: getCurrentHistoryStatus(text),
    reappearedCount: Number(existing.reappearedCount) || 0,
    lastReappearedAt: existing.lastReappearedAt || null
  };

  if (isNewSighting) {
    entry.seenCount += 1;
    seenHistoryKeysOnPage.add(historyKey);
  }

  if (isReappeared) {
    entry.reappearedCount += 1;
    entry.lastReappearedAt = now;
  }

  jobHistory[historyKey] = entry;
  scheduleJobHistorySave();
  if (entry.lastStatus === 'Applied') {
    recordDailyAction('applied', historyKey);
  }

  return {
    key: historyKey,
    firstSeenAt: entry.firstSeenAt,
    firstSeen: formatHistoryDate(entry.firstSeenAt),
    firstSeenAgo: formatRelativeAge(entry.firstSeenAt, now),
    firstSeenAgeDays: getAgeDays(entry.firstSeenAt, now),
    seenCount: entry.seenCount,
    linkedInSays: entry.lastLinkedInPostingText,
    status: entry.lastStatus,
    reappeared: entry.reappearedCount > 0,
    reappearedCount: entry.reappearedCount,
    lastReappearedAt: entry.lastReappearedAt
  };
}

function getPotentialJobCards(root = document.body) {
  const cardsByJob = new Map();
  const anchors = [];
  const cardCandidates = [];
  const dismissButtons = [];
  const fallbackSeeds = [];

  const addCard = (card, jobLink = null) => {
    if (!card || card === document.body || card === document.documentElement) {
      return;
    }

    const resolvedJobLink = jobLink || (matchesSelector(card, JOB_LINK_SELECTOR) ? card : card.querySelector(JOB_LINK_SELECTOR));
    const candidates = [
      getSingleDismissJobCard(resolvedJobLink || card),
      resolvedJobLink ? getSingleJobRowFromElement(resolvedJobLink) : null,
      resolvedJobLink ? getNearestVisibleJobLinkContainer(resolvedJobLink) : null,
      getSingleJobRowFromElement(card),
      resolvedJobLink && card.contains(resolvedJobLink) ? getBestSingleJobAncestor(resolvedJobLink) : null,
      getBestSingleJobAncestor(card, { includeSelf: true }),
      card
    ];

    let candidate = null;
    let candidateJobLink = null;

    for (const nextCandidate of candidates) {
      if (
        !nextCandidate ||
        nextCandidate === document.body ||
        nextCandidate === document.documentElement ||
        isJobDetailPaneElement(nextCandidate) ||
        hasMultipleDistinctJobs(nextCandidate)
      ) {
        continue;
      }

      const nextJobLink = resolvedJobLink && nextCandidate.contains(resolvedJobLink)
        ? resolvedJobLink
        : nextCandidate.querySelector(JOB_LINK_SELECTOR);
      const jobId = getJobIdFromElement(nextCandidate) || getJobIdFromElement(nextJobLink);
      const className = typeof nextCandidate.className === 'string' ? nextCandidate.className : '';
      const hasJobCardClass = /\bjob/i.test(className);
      const hasDismissAction = Boolean(nextCandidate.querySelector(DISMISS_JOB_BUTTON_SELECTOR));
      const hasFallbackJobSignal = FALLBACK_JOB_SIGNAL_PATTERN.test(nextCandidate.textContent || '');
      const hasCollectionRowSignal = isLikelyFallbackJobRow(nextCandidate, { allowTextOnly: true });
      const hasJobLinkSignal =
        Boolean(nextJobLink) && (isDirectJobViewLink(nextJobLink) || hasLikelyCollectionJobContent(nextCandidate, nextJobLink));

      if (hasJobLinkSignal || jobId || hasJobCardClass || hasDismissAction || hasFallbackJobSignal || hasCollectionRowSignal) {
        candidate = nextCandidate;
        candidateJobLink = nextJobLink;
        break;
      }
    }

    if (!candidate) return;

    const identity = getJobIdentity(candidate, candidateJobLink);
    const existing = cardsByJob.get(identity);
    if (!existing || (existing.contains(candidate) && existing !== candidate)) {
      cardsByJob.set(identity, candidate);
    }
  };

  if (root?.nodeType === Node.ELEMENT_NODE && matchesSelector(root, JOB_LINK_SELECTOR)) {
    anchors.push(root);
  }

  if (root?.nodeType === Node.ELEMENT_NODE && matchesSelector(root, DISMISS_JOB_BUTTON_SELECTOR)) {
    dismissButtons.push(root);
  }

  if (root?.nodeType === Node.ELEMENT_NODE && matchesSelector(root, FALLBACK_JOB_SEED_SELECTOR)) {
    fallbackSeeds.push(root);
  }

  if (typeof root.querySelectorAll === 'function') {
    anchors.push(...getSelectorMatches(root, JOB_LINK_SELECTOR));
  }

  for (const anchor of anchors) {
    addCard(getStableJobCard(anchor) || getNearestVisibleJobLinkContainer(anchor) || anchor, anchor);
  }

  if (root?.nodeType === Node.ELEMENT_NODE && matchesSelector(root, JOB_CARD_SELECTOR)) {
    cardCandidates.push(root);
  }

  if (typeof root.querySelectorAll === 'function') {
    cardCandidates.push(...getSelectorMatches(root, JOB_CARD_SELECTOR));
    cardCandidates.push(...getLikelyFallbackJobRows(root));
    dismissButtons.push(...getSelectorMatches(root, DISMISS_JOB_BUTTON_SELECTOR));
    fallbackSeeds.push(...getSelectorMatches(root, FALLBACK_JOB_SEED_SELECTOR));
  }

  for (const candidate of cardCandidates) {
    addCard(getStableJobCard(candidate) || candidate);
  }

  for (const button of dismissButtons) {
    addCard(getStableJobCard(button));
  }

  for (const seed of fallbackSeeds) {
    addCard(getFallbackJobCardFromElement(seed));
  }

  if (!cardsByJob.size && typeof root.querySelectorAll === 'function') {
    for (const row of getLikelyFallbackJobRows(root, { includeGenericBlocks: true })) {
      addCard(getStableJobCard(row) || row);
    }
  }

  return Array.from(cardsByJob.values());
}

function getRectDebugSnapshot(element) {
  const rect = element?.getBoundingClientRect?.();
  if (!rect) return null;

  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height)
  };
}

function getElementDebugLabel(element) {
  if (!element) return null;

  const className = typeof element.className === 'string' ? element.className : '';
  return {
    tag: element.tagName?.toLowerCase() || '',
    id: element.id || '',
    className: normalizeText(className).slice(0, 140),
    role: element.getAttribute?.('role') || '',
    dataViewName: element.getAttribute?.('data-view-name') || '',
    jobId: getJobIdFromElement(element),
    text: normalizeText(element.innerText || element.textContent || '').slice(0, 180),
    rect: getRectDebugSnapshot(element)
  };
}

function getCardDebugSample(card) {
  const jobLink = matchesSelector(card, JOB_LINK_SELECTOR) ? card : card.querySelector?.(JOB_LINK_SELECTOR);
  const overlayHost = getCardOverlayHost(card, jobLink);

  return {
    card: getElementDebugLabel(card),
    linkHref: jobLink?.href || '',
    linkText: normalizeText(jobLink?.innerText || jobLink?.textContent || '').slice(0, 140),
    isDetailPane: isJobDetailPaneElement(card),
    hasMeaningfulText: hasMeaningfulVisibleText(card),
    hasMultipleJobs: hasMultipleDistinctJobs(card),
    isProcessable: isProcessableJobCard(card),
    overlayHost: getElementDebugLabel(overlayHost),
    overlayHostDisplay: overlayHost ? window.getComputedStyle(overlayHost).display : ''
  };
}

function getDebugStateElement() {
  let element = document.getElementById(DEBUG_STATE_ID);
  if (element) return element;

  element = document.createElement('script');
  element.id = DEBUG_STATE_ID;
  element.type = 'application/json';
  (document.head || document.documentElement).appendChild(element);
  return element;
}

function publishApplySignalDebugSnapshot({ candidates = null, processableCandidates = null, source = 'manual' } = {}) {
  if (!document.documentElement) return;

  try {
    const candidateList = candidates || (document.body ? getPotentialJobCards(document.body) : []);
    const processableList = processableCandidates || candidateList.filter(isProcessableJobCard);
    const rawLinks = getSelectorMatches(document, JOB_LINK_SELECTOR);
    const rawRouteLinks = getSelectorMatches(document, JOBS_ROUTE_LINK_SELECTOR);
    const rawCards = getSelectorMatches(document, JOB_CARD_SELECTOR);
    const fallbackRows = document.body ? getLikelyFallbackJobRows(document.body, { includeGenericBlocks: true }) : [];
    const snapshot = {
      source,
      timestamp: new Date().toISOString(),
      url: location.href,
      isJobsPage: isLinkedInJobsPage(),
      isCollectionPage: isLinkedInJobsCollectionPage(),
      extensionContextAvailable: isExtensionContextAvailable(),
      extensionContextInvalidated,
      billingPlan: currentBilling.plan,
      billingStatus: currentBilling.status,
      quotaState: getDailyScoreQuotaState(),
      stylePresent: Boolean(document.getElementById(PAGE_STYLE_ID)),
      summaryCount: document.querySelectorAll(SUMMARY_SELECTOR).length,
      badgeCount: document.querySelectorAll(BADGE_SELECTOR).length,
      quotaBadgeCount: document.querySelectorAll(QUOTA_BADGE_SELECTOR).length,
      loadingBannerCount: document.querySelectorAll(LOADING_BANNER_SELECTOR).length,
      checkedCardCount: document.querySelectorAll('[data-applysignal-checked]').length,
      rawJobLinkCount: rawLinks.length,
      rawJobsRouteLinkCount: rawRouteLinks.length,
      rawJobCardSelectorCount: rawCards.length,
      fallbackRowCount: fallbackRows.length,
      potentialCardCount: candidateList.length,
      processableCardCount: processableList.length,
      routeRefreshTimerCount: routeRefreshTimers.length,
      potentialNavigationTimerCount: potentialNavigationScanTimers.length,
      jobsPageRecoveryTimerCount: jobsPageRecoveryScanTimers.length,
      hasFallbackScanTimer: pendingFallbackScanTimer !== null,
      hasEmptyScanRetryTimer: pendingEmptyScanRetryTimer !== null,
      observerAttachedToCurrentBody: observedDomRoot === document.body,
      activelyScrolling: isActivelyScrolling(),
      emptyScanRetryCount,
      lastScan: lastApplySignalScanStats,
      firstLinks: rawLinks.slice(0, 5).map((link) => ({
        href: link.href,
        text: normalizeText(link.innerText || link.textContent || '').slice(0, 140),
        rect: getRectDebugSnapshot(link)
      })),
      firstCards: candidateList.slice(0, 5).map(getCardDebugSample)
    };

    getDebugStateElement().textContent = JSON.stringify(snapshot);
  } catch (error) {
    try {
      getDebugStateElement().textContent = JSON.stringify({
        source,
        timestamp: new Date().toISOString(),
        url: location.href,
        debugError: String(error?.message || error)
      });
    } catch (debugError) {
      // Nothing useful to do if the DOM cannot accept debug state.
    }
  }
}

function hasMeaningfulVisibleText(card) {
  const text = normalizeText(getCardSearchText(card));
  const jobLink = matchesSelector(card, JOB_LINK_SELECTOR) ? card : card.querySelector?.(JOB_LINK_SELECTOR);
  const hasJobId = Boolean(extractJobIdFromHref(card.href) || extractJobIdFromHref(jobLink?.href) || getJobIdFromElement(card));
  return hasJobId || (text.length >= 6 && text.includes(' '));
}

function getVisualCardShell(card) {
  if (!card) return null;
  if (matchesSelector(card, JOB_CARD_SHELL_SELECTOR)) return card;

  const shell = card.querySelector(JOB_CARD_SHELL_SELECTOR);
  if (shell) return shell;

  return matchesSelector(card, JOB_CARD_SELECTOR) ? card : null;
}

function isDisplayContentsElement(element) {
  if (!element) return false;
  if (element.getAttribute?.('data-display-contents') === 'true') return true;

  return window.getComputedStyle(element).display === 'contents';
}

function getFirstLayoutChild(element) {
  if (!element?.children?.length) return null;

  return Array.from(element.children).find((child) => {
    if (matchesSelector(child, `${BADGE_SELECTOR}, ${CHIP_SELECTOR}, ${HISTORY_CHIPS_SELECTOR}`)) {
      return false;
    }

    const style = window.getComputedStyle(child);
    if (style.display === 'none' || style.display === 'contents') return false;

    const rect = child.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }) || null;
}

function getPaintedLayoutDescendant(root, { includeRoot = false } = {}) {
  if (!root) return null;

  const candidates = includeRoot ? [root] : [];
  if (typeof root.querySelectorAll === 'function') {
    candidates.push(...root.querySelectorAll('*'));
  }

  return candidates
    .filter((element) => {
      if (matchesSelector(element, `${BADGE_SELECTOR}, ${CHIP_SELECTOR}, ${HISTORY_CHIPS_SELECTOR}`)) return false;
      if (isDisplayContentsElement(element) || !isVisibleElement(element)) return false;

      const text = normalizeText(element.innerText || element.textContent || '');
      if (text.length < 20) return false;

      const rect = element.getBoundingClientRect();
      return rect.width > 80 && rect.height > 30;
    })
    .sort((a, b) => {
      const aRect = a.getBoundingClientRect();
      const bRect = b.getBoundingClientRect();
      return bRect.width * bRect.height - aRect.width * aRect.height;
    })[0] || null;
}

function getCardOverlayHost(card, jobLink = null) {
  if (!card) return null;
  if (!isDisplayContentsElement(card)) return card;

  const linkedHost = jobLink && card.contains(jobLink)
    ? getPaintedLayoutDescendant(jobLink)
    : null;

  return linkedHost || getPaintedLayoutDescendant(card) || getFirstLayoutChild(card) || card;
}

function prepareOverlayHost(host) {
  if (!host || host === document.body || host === document.documentElement || isDisplayContentsElement(host)) {
    return false;
  }

  const style = window.getComputedStyle(host);
  if (style.display === 'inline') {
    host.style.display = 'inline-block';
  }

  if (style.position === 'static' || !style.position) {
    host.style.position = 'relative';
  }

  return true;
}

function removeCardOverlays(card) {
  if (!card?.querySelectorAll) return;

  card.querySelectorAll(BADGE_SELECTOR).forEach(removeScoreBadge);
  card.querySelectorAll(QUOTA_BADGE_SELECTOR).forEach((badge) => badge.remove());
  card.querySelectorAll(CHIP_SELECTOR).forEach((chip) => chip.remove());
  card.querySelectorAll(HISTORY_CHIPS_SELECTOR).forEach((chip) => chip.remove());
}

function hasCardOverlay(card) {
  return Boolean(card?.querySelector?.(BADGE_SELECTOR));
}

function hasQuotaOverlay(card) {
  return Boolean(card?.querySelector?.(QUOTA_BADGE_SELECTOR));
}

function hasAnyCardOverlay(card) {
  return hasCardOverlay(card) || hasQuotaOverlay(card);
}

function clearCardStateAttributes(element) {
  if (!element) return;

  element.removeAttribute('data-applysignal-checked');
  element.removeAttribute('data-applysignal-level');
  element.removeAttribute('data-applysignal-score');
  element.removeAttribute('data-applysignal-filter');
  element.removeAttribute('data-applysignal-filter-reasons');
  element.removeAttribute('data-applysignal-history-risk');
  element.removeAttribute('data-applysignal-job-key');
  element.removeAttribute('data-applysignal-quota-limited');
  element.removeAttribute('data-applysignal-quota-date');
  element.removeAttribute('data-applysignal-quota-job-key');
  element.removeAttribute('data-applysignal-summary-strong');
  element.removeAttribute('data-applysignal-summary-maybe');
  element.removeAttribute('data-applysignal-summary-low');
  element.removeAttribute('data-applysignal-summary-applied');
  element.removeAttribute('data-applysignal-summary-skipped');
  element.classList?.remove(VISUAL_HOST_CLASS);
}

function clearDetailPaneCardTreatment(root = document) {
  const detailPanes = [];

  if (root?.nodeType === Node.ELEMENT_NODE && root.matches?.(DETAIL_PANE_SELECTOR)) {
    detailPanes.push(root);
  }

  if (typeof root?.querySelectorAll === 'function') {
    detailPanes.push(...root.querySelectorAll(DETAIL_PANE_SELECTOR));
  }

  detailPanes.forEach((pane) => {
    const cleanupRoot = pane.closest?.(VISUAL_HOST_SELECTOR) || pane;
    cleanupRoot.querySelectorAll?.(BADGE_SELECTOR).forEach(removeScoreBadge);
    cleanupRoot.querySelectorAll?.(`${QUOTA_BADGE_SELECTOR}, ${CHIP_SELECTOR}, ${HISTORY_CHIPS_SELECTOR}`).forEach((element) => element.remove());

    if (cleanupRoot.matches?.(APPLYSIGNAL_CARD_STATE_SELECTOR)) {
      removeCurrentPageCardState(cleanupRoot);
      clearCardStateAttributes(cleanupRoot);
    }

    cleanupRoot.querySelectorAll?.(APPLYSIGNAL_CARD_STATE_SELECTOR).forEach((element) => {
      removeCurrentPageCardState(element);
      clearCardStateAttributes(element);
    });
  });
}

function setTreatmentAttributes(element, analysis, score, lowPriorityDisplay, filterReasons) {
  if (!element) return;

  element.setAttribute('data-applysignal-level', analysis.level);
  element.setAttribute('data-applysignal-score', score);
  element.setAttribute('data-applysignal-filter', lowPriorityDisplay);
  if (filterReasons.length) {
    element.setAttribute('data-applysignal-filter-reasons', filterReasons.join(','));
  } else {
    element.removeAttribute('data-applysignal-filter-reasons');
  }
  if (analysis.historyRisk) {
    element.setAttribute('data-applysignal-history-risk', analysis.historyRisk);
  } else {
    element.removeAttribute('data-applysignal-history-risk');
  }
  element.setAttribute('data-applysignal-job-key', analysis.history.key);
}

function clearTreatmentAttributes(element) {
  if (!element) return;

  element.removeAttribute('data-applysignal-level');
  element.removeAttribute('data-applysignal-score');
  element.removeAttribute('data-applysignal-filter');
  element.removeAttribute('data-applysignal-filter-reasons');
  element.removeAttribute('data-applysignal-history-risk');
  element.removeAttribute('data-applysignal-job-key');
  element.removeAttribute('data-applysignal-quota-limited');
  element.removeAttribute('data-applysignal-quota-date');
  element.removeAttribute('data-applysignal-quota-job-key');
  clearSummaryFlags(element);
  element.classList?.remove(VISUAL_HOST_CLASS);
}

function getCardFilterReasons(analysis, preferences) {
  const reasons = [];

  if (preferences.hideApplied && analysis.isApplied) {
    reasons.push('applied');
  }

  if (preferences.hideViewed && analysis.isViewed) {
    reasons.push('viewed');
  }

  if (preferences.hidePromoted && analysis.isPromoted) {
    reasons.push('promoted');
  }

  const staleCutoff = preferences.staleJobAgeDays === 'off' ? null : Number(preferences.staleJobAgeDays);
  if (Number.isFinite(staleCutoff) && analysis.postingAgeDays !== null && analysis.postingAgeDays >= staleCutoff) {
    reasons.push(`stale:${staleCutoff}`);
  }

  return reasons;
}

function createQuotaBadge() {
  const badge = document.createElement('div');
  badge.className = QUOTA_BADGE_SELECTOR.slice(1);
  badge.textContent = 'Free limit';
  badge.title = 'Free daily score limit reached. Upgrade to Pro for unlimited scoring.';
  return badge;
}

function setQuotaLimitAttributes(element, jobKey) {
  if (!element) return;

  element.setAttribute('data-applysignal-quota-limited', 'true');
  element.setAttribute('data-applysignal-quota-date', getTodayKey());
  element.setAttribute('data-applysignal-quota-job-key', jobKey);
}

function applyQuotaLimitToCard(card, jobLink, jobKey) {
  const overlayHost = getCardOverlayHost(card, jobLink);
  if (!prepareOverlayHost(overlayHost)) return false;

  removeCardOverlays(card);
  clearCardTreatment(card, overlayHost);
  const badge = createQuotaBadge();
  overlayHost.classList.add(VISUAL_HOST_CLASS);
  setQuotaLimitAttributes(card, jobKey);
  setQuotaLimitAttributes(overlayHost, jobKey);
  card.setAttribute('data-applysignal-checked', 'quota');
  overlayHost.appendChild(badge);
  return true;
}

function processJobCard(card, { forceRefresh = false } = {}) {
  if (!card || card === document.body || card === document.documentElement) {
    return false;
  }

  const wasChecked = card.hasAttribute('data-applysignal-checked');
  const isQuotaLimitedToday = card.getAttribute('data-applysignal-quota-date') === getTodayKey();
  if (wasChecked && !forceRefresh && hasAnyCardOverlay(card) && (!hasQuotaOverlay(card) || isQuotaLimitedToday)) {
    return false;
  }

  const jobLink = matchesSelector(card, JOB_LINK_SELECTOR) ? card : card.querySelector(JOB_LINK_SELECTOR);
  if (!hasMeaningfulVisibleText(card)) return false;
  const jobKey = getJobIdentity(card, jobLink);

  if (!canScoreJobToday(jobKey)) {
    return applyQuotaLimitToCard(card, jobLink, jobKey);
  }

  try {
    removeCardOverlays(card);

    const history = updateJobHistory(card, jobLink);
    const computed = analyzeJobCard(card, currentPreferences, history);
    computed.history = history;
    computed.jobTitleText = getJobTitleText(card, jobLink);
    computed.dailyFlags = getDailyActionFlags(computed.history.key);
    cacheJobAnalysis(computed.history.key, jobLink, computed);
    recordDailyLevel(computed.history.key, computed.level);
    const wrapper = createScoreBadge(computed);
    const chip = createReasonChip(computed);
    const overlayHost = getCardOverlayHost(card, jobLink);
    clearCardTreatment(card, overlayHost);
    if (!prepareOverlayHost(overlayHost)) return false;
    applyCardTreatment(card, computed, currentPreferences, overlayHost);

    overlayHost.appendChild(wrapper);
    if (chip) {
      overlayHost.appendChild(chip);
    }
    card.setAttribute('data-applysignal-checked', 'true');
    setCurrentPageCardState(card, computed.history.key, computed, computed.dailyFlags);
    return true;
  } catch (error) {
    console.error('ApplySignal failed to process a job card', error);
    return false;
  }
}

function applyCardTreatment(card, analysis, preferences, visualHost = null) {
  const score = String(analysis.score);
  const filterReasons = getCardFilterReasons(analysis, preferences);
  const lowPriorityDisplay = filterReasons.length
    ? 'hide'
    : analysis.level === 'low'
      ? preferences.lowPriorityDisplay
      : 'show';
  setTreatmentAttributes(card, analysis, score, lowPriorityDisplay, filterReasons);

  const summaryFlags = {
    strong: analysis.level === 'strong',
    maybe: analysis.level === 'maybe',
    low: analysis.level === 'low',
    applied: analysis.dailyFlags?.applied === true,
    skipped: analysis.dailyFlags?.skipped === true
  };
  applySummaryFlags(card, summaryFlags);

  const shell = getVisualCardShell(card);
  if (shell) {
    setTreatmentAttributes(shell, analysis, score, lowPriorityDisplay, filterReasons);
  }

  if (visualHost && visualHost !== shell) {
    visualHost.classList.add(VISUAL_HOST_CLASS);
    setTreatmentAttributes(visualHost, analysis, score, lowPriorityDisplay, filterReasons);
    applySummaryFlags(visualHost, summaryFlags);
  }
}

function clearCardTreatment(card, visualHost = null) {
  clearTreatmentAttributes(card);

  const shell = getVisualCardShell(card);
  if (shell) {
    clearTreatmentAttributes(shell);
  }

  clearTreatmentAttributes(visualHost);
  card.querySelectorAll?.(VISUAL_HOST_SELECTOR).forEach(clearTreatmentAttributes);
}

function removeScoreBadge(badge) {
  removeAnalysisTooltip(badge);
  badge.remove();
}

function createReasonChip(analysis) {
  if (!analysis.topReason || analysis.topReason === 'No strong signals') return null;

  const chip = document.createElement('div');
  chip.className = 'applysignal-reason-chip';
  chip.dataset.applysignalChipLevel = getSignalChipLevel(analysis.topReasonPoints ?? 0);
  chip.textContent = analysis.topReason;
  return chip;
}

function createHistoryWarningChips(analysis) {
  if (!analysis.historyWarnings?.length) return null;

  const container = document.createElement('div');
  container.className = 'applysignal-history-chips';

  analysis.historyWarnings.forEach((warning) => {
    const chip = document.createElement('div');
    chip.className = 'applysignal-history-chip';
    chip.dataset.applysignalHistorySeverity = warning.severity;
    chip.textContent = warning.label;
    container.appendChild(chip);
  });

  return container;
}

function createTooltipReasonSections(analysis) {
  const sections = analysis.reasonSections || [];
  const container = document.createElement('div');
  container.className = 'applysignal-tooltip__sections';

  if (!sections.length) {
    const empty = document.createElement('div');
    empty.className = 'applysignal-tooltip__empty';
    empty.textContent = 'No strong visible signals found';
    container.appendChild(empty);
    return container;
  }

  sections.forEach((section) => {
    const sectionEl = document.createElement('div');
    sectionEl.className = `applysignal-tooltip__section applysignal-tooltip__section--${section.tone}`;

    const title = document.createElement('div');
    title.className = 'applysignal-tooltip__section-title';
    title.textContent = section.title;

    const list = document.createElement('div');
    list.className = 'applysignal-tooltip__section-list';

    section.items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'applysignal-tooltip__section-item';
      row.textContent = `${item.label} (${formatSignedScore(item.points)})`;
      list.appendChild(row);
    });

    sectionEl.appendChild(title);
    sectionEl.appendChild(list);
    container.appendChild(sectionEl);
  });

  return container;
}

function createWarningBadgeIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('warning-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const triangle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  triangle.setAttribute('d', 'M12 3.5 22 20.5H2L12 3.5Z');
  triangle.setAttribute('fill', 'none');
  triangle.setAttribute('stroke', 'currentColor');
  triangle.setAttribute('stroke-width', '2');
  triangle.setAttribute('stroke-linejoin', 'round');

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', 'M12 8.75v5');
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', 'currentColor');
  line.setAttribute('stroke-width', '2');
  line.setAttribute('stroke-linecap', 'round');

  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot.setAttribute('cx', '12');
  dot.setAttribute('cy', '16.75');
  dot.setAttribute('r', '1.1');
  dot.setAttribute('fill', 'currentColor');

  svg.appendChild(triangle);
  svg.appendChild(line);
  svg.appendChild(dot);
  return svg;
}

function createLowBadgeIcon(size = 18) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('x-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const firstStroke = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  firstStroke.setAttribute('d', 'M7 7 17 17');
  firstStroke.setAttribute('fill', 'none');
  firstStroke.setAttribute('stroke', 'currentColor');
  firstStroke.setAttribute('stroke-width', '2.4');
  firstStroke.setAttribute('stroke-linecap', 'round');

  const secondStroke = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  secondStroke.setAttribute('d', 'M17 7 7 17');
  secondStroke.setAttribute('fill', 'none');
  secondStroke.setAttribute('stroke', 'currentColor');
  secondStroke.setAttribute('stroke-width', '2.4');
  secondStroke.setAttribute('stroke-linecap', 'round');

  svg.appendChild(firstStroke);
  svg.appendChild(secondStroke);
  return svg;
}

function createScoreBadge(analysis) {
  const wrapper = document.createElement('div');
  const tooltipId = `applysignal-tooltip-${++nextTooltipId}`;
  wrapper.className = 'applysignal-badge';
  wrapper.dataset.applysignalTooltipId = tooltipId;
  wrapper.style.position = 'absolute';
  wrapper.style.top = '10px';
  wrapper.style.right = BADGE_RIGHT_OFFSET;
  wrapper.style.zIndex = '20';
  wrapper.style.pointerEvents = 'none';

  const shadow = wrapper.attachShadow({ mode: 'closed' });
  const container = document.createElement('div');
  container.className = 'badge';
  container.dataset.applysignalLevel = analysis.level;
  container.setAttribute('tabindex', '-1');
  container.setAttribute('aria-label', `${analysis.label}, ApplySignal score ${formatSignedScore(analysis.score)}`);
  container.setAttribute('aria-describedby', tooltipId);
  container.style.pointerEvents = 'auto';

  const icon = document.createElement('span');
  icon.className = 'icon';
  if (analysis.level === 'maybe') {
    icon.appendChild(createWarningBadgeIcon());
  } else if (analysis.level === 'low') {
    icon.appendChild(createLowBadgeIcon(18));
  } else {
    icon.textContent = analysis.badgeText;
  }

  const tooltip = createAnalysisTooltip(analysis, tooltipId);
  container.appendChild(icon);
  shadow.appendChild(container);
  document.body.appendChild(tooltip);
  attachAnalysisTooltip(container, tooltip);

  const style = document.createElement('style');
  style.textContent = `
    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 34px;
      min-width: 34px;
      height: 34px;
      padding: 0;
      border-radius: 50%;
      font-size: 18px;
      font-weight: 700;
      line-height: 1;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
      transition: box-shadow 0.15s ease;
      background: ${analysis.level === 'strong' ? '#e6f7ea' : analysis.level === 'maybe' ? '#fff7e5' : '#fdecea'};
      color: ${analysis.level === 'strong' ? '#137333' : analysis.level === 'maybe' ? '#b35f00' : '#a50e0e'};
      border: 1px solid ${analysis.level === 'strong' ? '#8ccf9a' : analysis.level === 'maybe' ? '#f0c27b' : '#f0a19c'};
      cursor: default;
      position: relative;
      pointer-events: auto;
    }

    .badge:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24);
    }

    .icon {
      display: grid;
      place-items: center;
      font-size: 18px;
      font-weight: 700;
      width: 100%;
      height: 100%;
      line-height: 1;
      user-select: none;
    }

    .badge[data-applysignal-level="maybe"] .icon {
      font-size: 0;
      transform: none;
    }

    .badge[data-applysignal-level="low"] .icon {
      font-size: 0;
    }

    .warning-icon {
      display: block;
      width: 18px;
      height: 18px;
      overflow: visible;
      transform: translateY(-1px);
    }

    .x-icon {
      display: block;
      overflow: visible;
    }

  `;
  shadow.appendChild(style);

  return wrapper;
}

function getJobListElement() {
  const listItem = document.querySelector('li[data-occludable-job-id]');
  if (listItem) return listItem.closest('ul');

  const checkedCard = document.querySelector('[data-applysignal-checked="true"]');
  const firstCard = checkedCard || document.querySelector(JOB_CARD_SELECTOR);
  if (!firstCard) return null;

  return firstCard.closest('ul, ol, section, article') || firstCard.parentElement || null;
}

function shouldShowSummaryDashboard() {
  return isLinkedInJobsPage() && !/^\/jobs\/?$/.test(location.pathname);
}

function removeSummaryDashboard() {
  document.querySelectorAll(SUMMARY_SELECTOR).forEach((summary) => summary.remove());
}

function clearApplySignalPageState({ force = false } = {}) {
  const hasPendingWork =
    uiRefreshTimer !== null ||
    pendingFallbackScanTimer !== null ||
    pendingEmptyScanRetryTimer !== null ||
    potentialNavigationScanTimers.length > 0 ||
    jobsPageRecoveryScanTimers.length > 0;
  const hasInMemoryState =
    Boolean(activeSummaryFilter) ||
    Boolean(activeSelectedJobKey) ||
    analysisByJobIdentity.size > 0 ||
    analysisByJobTitle.size > 0 ||
    currentPageCardElements.size > 0;
  const alreadyCleanedThisUrl = lastApplySignalCleanupHref === location.href;
  const bodyHasSummaryFilter = document.body?.hasAttribute('data-applysignal-summary-filter') === true;

  if (
    !force &&
    alreadyCleanedThisUrl &&
    !hasPendingWork &&
    !hasInMemoryState &&
    !bodyHasSummaryFilter &&
    !document.querySelector(APPLYSIGNAL_PAGE_ARTIFACT_SELECTOR)
  ) {
    return;
  }

  lastApplySignalCleanupHref = location.href;
  cancelScheduledUiRefresh();
  clearRouteRefreshTimers();
  clearPotentialNavigationScanTimers();
  clearJobsPageRecoveryScanTimers();
  clearTimeout(pendingFallbackScanTimer);
  pendingFallbackScanTimer = null;
  clearTimeout(pendingEmptyScanRetryTimer);
  pendingEmptyScanRetryTimer = null;
  emptyScanRetryCount = 0;
  activeSummaryFilter = '';
  activeSelectedJobKey = '';
  analysisByJobIdentity = new Map();
  analysisByJobTitle = new Map();
  lastApplySignalScanStats = null;
  resetCurrentPageCardState();
  removeSummaryDashboard();
  applySummaryFilterToPage();
  document.querySelectorAll(BADGE_SELECTOR).forEach(removeScoreBadge);
  document.querySelectorAll(QUOTA_BADGE_SELECTOR).forEach((badge) => badge.remove());
  document.querySelectorAll(CHIP_SELECTOR).forEach((chip) => chip.remove());
  document.querySelectorAll(HISTORY_CHIPS_SELECTOR).forEach((chip) => chip.remove());
  document.querySelectorAll(FILTER_PAGINATION_NOTICE_SELECTOR).forEach((notice) => notice.remove());
  document.querySelectorAll(DETAIL_STATUS_SELECTOR).forEach((element) => {
    removeAnalysisTooltip(element);
    element.remove();
  });
  document.querySelectorAll(TOOLTIP_SELECTOR).forEach((tooltip) => tooltip.remove());
  document.querySelectorAll(APPLYSIGNAL_CARD_STATE_SELECTOR).forEach((card) => {
    card.removeAttribute('data-applysignal-checked');
    card.removeAttribute('data-applysignal-level');
    card.removeAttribute('data-applysignal-score');
    card.removeAttribute('data-applysignal-filter');
    card.removeAttribute('data-applysignal-filter-reasons');
    card.removeAttribute('data-applysignal-history-risk');
    card.removeAttribute('data-applysignal-job-key');
    card.removeAttribute('data-applysignal-quota-limited');
    card.removeAttribute('data-applysignal-quota-date');
    card.removeAttribute('data-applysignal-quota-job-key');
    card.removeAttribute('data-applysignal-summary-strong');
    card.removeAttribute('data-applysignal-summary-maybe');
    card.removeAttribute('data-applysignal-summary-low');
    card.removeAttribute('data-applysignal-summary-applied');
    card.removeAttribute('data-applysignal-summary-skipped');
  });
  document.querySelectorAll(VISUAL_HOST_SELECTOR).forEach(clearTreatmentAttributes);
  hideLoadingBanner({ delay: false });
}

function createSummaryDashboard() {
  const summary = document.createElement('section');
  summary.className = 'applysignal-summary';
  summary.setAttribute('aria-label', 'Current Page Job Summary');

  const title = document.createElement('h2');
  title.className = 'applysignal-summary__title';
  title.textContent = 'Current Page Summary';
  summary.appendChild(title);

  const items = document.createElement('div');
  items.className = 'applysignal-summary__items';

  [
    ['strong', 'Worth applying'],
    ['maybe', 'Review first'],
    ['low', 'Low priority'],
    ['applied', 'Applied today'],
    ['skipped', 'Skipped today']
  ].forEach(([key, label]) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `applysignal-summary__item applysignal-summary__item--${key}`;
    item.dataset.applysignalSummaryFilterKey = key;
    item.setAttribute('aria-pressed', 'false');
    item.setAttribute('aria-label', `${label} filter`);
    item.addEventListener('click', () => toggleSummaryFilter(key));

    const value = document.createElement('span');
    value.className = 'applysignal-summary__value';
    value.dataset.applysignalSummaryValue = key;
    value.textContent = '0';

    const labelElement = document.createElement('span');
    labelElement.className = 'applysignal-summary__label';
    labelElement.textContent = label;

    item.appendChild(value);
    item.appendChild(labelElement);
    items.appendChild(item);
  });

  summary.appendChild(items);
  return summary;
}

function createQuotaNotice(quota) {
  const notice = document.createElement('div');
  notice.className = 'applysignal-quota-notice';

  const text = document.createElement('div');
  text.className = 'applysignal-quota-notice__text';
  text.textContent = `${quota.used}/${quota.limit} free scores used today. Pro unlocks unlimited scoring.`;

  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'applysignal-quota-notice__button';
  link.textContent = 'Upgrade';
  link.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    openUpgradePageFromContent();
  });

  notice.appendChild(text);
  notice.appendChild(link);
  return notice;
}

function openUpgradePageFromContent() {
  if (!isExtensionContextAvailable()) return;

  try {
    chrome.runtime.sendMessage({ type: 'applysignal:billing:open-payment' }, (response) => {
      const error = getChromeLastError();
      if (error) {
        logChromeStorageError('ApplySignal failed to open ExtensionPay payment page', error);
        return;
      }

      if (response?.billing) {
        currentBilling = normalizeBillingState(response.billing);
        scanJobCards({ forceRefresh: true });
      }
    });
  } catch (error) {
    logChromeStorageError('ApplySignal failed to request ExtensionPay payment page', error);
  }
}

function updateQuotaNotice(summary) {
  if (!summary) return;

  summary.querySelectorAll('.applysignal-quota-notice').forEach((notice) => notice.remove());

  const quota = getDailyScoreQuotaState();
  if (!quota.isLimited) return;

  summary.appendChild(createQuotaNotice(quota));
}

function ensureSummaryDashboard() {
  if (!shouldShowSummaryDashboard()) {
    activeSummaryFilter = '';
    applySummaryFilterToPage();
    updateFilterPaginationNotice();
    removeSummaryDashboard();
    return null;
  }

  const list = getJobListElement();
  if (!list?.parentElement) return null;

  const summaries = Array.from(document.querySelectorAll(SUMMARY_SELECTOR));
  const summary = summaries[0] || createSummaryDashboard();
  summaries.slice(1).forEach((extraSummary) => extraSummary.remove());

  if (summary.parentElement !== list.parentElement || summary.nextElementSibling !== list) {
    list.parentElement.insertBefore(summary, list);
  }

  return summary;
}

function updateSummary() {
  const summary = ensureSummaryDashboard();
  if (!summary) {
    applySummaryFilterToPage();
    updateFilterPaginationNotice();
    return;
  }

  const counts = getCurrentSummaryCounts();

  Object.entries(counts).forEach(([key, value]) => {
    const valueElement = summary.querySelector(`[data-applysignal-summary-value="${key}"]`);
    const nextText = String(value);
    if (valueElement && valueElement.textContent !== nextText) {
      valueElement.textContent = nextText;
    }
  });

  summary.querySelectorAll('[data-applysignal-summary-filter-key]').forEach((button) => {
    const filterKey = button.dataset.applysignalSummaryFilterKey;
    const isActive = activeSummaryFilter === filterKey;
    button.dataset.applysignalActive = isActive ? 'true' : 'false';
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    button.disabled = false;
  });

  updateQuotaNotice(summary);
  applySummaryFilterToPage();
  updateFilterPaginationNotice();
}

function handleJobActionClick(event) {
  if (!isLinkedInJobsPage()) return;
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest(DISMISS_JOB_BUTTON_SELECTOR);
  if (!button) return;

  const ariaLabel = button.getAttribute('aria-label') || '';
  if (!/^dismiss\b/i.test(ariaLabel)) return;

  const card = getStableJobCard(button);
  if (!card || card === document.body || card === document.documentElement) return;

  const jobLink = card.querySelector(JOB_LINK_SELECTOR);
  const jobKey = getJobIdentity(card, jobLink);
  recordDailyAction('skipped', jobKey);
  const dailyFlags = getDailyActionFlags(jobKey);
  applySummaryFlags(card, {
    strong: card.getAttribute('data-applysignal-level') === 'strong',
    maybe: card.getAttribute('data-applysignal-level') === 'maybe',
    low: card.getAttribute('data-applysignal-level') === 'low',
    applied: dailyFlags.applied,
    skipped: dailyFlags.skipped
  });
  updateSummary();
}

function observeJobActions() {
  document.addEventListener('click', handleJobActionClick, true);
}

function isProcessableJobCard(card) {
  if (!card || card === document.body || card === document.documentElement) return false;
  if (isJobDetailPaneElement(card)) return false;
  if (!hasMeaningfulVisibleText(card)) return false;

  const jobLink = matchesSelector(card, JOB_LINK_SELECTOR) ? card : card.querySelector(JOB_LINK_SELECTOR);
  const overlayHost = getCardOverlayHost(card, jobLink);
  return Boolean(
    overlayHost &&
    overlayHost !== document.body &&
    overlayHost !== document.documentElement &&
    !isDisplayContentsElement(overlayHost)
  );
}

function scanJobCards({ forceRefresh = false } = {}) {
  if (!document.body) return;
  if (!isLinkedInJobsPage()) {
    clearApplySignalPageState();
    return;
  }

  ensurePageStyles();
  cancelScheduledUiRefresh();

  const candidates = getPotentialJobCards(document.body);
  const processableCandidates = candidates.filter(isProcessableJobCard);
  lastApplySignalScanStats = {
    timestamp: new Date().toISOString(),
    url: location.href,
    forceRefresh,
    candidateCount: candidates.length,
    processableCount: processableCandidates.length,
    checkedCardCount: document.querySelectorAll('[data-applysignal-checked]').length,
    badgeCount: document.querySelectorAll(BADGE_SELECTOR).length,
    emptyScanRetryCount
  };

  if (!processableCandidates.length) {
    if (!hasApplySignalCoverage() && hasLightweightJobCandidates()) {
      scheduleJobsPageRecoveryScans();
    }
    scheduleEmptyScanRetry();
    refreshVisibleUi({ hideBannerDelay: false });
    return;
  }

  clearTimeout(pendingFallbackScanTimer);
  pendingFallbackScanTimer = null;
  clearTimeout(pendingEmptyScanRetryTimer);
  pendingEmptyScanRetryTimer = null;
  emptyScanRetryCount = 0;

  if (forceRefresh) {
    analysisByJobIdentity = new Map();
    analysisByJobTitle = new Map();
    resetCurrentPageCardState();
    document.querySelectorAll(BADGE_SELECTOR).forEach(removeScoreBadge);
    document.querySelectorAll(QUOTA_BADGE_SELECTOR).forEach((badge) => badge.remove());
    document.querySelectorAll(CHIP_SELECTOR).forEach((chip) => chip.remove());
    document.querySelectorAll(HISTORY_CHIPS_SELECTOR).forEach((chip) => chip.remove());
    document.querySelectorAll(TOOLTIP_SELECTOR).forEach((tooltip) => tooltip.remove());
    document.querySelectorAll(APPLYSIGNAL_CARD_STATE_SELECTOR).forEach((card) => {
      card.removeAttribute('data-applysignal-checked');
      card.removeAttribute('data-applysignal-level');
      card.removeAttribute('data-applysignal-score');
      card.removeAttribute('data-applysignal-filter');
      card.removeAttribute('data-applysignal-filter-reasons');
      card.removeAttribute('data-applysignal-history-risk');
      card.removeAttribute('data-applysignal-job-key');
      card.removeAttribute('data-applysignal-quota-limited');
      card.removeAttribute('data-applysignal-quota-date');
      card.removeAttribute('data-applysignal-quota-job-key');
      card.removeAttribute('data-applysignal-summary-strong');
      card.removeAttribute('data-applysignal-summary-maybe');
      card.removeAttribute('data-applysignal-summary-low');
      card.removeAttribute('data-applysignal-summary-applied');
      card.removeAttribute('data-applysignal-summary-skipped');
    });
    document.querySelectorAll(VISUAL_HOST_SELECTOR).forEach(clearTreatmentAttributes);
  }

  clearDetailPaneCardTreatment();
  const shouldShowLoadingBanner =
    forceRefresh || processableCandidates.some((card) => !card.hasAttribute('data-applysignal-checked'));
  if (shouldShowLoadingBanner) {
    showLoadingBanner();
  }

  let processedAny = false;
  for (const card of processableCandidates) {
    processedAny = processJobCard(card, { forceRefresh }) || processedAny;
  }

  if (!processedAny) {
    if (!hasApplySignalCoverage() && hasLightweightJobCandidates()) {
      scheduleJobsPageRecoveryScans();
    }
    scheduleEmptyScanRetry();
    refreshVisibleUi({ hideBannerDelay: false });
    return;
  }

  clearJobsPageRecoveryScanTimers();
  refreshVisibleUi();
}

function debouncedScan() {
  scheduleFallbackRescan(5000);
}

function collectJobCardsFromMutations(mutations) {
  const cards = new Set();

  for (const mutation of mutations) {
    if (mutation.type !== 'childList') continue;

    for (const node of mutation.addedNodes) {
      if (!node || node.nodeType !== Node.ELEMENT_NODE) continue;

      const candidates = getPotentialJobCards(node);
      for (const card of candidates) {
        if (card && (!card.hasAttribute('data-applysignal-checked') || !hasAnyCardOverlay(card))) {
          cards.add(card);
        }
      }
    }
  }

  return cards;
}

function collectRemovedJobCardsFromMutations(mutations) {
  const cards = new Set();

  for (const mutation of mutations) {
    if (mutation.type !== 'childList') continue;

    for (const node of mutation.removedNodes) {
      if (!node || node.nodeType !== Node.ELEMENT_NODE) continue;

      const elements = node.matches?.('[data-applysignal-job-key]')
        ? [node]
        : [];
      if (node.querySelectorAll) {
        elements.push(...node.querySelectorAll('[data-applysignal-job-key]'));
      }

      for (const element of elements) {
        cards.add(element);
      }
    }
  }

  return cards;
}

function getChangedElementCount(mutations) {
  let total = 0;

  for (const mutation of mutations) {
    if (mutation.type !== 'childList') continue;

    for (const node of mutation.addedNodes) {
      if (node?.nodeType === Node.ELEMENT_NODE) total += 1;
    }

    for (const node of mutation.removedNodes) {
      if (node?.nodeType === Node.ELEMENT_NODE) total += 1;
    }
  }

  return total;
}

function handleUrlChange() {
  lastHref = location.href;
  seenHistoryKeysOnPage = new Set();
  emptyScanRetryCount = 0;
  activeSelectedJobKey = '';
  analysisByJobIdentity = new Map();
  analysisByJobTitle = new Map();
  clearPotentialNavigationScanTimers();

  if (isLinkedInJobsPage()) {
    clearApplySignalPageState({ force: true });
    ensureDomObserver();
    showLoadingBanner();
    scheduleJobsPageRecoveryScans({ forceRestart: true });
    scanJobCards({ forceRefresh: true });
    scheduleRouteRefreshScans();
  } else {
    clearApplySignalPageState();
  }
}

function runPotentialNavigationScan() {
  if (location.href !== lastHref) {
    handleUrlChange();
    return;
  }

  if (!isLinkedInJobsPage()) return;

  scanJobCards({ forceRefresh: !hasApplySignalCoverage() });
}

function schedulePotentialNavigationScans() {
  if (!document.body) return;
  clearPotentialNavigationScanTimers();

  POTENTIAL_NAVIGATION_SCAN_DELAYS.forEach((delayMs) => {
    const timer = setTimeout(() => {
      potentialNavigationScanTimers = potentialNavigationScanTimers.filter((activeTimer) => activeTimer !== timer);
      runPotentialNavigationScan();
    }, delayMs);

    potentialNavigationScanTimers.push(timer);
  });
}

function isPotentialJobsNavigationControl(control) {
  if (!control) return false;

  if (matchesSelector(control, JOBS_ROUTE_LINK_SELECTOR)) {
    return true;
  }

  const href = control.href || control.getAttribute?.('href') || '';
  if (href) {
    try {
      const url = new URL(href, location.href);
      if (
        url.origin === LINKEDIN_JOBS_ORIGIN &&
        (url.pathname.startsWith(`${LINKEDIN_JOBS_PATH}/collections/`) || url.pathname.startsWith(`${LINKEDIN_JOBS_PATH}/search/`))
      ) {
        return true;
      }
    } catch (error) {
      // Fall back to the visible/accessible label check below.
    }
  }

  const label = normalizeText(`${control.textContent || ''} ${control.getAttribute?.('aria-label') || ''}`);
  return isLinkedInJobsPage() && /\bshow all\b/i.test(label);
}

function handlePotentialJobsNavigationClick(event) {
  if (!(event.target instanceof Element)) return;

  const control = event.target.closest('a, button, [role="button"]');
  if (!isPotentialJobsNavigationControl(control)) return;

  showLoadingBanner();
  scheduleJobsPageRecoveryScans({ forceRestart: true });
  schedulePotentialNavigationScans();
}

function observePotentialJobsNavigation() {
  document.addEventListener('click', handlePotentialJobsNavigationClick, true);
  window.addEventListener('popstate', () => {
    scheduleJobsPageRecoveryScans({ forceRestart: true });
    schedulePotentialNavigationScans();
  });
  window.addEventListener('pageshow', () => {
    if (location.href !== lastHref) {
      handleUrlChange();
    } else if (isLinkedInJobsPage()) {
      scheduleJobsPageRecoveryScans({ forceRestart: true });
      schedulePotentialNavigationScans();
    }
  });
}

function handleApplySignalDebugRequest() {
  publishApplySignalDebugSnapshot({ source: 'debug-request' });
}

function observeDebugRequests() {
  document.addEventListener('applysignal-debug-request', handleApplySignalDebugRequest);
}

function watchUrlChanges() {
  setInterval(() => {
    if (document.body && document.body !== observedDomRoot) {
      ensureDomObserver();
      if (isLinkedInJobsPage()) {
        if (!hasApplySignalCoverage()) {
          scheduleJobsPageRecoveryScans();
        }
        scheduleFallbackRescan(250);
      }
    }

    if (location.href !== lastHref) {
      handleUrlChange();
    }
  }, 500);
}

function observeDomChanges() {
  ensureDomObserver();
}

function handleDomMutations(mutations) {
  if (!isLinkedInJobsPage()) {
    clearApplySignalPageState();
    return;
  }

  const hasAttributeMutation = mutations.some((mutation) => mutation.type === 'attributes');
  const shouldDeferMutationScan = getChangedElementCount(mutations) > 16;
  const newCards = shouldDeferMutationScan ? new Set() : collectJobCardsFromMutations(mutations);
  const removedCards = shouldDeferMutationScan ? new Set() : collectRemovedJobCardsFromMutations(mutations);
  let processedAny = false;
  let removedAny = false;

  newCards.forEach((card) => {
    processedAny = processJobCard(card) || processedAny;
  });

  removedCards.forEach((card) => {
    removeCurrentPageCardState(card);
    removedAny = true;
  });

  if (processedAny) {
    scheduleUiRefresh();
  }

  if (removedAny && !processedAny) {
    scheduleUiRefresh();
  }

  if (shouldDeferMutationScan) {
    scheduleFallbackRescan(isActivelyScrolling() ? 1600 : 600);
  } else if (hasAttributeMutation && !processedAny) {
    scheduleFallbackRescan(isActivelyScrolling() ? 2200 : 1500);
  } else {
    debouncedScan();
  }
}

function observeScrollActivity() {
  window.addEventListener('scroll', handleScrollActivity, { capture: true, passive: true });
}

function ensureDomObserver() {
  if (!document.body) return;

  if (!domObserver) {
    domObserver = new MutationObserver(handleDomMutations);
  }

  if (observedDomRoot === document.body) return;

  domObserver.disconnect();
  domObserver.observe(document.body, {
    attributes: true,
    attributeFilter: [
      'data-chameleon-result-urn',
      'data-entity-urn',
      'data-job-id',
      'data-occludable-job-id',
      'data-urn',
      'data-view-name',
      'href',
      'role'
    ],
    childList: true,
    subtree: true
  });
  observedDomRoot = document.body;
}

function observePreferenceChanges() {
  if (!isExtensionContextAvailable()) return;

  try {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') return;
      const preferenceKeys = [
        'easyApplyPositive',
        'lowPriorityDisplay',
        'hideApplied',
        'hideViewed',
        'hidePromoted',
        'staleJobAgeDays'
      ];
      const dailyActivityKeys = [DAILY_ACTIVITY_KEY, LEGACY_DAILY_STATS_KEY];
      const changedKeys = Object.keys(changes);
      const hasPreferenceChange = changedKeys.some((key) => preferenceKeys.includes(key));
      const hasDailyActivityChange = changedKeys.some((key) => dailyActivityKeys.includes(key));
      const hasBillingChange = changedKeys.includes(BILLING_STORAGE_KEY);
      if (!hasPreferenceChange && !hasDailyActivityChange && !hasBillingChange) return;

      Promise.all([
        hasPreferenceChange ? safeGetStorage() : Promise.resolve(null),
        hasDailyActivityChange ? safeGetDailyActivity() : Promise.resolve(null),
        hasBillingChange ? safeGetBilling() : Promise.resolve(null)
      ]).then(([prefs, storedDailyActivity, storedBilling]) => {
        if (prefs) {
          currentPreferences = prefs;
        }
        if (storedDailyActivity) {
          dailyActivity = storedDailyActivity;
        }
        if (storedBilling) {
          currentBilling = storedBilling;
        }
        scanJobCards({ forceRefresh: true });
      });
    });
  } catch (error) {
    logChromeStorageError('ApplySignal failed to observe preference changes', error);
  }
}

function init() {
  Promise.all([
    maybeResetDailyLimitOnce(),
    maybeResetJobHistoryOnce()
  ])
    .catch((error) => {
      logChromeStorageError('ApplySignal failed during one-time reset', error);
      return [false, false];
    })
    .then(() => Promise.all([safeGetStorage(), safeGetJobHistory(), safeGetDailyActivity(), safeGetBilling()]))
    .then(([prefs, storedJobHistory, storedDailyActivity, storedBilling]) => {
      currentPreferences = prefs;
      jobHistory = storedJobHistory;
      dailyActivity = storedDailyActivity;
      currentBilling = storedBilling;
      scanJobCards({ forceRefresh: true });
      observeDomChanges();
      observeScrollActivity();
      watchUrlChanges();
      observePreferenceChanges();
      observeJobActions();
      observeJobSelection();
      observePotentialJobsNavigation();
      observeDebugRequests();
    });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
