# Changelog

All notable changes to ApplySignal will be documented in this file.

## Unreleased

- Adds ExtensionPay-backed Free/Pro billing helpers.
- Adds popup plan status, daily Free usage, and ExtensionPay upgrade/manage/login actions.
- Lets active ExtensionPay Pro status remove the daily scoring cap.
- Shows an upgrade notice when the Free daily scoring limit is reached.

## [0.1.0] - 2026-05-23

- First public preview release.
- Adds visible LinkedIn job-card scoring with `Worth applying`, `Review first`, and `Low priority` states.
- Shows one strongest reason chip per card and detailed tooltip score breakdowns with point values.
- Adds current-page summary filters for scored, applied, and skipped jobs.
- Stores preferences, local job history, and daily action state with `chrome.storage.local`.
- Renames internal daily state to daily activity to distinguish it from the current-page summary UI.
- Adds a 60-new-job daily score limit for the preview build.
- Supports responsive/narrow LinkedIn layouts on `www.linkedin.com`.
- Keeps all analysis local with no network requests or LinkedIn API access.
- Adds placeholder extension icons and Chrome Web Store release draft documents.
