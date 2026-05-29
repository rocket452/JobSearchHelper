# Release Checklist

## Before Upload

- [ ] Replace placeholder support/contact details in `PRIVACY.md`.
- [ ] Host the privacy policy and add the URL to the Chrome Web Store developer account.
- [ ] Capture final Chrome Web Store screenshots.
- [ ] Confirm the store listing text in `docs/chrome-web-store-listing.md`.
- [ ] Confirm the reviewer notes in `docs/reviewer-notes.md`.
- [ ] Load the unpacked extension and smoke-test LinkedIn Jobs navigation, including `Show all`.
- [ ] Confirm no paid upgrade claims are present unless a payment flow exists.
- [ ] Run syntax checks:

```powershell
node --check content.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); console.log('manifest ok')"
git diff --check
```

## Package

The Chrome Web Store ZIP should contain `manifest.json` at the ZIP root.

Suggested PowerShell command from the repo root:

```powershell
Compress-Archive -Path manifest.json,content.js,popup.html,popup.js,README.md,PRIVACY.md,CHANGELOG.md,assets,docs -DestinationPath dist\applysignal-0.1.0.zip -Force
```

## Beta Release

If publishing a separate test build, label it clearly in the name and description before upload, for example:

- Name: `ApplySignal BETA`
- Description includes: `THIS EXTENSION IS FOR BETA TESTING`
