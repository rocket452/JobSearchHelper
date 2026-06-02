# ApplySignal Privacy Policy

Last updated: May 29, 2026

ApplySignal is a Chrome extension that helps job seekers triage visible LinkedIn Jobs cards. It adds local scoring, badges, filters, and history indicators to job cards that are already rendered in the user's browser.

## Data The Extension Uses

ApplySignal processes visible LinkedIn Jobs page content in the browser, such as job titles, company names, locations, applicant-count text, posting-age text, Easy Apply labels, promoted labels, applied/viewed labels, and other visible job-card signals.

ApplySignal stores the following data locally in Chrome storage:

- Extension preferences, such as filtering and scoring settings.
- Local job history, keyed by visible LinkedIn job IDs or job URLs.
- Daily activity state used for visible summary counts, daily free-score limits, and applied/skipped status indicators.
- ExtensionPay billing status used to determine whether Free or Pro plan limits apply.

## Data Sharing

ApplySignal does not sell, rent, or share user data.

ApplySignal does not send LinkedIn job data, browsing history, preferences, local job history, or daily activity state to the developer, analytics services, advertising networks, ExtensionPay, or any external server.

If a user chooses to upgrade, manage, or log in to a paid plan, ApplySignal uses the bundled ExtensionPay library to communicate with ExtensionPay.com and manage paid status. ApplySignal does not include LinkedIn job-card content in that billing flow.

ApplySignal does not use LinkedIn APIs, does not automate LinkedIn actions, and does not submit applications or messages.

## Local Processing

All scoring, filtering, and history tracking happen locally in the browser. The extension uses `chrome.storage.local`, which stores extension data locally in the user's Chrome profile for that browser installation.

## Permissions

ApplySignal requests Chrome storage permission to save preferences, local job history, and daily activity state required for summaries and daily limits.

ApplySignal requests access to `https://www.linkedin.com/*` so the content script can remain active as LinkedIn navigates between LinkedIn Jobs pages inside its single-page app. The extension is designed to run its job-card scoring behavior only on LinkedIn Jobs pages.

## Limited Use

ApplySignal handles LinkedIn Jobs page content only to provide its user-facing job scoring, filtering, summary, and history features. ApplySignal does not sell user data, does not use it for advertising, and does not transfer it to third parties except as required by law.

## Contact

For privacy questions or support requests, visit:

https://github.com/rocket452/JobSearchHelper/issues
