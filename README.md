# ApplySignal Chrome Extension

ApplySignal is a minimal LinkedIn Jobs triage assistant that highlights useful application signals directly on visible LinkedIn job cards.

## What it does

- Shows a badge on each LinkedIn job card while browsing LinkedIn Jobs.
- Shows a one-line reason chip for the strongest visible signal on each card.
- Groups tooltip reasons into `Good signals` and `Caution signals`.
- Shows a small loading banner while the extension scans visible job cards.
- Clickable summary tiles can filter the job list by `Worth applying`, `Review first`, `Low priority`, `Applied today`, or `Skipped today`.
- Shows visible history warning chips such as `Seen 3 times`, `First seen 2w ago`, and `Reappeared`.
- Shows a Current Page Summary above the job list with counts for currently visible/rendered job cards.
- Scores job cards using visible signals that add to or subtract from a final ApplySignal score.
- Scores up to 60 new jobs per day on the Free plan; previously scored jobs remain visible.
- Supports ExtensionPay-backed Pro status that removes the daily scoring cap.
- Uses three signal levels:
  - `Worth applying`
  - `Review first`
  - `Low priority`
- Does not automate applications, messages, scraping, or other LinkedIn actions.
- Stores preferences locally using `chrome.storage.local`.

## Files included

- `manifest.json` - Manifest V3 configuration
- `ExtPay.js` - Bundled ExtensionPay payment library
- `background.js` - Background service worker for ExtensionPay events and billing sync
- `billing.js` - Shared Free/Pro plan helpers
- `content.js` - Content script that scans LinkedIn job cards and injects badges
- `popup.html` - Preferences popup UI
- `popup.js` - Popup logic for saving preferences
- `assets/icons/` - Placeholder extension icons for Chrome Web Store packaging
- `PRIVACY.md` - Draft privacy policy for release review
- `docs/` - Store listing, reviewer notes, and release checklist drafts
- `README.md` - This documentation

## How to load the unpacked extension

1. Open Chrome, Edge, Brave, or another Chromium browser that supports unpacked extensions.
2. Navigate to `chrome://extensions/`.
3. Enable `Developer mode` in the top right.
4. Click `Load unpacked`.
5. Select the folder containing this extension.

## Desktop compatibility

- Works on desktop Chrome-compatible browsers on macOS and Windows/PC.
- Uses Manifest V3 and `chrome.storage.local`; there are no OS-specific native dependencies.
- Edge and Brave can load the same unpacked extension from their extensions pages.
- Safari on macOS requires Apple's Safari Web Extension conversion workflow and is not covered by this Chrome extension package.

## How to test on LinkedIn Jobs

1. Open LinkedIn and go to a jobs search or listings page.
2. Scroll through job cards.
3. Each job card should display a small badge near the top-right corner.
4. Hover over the badge, or tap it on touch screens, to see the final score and the signal list.
5. Open the extension popup to adjust scoring preferences and visibility filters.

## Mobile compatibility

- ApplySignal includes responsive styles for narrow LinkedIn layouts and the extension popup.
- The content script runs on `www.linkedin.com`.
- Official Chrome mobile browsers do not install Chrome extensions; mobile use requires an extension-capable Chromium browser or a desktop browser in a narrow/mobile viewport.

## Privacy and release notes

- See `PRIVACY.md` for the draft privacy policy.
- See `docs/chrome-web-store-listing.md` for Chrome Web Store copy and permission justifications.
- See `docs/reviewer-notes.md` for reviewer test instructions.
- See `docs/release-checklist.md` before packaging a release.

## Popup controls

- `Easy Apply is positive` boosts cards that show Easy Apply.
- `Low priority jobs` can stay visible, dim, or be hidden.
- `Hide already applied` removes jobs you have already applied to.
- `Hide already viewed` removes jobs LinkedIn marks as viewed.
- `Hide promoted jobs` removes promoted listings.
- `Hide stale jobs older than` hides jobs at or beyond the selected age cutoff.

## Low-priority display

- `Show all` is the default and keeps every scored job visible.
- `Dim low priority` fades low-priority jobs while keeping them in the list.
- `Hide low priority` hides low-priority jobs from the visible LinkedIn list until you switch the setting back.

## Preview daily score limit

- The Free plan scores up to 60 new jobs per day.
- After the daily limit is reached, new unscored jobs show a limit badge.
- Free scores reset the next day.
- Pro removes the daily scoring cap when ExtensionPay reports an active paid user.

## Monetization

- See `docs/monetization.md` before releasing a paid build.
- Register ApplySignal in ExtensionPay and confirm `EXTENSIONPAY_EXTENSION_ID` in `billing.js`.
- The popup shows plan status and current Free score usage.
- The LinkedIn summary shows an upgrade notice after the Free daily limit is reached.
- `ExtPay.js` is bundled locally and initialized by `background.js`.

## Local job history

- The tooltip shows when ApplySignal first saw a job, how many times it has been seen, LinkedIn's current posted/reposted text, and the current visible status.
- Repeatedly seen jobs become visible warnings on the card instead of only living in the tooltip.
- History can lower the score: `-1` for seen 3+ times, `-2` for first seen 14+ days ago, and `-3` for jobs that reappear after a meaningful gap.
- The top summary filters the cards currently rendered on the active LinkedIn results page, so it will not hide the page for matches that only exist on another results page.
- `Applied today` is counted when LinkedIn exposes an applied status, and `Skipped today` is counted when you click LinkedIn's dismiss button on a job card.
- History is stored locally in Chrome storage and keyed by the visible LinkedIn job id or job URL.
- The seen count increments once per page/session view so regular DOM rescans do not inflate it.

## Scoring symbols

- Check mark - worth applying.
- Warning - review before spending time.
- X - low priority.

## Example scoring signals

- Positive: actively reviewing applicants, recently posted, low applicant count, visible salary, Easy Apply, benefits, alumni or network signals, verified listing signals, visible hiring contacts.
- Negative: reposted listings, promoted listings, high applicant count, stale listings, repeated sightings, old first-seen dates, reappeared jobs, already viewed, already applied, no longer accepting applications.

## Known MVP limitations

- The extension only analyzes visible text already rendered in the browser.
- It does not access LinkedIn APIs, send network requests, or scrape profiles.
- Salary parsing is heuristic and may miss unusual formats.
- Reappeared detection is inferred from local sightings after a meaningful time gap, not from LinkedIn server-side lifecycle data.
- Tooltip reasons are derived from visible signals and are not a definitive recommendation.
- If LinkedIn has not rendered a card into the DOM yet, there is still nothing for the extension to mark.
- Newly inserted cards are processed immediately when LinkedIn adds them to the page, which helps the badges appear before the raw card becomes visible.

## Notes

- The score is heuristic and based only on visible LinkedIn job-card signals.
- This MVP intentionally keeps the experience lightweight, private, and local.
