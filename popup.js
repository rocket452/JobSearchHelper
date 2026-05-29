const DEFAULT_PREFERENCES = {
  easyApplyPositive: true,
  lowPriorityDisplay: 'show',
  hideApplied: false,
  hideViewed: false,
  hidePromoted: false,
  staleJobAgeDays: 'off'
};

const easyApplyField = document.getElementById('easyApplyPositive');
const lowPriorityDisplayField = document.getElementById('lowPriorityDisplay');
const hideAppliedField = document.getElementById('hideApplied');
const hideViewedField = document.getElementById('hideViewed');
const hidePromotedField = document.getElementById('hidePromoted');
const staleJobAgeDaysField = document.getElementById('staleJobAgeDays');
const statusText = document.getElementById('statusText');
const prefsForm = document.getElementById('prefsForm');

function loadPreferences() {
  chrome.storage.local.get(DEFAULT_PREFERENCES, (result) => {
    const prefs = { ...DEFAULT_PREFERENCES, ...result };
    easyApplyField.checked = prefs.easyApplyPositive !== false;
    lowPriorityDisplayField.value = ['show', 'dim', 'hide'].includes(prefs.lowPriorityDisplay)
      ? prefs.lowPriorityDisplay
      : DEFAULT_PREFERENCES.lowPriorityDisplay;
    hideAppliedField.checked = prefs.hideApplied === true;
    hideViewedField.checked = prefs.hideViewed === true;
    hidePromotedField.checked = prefs.hidePromoted === true;
    staleJobAgeDaysField.value = ['off', '14', '30', '60'].includes(prefs.staleJobAgeDays)
      ? prefs.staleJobAgeDays
      : DEFAULT_PREFERENCES.staleJobAgeDays;
  });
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

document.addEventListener('DOMContentLoaded', loadPreferences);
