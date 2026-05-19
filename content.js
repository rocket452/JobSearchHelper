const DEFAULT_PREFERENCES = {
  minSalary: 0,
  easyApplyPositive: true
};

let currentPreferences = { ...DEFAULT_PREFERENCES };
let scanTimer = null;
let lastHref = location.href;

const BADGE_SELECTOR = '.applysignal-badge';
const TOOLTIP_SELECTOR = '.applysignal-tooltip';
const BADGE_RIGHT_OFFSET = '54px';
const PAGE_STYLE_ID = 'applysignal-page-styles';
const JOB_CARD_SELECTOR = [
  'li[data-occludable-job-id]',
  '.jobs-search-results__list-item',
  '.job-card-container'
].join(',');

let nextTooltipId = 0;

function ensurePageStyles() {
  if (document.getElementById(PAGE_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = PAGE_STYLE_ID;
  style.textContent = `
    [data-applysignal-level] {
      transition: opacity 0.16s ease, filter 0.16s ease;
    }

    li[data-applysignal-level] > div > .job-card-container,
    .job-card-container[data-applysignal-level] {
      transition: background-color 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease, filter 0.16s ease;
    }

    li[data-applysignal-level="strong"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="strong"] {
      background: linear-gradient(90deg, rgba(22, 163, 74, 0.13), rgba(22, 163, 74, 0.035) 58%, transparent) !important;
      box-shadow: inset 5px 0 0 #16a34a !important;
    }

    li[data-applysignal-level="maybe"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="maybe"] {
      background: linear-gradient(90deg, rgba(217, 119, 6, 0.11), rgba(217, 119, 6, 0.025) 56%, transparent) !important;
      box-shadow: inset 4px 0 0 #d97706 !important;
    }

    li[data-applysignal-level="low"] > div > .job-card-container,
    .job-card-container[data-applysignal-level="low"] {
      opacity: 0.58;
      filter: grayscale(0.28);
      box-shadow: inset 4px 0 0 #b91c1c !important;
    }

    li[data-applysignal-level="low"]:hover > div > .job-card-container,
    .job-card-container[data-applysignal-level="low"]:hover {
      opacity: 1;
      filter: none;
    }

    @media (prefers-color-scheme: dark) {
      li[data-applysignal-level="strong"] > div > .job-card-container,
      .job-card-container[data-applysignal-level="strong"] {
        background: linear-gradient(90deg, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.045) 58%, transparent) !important;
      }

      li[data-applysignal-level="maybe"] > div > .job-card-container,
      .job-card-container[data-applysignal-level="maybe"] {
        background: linear-gradient(90deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.045) 56%, transparent) !important;
      }
    }

    .applysignal-tooltip {
      position: fixed;
      top: 0;
      left: 0;
      width: 220px;
      max-width: calc(100vw - 16px);
      max-height: 185px;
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

    .applysignal-tooltip__reasons div {
      margin-bottom: 4px;
    }
  `;

  (document.head || document.documentElement).appendChild(style);
}

function safeGetStorage() {
  return new Promise((resolve) => {
    chrome.storage.local.get(DEFAULT_PREFERENCES, (result) => {
      if (chrome.runtime.lastError) {
        console.error('ApplySignal storage error', chrome.runtime.lastError);
        resolve({ ...DEFAULT_PREFERENCES });
      } else {
        const stored = { ...DEFAULT_PREFERENCES, ...result };
        stored.minSalary = Number(stored.minSalary) || 0;
        stored.easyApplyPositive = stored.easyApplyPositive !== false;
        resolve(stored);
      }
    });
  });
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
  const ariaLabels = Array.from(card.querySelectorAll('[aria-label]'))
    .map((element) => element.getAttribute('aria-label'))
    .filter(Boolean)
    .join(' ');

  return `${card.innerText || ''} ${ariaLabels}`.trim();
}

function analyzeJobCard(card, preferences) {
  const text = getCardSearchText(card);
  const signals = [];

  const addSignal = (points, label) => {
    signals.push({ points, label });
  };

  if (/no longer accepting applications/i.test(text)) {
    addSignal(-10, 'No longer accepting applications');
  }

  if (/\balready applied\b|\bapplied\b/i.test(text)) {
    addSignal(-4, 'Already applied');
  }

  if (/actively reviewing applicants/i.test(text)) {
    addSignal(4, 'Actively reviewing applicants');
  }

  if (/\bbe an early applicant\b|\bearly applicant\b/i.test(text)) {
    addSignal(3, 'Early applicant signal');
  }

  const applicantInfo = parseApplicantCount(text);
  if (applicantInfo && Number.isFinite(applicantInfo.count)) {
    if (applicantInfo.isApproximateHigh || applicantInfo.count >= 100) {
      addSignal(-4, 'High applicant count');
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
      if (preferences.minSalary > 0 && salaryInfo.minAnnual < preferences.minSalary) {
        addSignal(-3, `Salary visible but below $${preferences.minSalary}`);
      } else {
        addSignal(preferences.minSalary > 0 ? 3 : 2, 'Salary is visible');
      }
    } else if (salaryInfo.type === 'hourly') {
      addSignal(1, 'Hourly pay is visible');
    }
  } else if (preferences.minSalary > 0) {
    addSignal(-2, 'Salary not visible');
  }

  const postingAge = parsePostingAge(text);
  if (postingAge) {
    if (postingAge.isRepost) {
      addSignal(-3, 'Reposted listing');
    }

    if (postingAge.days <= 1) {
      addSignal(postingAge.isRepost ? 1 : 3, postingAge.isRepost ? 'Reposted today' : 'Posted today');
    } else if (postingAge.days <= 3) {
      if (!postingAge.isRepost) {
        addSignal(2, 'Recently posted');
      }
    } else if (postingAge.days <= 7) {
      if (!postingAge.isRepost) {
        addSignal(1, 'Posted this week');
      }
    } else if (postingAge.days >= 30) {
      addSignal(-4, postingAge.isRepost ? 'Reposted for a month or more' : 'Old listing');
    } else if (postingAge.days >= 14) {
      addSignal(-2, postingAge.isRepost ? 'Reposted for weeks' : 'Stale listing');
    }
  }

  if (/promoted/i.test(text)) {
    addSignal(-2, 'Promoted listing');
  }

  if (/\bviewed\b/i.test(text)) {
    addSignal(-1, 'Already viewed');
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

  const score = signals.reduce((total, signal) => total + signal.points, 0);
  let level = 'maybe';
  let label = 'Review first';
  let badgeText = '\u26A0';

  if (score <= -2) {
    level = 'low';
    label = 'Low priority';
    badgeText = '\u2715';
  } else if (score >= 4) {
    level = 'strong';
    label = 'Worth applying';
    badgeText = '\u2713';
  }

  const sortedSignals = [...signals].sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  const reasons = sortedSignals.map((signal) => {
    const prefix = signal.points > 0 ? `+${signal.points}` : `${signal.points}`;
    return `${prefix} ${signal.label}`;
  });

  if (!reasons.length) {
    reasons.push('No strong visible signals found');
  }

  return {
    score,
    level,
    badgeText,
    label,
    reasons
  };
}

function getStableJobCard(anchor) {
  return (
    anchor.closest('li[data-occludable-job-id]') ||
    anchor.closest('.jobs-search-results__list-item') ||
    anchor.closest('.job-card-container') ||
    anchor.closest('li, article')
  );
}

function getJobIdentity(card, jobLink) {
  const jobId = card.getAttribute('data-occludable-job-id');
  if (jobId) return `id:${jobId}`;

  try {
    const url = new URL(jobLink.href, location.origin);
    const match = url.pathname.match(/\/jobs\/view\/(\d+)/);
    if (match) return `href:${match[1]}`;
  } catch (error) {
    // Fall through to the raw href below.
  }

  return `href:${jobLink.href}`;
}

function getPotentialJobCards(root = document.body) {
  const cardsByJob = new Map();
  const anchors = Array.from(root.querySelectorAll('a[href*="/jobs/view/"]'));

  for (const anchor of anchors) {
    const card = getStableJobCard(anchor);
    if (!card || card === document.body || card === document.documentElement) {
      continue;
    }

    const identity = getJobIdentity(card, anchor);
    if (!cardsByJob.has(identity)) {
      cardsByJob.set(identity, card);
    }
  }

  return Array.from(cardsByJob.values()).filter((card) => card.matches(JOB_CARD_SELECTOR) || card.querySelector('a[href*="/jobs/view/"]'));
}

function hasMeaningfulVisibleText(card) {
  const rawText = card.innerText || '';
  const text = normalizeText(rawText);
  return text.length > 40 && text.includes(' ');
}

function getVisualCardShell(card) {
  if (card.matches('.job-card-container')) return card;
  return card.querySelector(':scope > div > .job-card-container') || card.querySelector('.job-card-container');
}

function applyCardTreatment(card, analysis) {
  const score = String(analysis.score);
  card.setAttribute('data-applysignal-level', analysis.level);
  card.setAttribute('data-applysignal-score', score);

  const shell = getVisualCardShell(card);
  if (shell) {
    shell.setAttribute('data-applysignal-level', analysis.level);
    shell.setAttribute('data-applysignal-score', score);
  }
}

function clearCardTreatment(card) {
  card.removeAttribute('data-applysignal-level');
  card.removeAttribute('data-applysignal-score');

  const shell = getVisualCardShell(card);
  if (shell) {
    shell.removeAttribute('data-applysignal-level');
    shell.removeAttribute('data-applysignal-score');
  }
}

function removeScoreBadge(badge) {
  const tooltipId = badge.dataset.applysignalTooltipId;
  if (tooltipId) {
    document.getElementById(tooltipId)?.remove();
  }

  badge.remove();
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
  container.setAttribute('tabindex', '-1');
  container.setAttribute('aria-label', `${analysis.label}, ApplySignal score ${formatSignedScore(analysis.score)}`);
  container.setAttribute('aria-describedby', tooltipId);
  container.style.pointerEvents = 'auto';

  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.textContent = analysis.badgeText;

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
  const reasonList = document.createElement('div');
  reasonList.className = 'applysignal-tooltip__reasons';
  analysis.reasons.forEach((reason) => {
    const item = document.createElement('div');
    item.textContent = reason;
    reasonList.appendChild(item);
  });

  tooltip.appendChild(title);
  tooltip.appendChild(scoreLine);
  tooltip.appendChild(reasonList);
  container.appendChild(icon);
  shadow.appendChild(container);
  document.body.appendChild(tooltip);

  const positionTooltip = () => {
    const badgeRect = wrapper.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const viewportPadding = 8;
    const preferredLeft = badgeRect.right + 10;
    const maxLeft = window.innerWidth - tooltipRect.width - viewportPadding;
    const left = Math.max(viewportPadding, Math.min(preferredLeft, maxLeft));
    const top = Math.max(
      viewportPadding,
      Math.min(badgeRect.top, window.innerHeight - tooltipRect.height - viewportPadding)
    );

    tooltip.style.left = `${left}px`;
    tooltip.style.right = 'auto';
    tooltip.style.top = `${top}px`;
    tooltip.style.bottom = 'auto';
    tooltip.style.transform = 'none';
  };

  const openTooltip = () => {
    tooltip.setAttribute('data-open', 'true');
    positionTooltip();
    window.addEventListener('scroll', positionTooltip, true);
    window.addEventListener('resize', positionTooltip);
  };

  const closeTooltip = () => {
    tooltip.removeAttribute('data-open');
    window.removeEventListener('scroll', positionTooltip, true);
    window.removeEventListener('resize', positionTooltip);
  };

  container.addEventListener('mouseenter', openTooltip);
  container.addEventListener('mouseleave', closeTooltip);
  container.addEventListener('focus', openTooltip);
  container.addEventListener('blur', closeTooltip);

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
      transition: transform 0.15s ease, box-shadow 0.15s ease;
      background: ${analysis.level === 'strong' ? '#e6f7ea' : analysis.level === 'maybe' ? '#fff7e5' : '#fdecea'};
      color: ${analysis.level === 'strong' ? '#137333' : analysis.level === 'maybe' ? '#b35f00' : '#a50e0e'};
      border: 1px solid ${analysis.level === 'strong' ? '#8ccf9a' : analysis.level === 'maybe' ? '#f0c27b' : '#f0a19c'};
      cursor: default;
      position: relative;
      pointer-events: auto;
    }

    .badge:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24);
    }

    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 700;
      width: 100%;
      height: 100%;
      user-select: none;
    }

  `;
  shadow.appendChild(style);

  return wrapper;
}

function scanJobCards({ forceRefresh = false } = {}) {
  if (!document.body) return;
  ensurePageStyles();

  if (forceRefresh) {
    document.querySelectorAll(BADGE_SELECTOR).forEach(removeScoreBadge);
    document.querySelectorAll(TOOLTIP_SELECTOR).forEach((tooltip) => tooltip.remove());
    document.querySelectorAll('[data-applysignal-checked], [data-applysignal-level], [data-applysignal-score]').forEach((card) => {
      card.removeAttribute('data-applysignal-checked');
      card.removeAttribute('data-applysignal-level');
      card.removeAttribute('data-applysignal-score');
    });
  }

  const candidates = getPotentialJobCards(document.body);
  if (!candidates.length) return;

  for (const card of candidates) {
    if (!card || (card.hasAttribute('data-applysignal-checked') && !forceRefresh)) {
      continue;
    }

    const jobLink = card.querySelector('a[href*="/jobs/view/"]');
    if (!jobLink) continue;
    if (!hasMeaningfulVisibleText(card)) continue;
    if (card === document.body || card === document.documentElement) continue;

    try {
      card.querySelectorAll(`:scope > ${BADGE_SELECTOR}`).forEach(removeScoreBadge);

      const computed = analyzeJobCard(card, currentPreferences);
      const wrapper = createScoreBadge(computed);
      clearCardTreatment(card);
      applyCardTreatment(card, computed);
      const style = window.getComputedStyle(card);
      if (style.position === 'static' || !style.position) {
        card.style.position = 'relative';
      }
      card.appendChild(wrapper);
      card.setAttribute('data-applysignal-checked', 'true');
    } catch (error) {
      console.error('ApplySignal failed to process a job card', error);
    }
  }
}

function debouncedScan() {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(() => scanJobCards(), 250);
}

function watchUrlChanges() {
  setInterval(() => {
    if (location.href !== lastHref) {
      lastHref = location.href;
      scanJobCards({ forceRefresh: true });
    }
  }, 500);
}

function observeDomChanges() {
  const observer = new MutationObserver(debouncedScan);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function observePreferenceChanges() {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    const relevant = ['minSalary', 'easyApplyPositive'];
    const hasRelevant = Object.keys(changes).some((key) => relevant.includes(key));
    if (hasRelevant) {
      safeGetStorage().then((prefs) => {
        currentPreferences = prefs;
        scanJobCards({ forceRefresh: true });
      });
    }
  });
}

function init() {
  safeGetStorage().then((prefs) => {
    currentPreferences = prefs;
    scanJobCards({ forceRefresh: true });
    observeDomChanges();
    watchUrlChanges();
    observePreferenceChanges();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
