# Chrome Web Store Reviewer Notes

Use this text as a draft for reviewer instructions.

## Extension Purpose

ApplySignal adds local scoring and filtering helpers to visible LinkedIn Jobs cards. It helps users decide which jobs are worth reviewing first.

## Test Account

No extension account is required for the Free plan.

Reviewers may need to sign in to a LinkedIn account to access LinkedIn Jobs pages. ApplySignal does not request LinkedIn credentials and does not connect to LinkedIn APIs.

## Test Steps

1. Load the extension.
2. Open `https://www.linkedin.com/jobs/`.
3. Search for any job title or open a recommended jobs collection.
4. Scroll through visible job cards.
5. Confirm that ApplySignal adds badges, reason chips, and a current-page summary on LinkedIn Jobs listing pages.
6. Open the extension popup and confirm the Free plan usage display is visible.
7. Change a preference.
8. Confirm that the preference changes the visible scoring or filtering behavior.
9. Click Upgrade in the popup to confirm the ExtensionPay checkout page opens.

## Expected Behavior

- Job cards receive a `Worth applying`, `Review first`, or `Low priority` badge.
- Hovering or focusing a badge shows a tooltip with scoring reasons.
- Summary tiles filter only the cards currently rendered on the active LinkedIn Jobs page.
- The Free plan scores up to 60 new jobs per day; ExtensionPay Pro status removes that cap.
- The extension stores preferences and local history with `chrome.storage.local`.

## Data Handling

ApplySignal processes visible LinkedIn Jobs card content locally in the browser. It does not send LinkedIn job data, preferences, or history to ExtensionPay.

If a user clicks Upgrade, Manage, or Log in in the popup, ApplySignal uses the bundled ExtensionPay library to open ExtensionPay checkout, subscription management, or login. No LinkedIn job-card content is sent in that flow.

## Remote Code

No remote code is used. `ExtPay.js` is bundled locally with the extension.

## Known Limitations

- LinkedIn changes its DOM frequently, so scoring is best-effort and based only on visible page content.
- The extension does not automate job applications, messages, scraping, or LinkedIn account actions.
- The daily free-score limit resets locally each day.
