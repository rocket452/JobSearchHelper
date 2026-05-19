const DEFAULT_PREFERENCES = {
  minSalary: 0,
  easyApplyPositive: true
};

const minSalaryField = document.getElementById('minSalary');
const easyApplyField = document.getElementById('easyApplyPositive');
const statusText = document.getElementById('statusText');
const prefsForm = document.getElementById('prefsForm');

function loadPreferences() {
  chrome.storage.local.get(DEFAULT_PREFERENCES, (result) => {
    const prefs = { ...DEFAULT_PREFERENCES, ...result };
    minSalaryField.value = Number(prefs.minSalary) || 0;
    easyApplyField.checked = prefs.easyApplyPositive !== false;
  });
}

function savePreferences(event) {
  if (event) {
    event.preventDefault();
  }

  const prefs = {
    minSalary: Number(minSalaryField.value) || 0,
    easyApplyPositive: easyApplyField.checked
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
