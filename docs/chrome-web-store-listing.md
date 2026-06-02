# Chrome Web Store Listing Draft

Use this as a starting point for the Chrome Web Store listing. Replace every `TODO` before public submission.

## Name

ApplySignal

## Short Description

Highlight useful LinkedIn Jobs signals with local scoring badges, filters, and job-history hints.

## Icon Description

The icon is a bright blue rounded square with a bold white checkmark, giving it a clean, trustworthy look that suggests fast job triage and reliable signal detection.

## Detailed Description

ApplySignal helps job seekers review LinkedIn Jobs listings faster by adding simple, local scoring signals to visible job cards.

While browsing LinkedIn Jobs, ApplySignal marks visible job cards as `Worth applying`, `Review first`, or `Low priority`. It also shows a short reason chip, a tooltip with the score breakdown, current-page summary filters, and local history hints for repeated or reappeared listings.

The Free plan scores up to 60 new jobs per day. ExtensionPay-backed Pro status removes the daily scoring cap.

ApplySignal is designed to stay lightweight and private:

- Scores only visible LinkedIn Jobs page content already rendered in your browser.
- Stores preferences, local job history, and daily activity state with `chrome.storage.local`.
- Does not send LinkedIn job data, browsing data, or preferences to ExtensionPay.
- Does not use LinkedIn APIs.
- Does not automate applications, messages, scraping, or other LinkedIn actions.

## Single Purpose

ApplySignal helps job seekers triage visible LinkedIn Jobs cards by adding local scoring badges, filters, and job-history hints.

## Permission Justifications

### `storage`

Used to save user preferences, local job history, and daily activity state locally in Chrome storage.

### `https://www.linkedin.com/*`

Used to detect and score visible LinkedIn Jobs cards. LinkedIn navigates between Jobs pages using a single-page app, so this host permission keeps the content script available across LinkedIn Jobs routes. ApplySignal is designed to run its job-card scoring behavior only on LinkedIn Jobs pages.

## Remote Code Declaration

No remote code is used. ApplySignal does not load or execute remotely hosted JavaScript.

## Data Disclosure Draft

ApplySignal processes visible LinkedIn Jobs page content locally in the browser, including job-card text and visible status labels. It stores preferences, local job history, ExtensionPay billing status, and daily activity state with Chrome local storage. It does not transfer, sell, or share LinkedIn job-card data.

If a user opens checkout, subscription management, or login from the extension popup, ApplySignal uses ExtensionPay to manage paid status. It does not send LinkedIn job-card content in that flow.

Suggested privacy category disclosure to review in the dashboard:

- Website content: visible LinkedIn Jobs card content is processed locally.
- User activity: LinkedIn Jobs dismiss/apply-visible states and extension preference choices may be stored locally.
- Authentication/payment status: ExtensionPay paid status may be stored locally to unlock Pro limits.

## Screenshots Needed

- TODO: LinkedIn Jobs page with badges visible.
- TODO: Badge tooltip showing score breakdown.
- TODO: Current Page Summary filters.
- TODO: Extension popup preferences.
- TODO: Extension popup plan status.

## Support URL

TODO

## Privacy Policy URL

TODO: Host `PRIVACY.md` on a public website, GitHub Pages, or your product site before public release.
