# Random Picker

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-random-picker/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-random-picker/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-random-picker/)

[日本語版 README](README.ja.md)

A lightweight single-HTML app for random picks, randomized order, balanced team splitting, and wheel spins from a simple one-item-per-line list.

## 🚀 Live demo

### [Open Random Picker on GitHub Pages](https://ttomohisa.github.io/htmlapps-random-picker/)

No installation or account is required. Enter or paste candidates, choose a mode, and run it immediately in the browser.

Candidate lists, saved lists, settings, and randomization are handled in the browser. The app does not send entered candidates to a server.

![Random Picker screenshot](assets/screenshot-en.png)

## Features

- Pick one or multiple candidates at random
- Optionally remove picked candidates from later draws
- Restore all candidates and immediately start another round after everyone has been picked
- Randomize the complete order of all candidates
- Reveal a randomized order one person at a time in the large presentation view
- Split candidates into balanced teams by either:
  - number of teams
  - people per team
- Spin a classic wheel or an optional full-screen Dopa-Gaki style with countdown, chasing lights, confetti cannons, and opt-in sound
- Present pick, order, team, and wheel results in mode-specific large views
- Copy results in a format tailored to the current mode, with numbered or names-only output for Order
- Share results with the browser share sheet when available
- Keep a draw history
- Save, search, duplicate, and rename up to 30 named candidate lists in the browser
- Automatically restore the current list and settings on the next visit
- Detect multi-column spreadsheet / Excel paste and choose which column to use
- Keep duplicate labels as separate candidates unless you explicitly remove duplicates
- Trim whitespace, remove blank lines, and remove duplicates with Undo
- Japanese and English UI in the same HTML
- Embedded SVG favicon
- No third-party runtime dependencies
- No runtime network access after the HTML has loaded

Random selection uses the browser's `crypto.getRandomValues()` API and rejection sampling to avoid modulo bias.

## Quick start

### Use the web demo

Just [open the demo](https://ttomohisa.github.io/htmlapps-random-picker/). No installation or account is required.

### Use the standalone HTML

1. Download `dist/index.html` from this repository or from a GitHub Actions build artifact.
2. Open the file in a current Chromium-based browser, Firefox, or Safari.
3. Start entering candidates immediately. A local web server is not required.

### Build it yourself

1. Download or clone this repository on Windows.
2. Double-click `build-standalone.bat`.
3. The generated files are written to `dist/`.
4. `dist/index.html` opens automatically after a successful build.

Python, Node.js, npm, and a local web server are not required. The build scripts use Windows PowerShell.

## Usage

1. Enter or paste one candidate per line.
2. Choose `Pick`, `Order`, `Teams`, or `Wheel`.
3. Adjust only the settings for the selected mode.
4. Run the action.
5. Copy, share, enlarge, or repeat the result as needed.

### Pick

Use this for drawings, lotteries, turn selection, or choosing one or more items.

- Choose how many candidates to pick at once.
- Enable removal to prevent picked candidates from appearing again in the same round.
- When all candidates have been picked, use **Restore all and pick again** to start a new round immediately.

### Order

Randomize the entire candidate list.

- Show the full randomized order at once, or
- use the large view to reveal one person at a time without exposing later positions early.

The Order result header provides two clipboard actions: **Copy with numbers** and **Copy names only**.

### Teams

Create teams whose sizes differ by at most one person.

Choose either:

- the number of teams, or
- the number of people per team.

The app shows the expected team layout before splitting.

### Wheel

Use the wheel when the selection process itself should be visible.

- Tap the wheel or the action button to spin.
- Open the large view before spinning to show the wheel prominently during the animation.
- The result remains visible after the wheel stops.
- Select **Dopa-Gaki** for a full-screen mechanical cabinet with an inset LCD and physical-looking lamp columns, an oversized countdown, two-stage deceleration, real pointer ticks, a visible stop with a shockwave, a full-stage gold winner title and name banner, two expanding reveal shockwaves, metallic side plates, radial gold sparks, fireworks, foil, ribbons, and a synthesized soundtrack with countdown brass, drums, bass and a layered victory fanfare. Sound is off by default; check device volume before enabling it. Reduced-motion preferences skip the animation and sound.

The wheel supports up to 200 candidates. Each candidate has an equal chance, and the pointer can stop at different positions within its selected segment, away from segment boundaries. For larger lists, use Pick mode.

### Saved lists

Save frequently used candidate sets with a name, such as a class list, team roster, lunch options, or presentation members.

Saved lists remain on the current browser/device and can be loaded again later. Search by name, see the matched count and 30-list capacity, or rename a list without changing its candidates. Blank names and duplicate rename targets are rejected. Saving an unchanged name (including extra outer whitespace) preserves your previous Undo. Case-only renames still count as changes.

Choose **Duplicate** on a saved row to make a separate copy of its saved candidates, including blank lines and duplicate labels. The current candidate input, settings, results, and history stay unchanged. Copies receive a unique name such as `Class (copy)` or `Class (copy 2)` within the 40-character name field; use **Rename** to customize it. A successful copy clears the search so you can see it and focuses **Undo**.

Saving a matching name asks you to **Replace candidates** or cancel. Duplication, replacement, renaming, and deletion offer **Undo inside Saved lists** until your next saved-list change or reload. A 31st list is rejected instead of removing an existing one. If browser storage fails, an error is shown and the previous saved lists stay unchanged; failed Undo can be retried.

Ctrl/Cmd+Enter runs a draw from the main view (including the candidate textarea), but never behind a dialog, from another input field, while composing text, or on repeated keydown.

### Spreadsheet / Excel paste

When pasted data contains multiple tab-separated columns, Random Picker detects the table and lets you choose the column to use as candidates.

You can also paste the original data unchanged when that is what you want.

## Publish with GitHub Pages

The repository includes a workflow that builds and verifies the standalone HTML and then deploys `dist/` to GitHub Pages.

1. Push the repository to GitHub as `htmlapps-random-picker`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main`, or manually run **Deploy standalone app to GitHub Pages** from the Actions tab.
4. After a successful deployment, the demo is available at `https://ttomohisa.github.io/htmlapps-random-picker/`.

Each push to `main` rebuilds and verifies the standalone HTML before deployment. Pull requests to `main` also run standalone build validation for relevant source and build-system changes.

## Development and build layout

```text
.
├─ src/
│  └─ index.template.html          # Application source template
├─ dist/
│  ├─ index.html                   # Readable standalone build
│  └─ index.self-extract.html      # Gzip self-extracting build
├─ scripts/
│  ├─ check-repository.ps1         # Repository/build verification
│  ├─ verify-standalone.ps1        # Standalone HTML verification
│  ├─ build-self-extract.ps1       # Self-extract build
│  └─ verify-self-extract.ps1      # Self-extract verification
├─ app.config.json                 # App metadata and build settings
├─ dependencies.json               # Runtime dependency definition
├─ build-standalone.bat            # Windows build entry point
├─ build-standalone.ps1            # Standalone HTML builder
└─ .github/workflows/
   ├─ build-standalone.yml         # Pull request build validation
   └─ deploy-pages.yml             # GitHub Pages deployment
```

Do not edit generated files in `dist/` directly. Update `src/index.template.html` and rebuild instead.

### Verify the repository

Run:

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-repository.ps1
```

The verification process builds the app, checks the standalone artifacts, verifies the self-extracting build, and reports generated file sizes.

## Privacy and local storage

Candidate data is processed locally in the browser.

The app uses browser storage for convenience features such as:

- the current candidate list
- selected mode and settings
- exclusion state
- recent draw history
- named saved lists

No account is required. Clearing browser/site data can remove locally saved lists and settings.

The GitHub Pages version requires the initial HTML request. After the page has loaded, the app does not require a runtime CDN, external library, or API connection.

## Limitations

- Up to 10,000 candidates are supported.
- Wheel mode supports up to 200 candidates.
- Duplicate candidate text is intentionally treated as separate entries unless duplicates are removed explicitly.
- Named lists are stored only in the current browser/device and are not synchronized between devices.
- Clearing browser storage can remove saved lists, settings, history, and the restored current list.
- Result sharing depends on Web Share API support; copying remains available when native sharing is unsupported. Previously generated candidate links can still be opened, but the app no longer creates them.
- v1.1.0 does not include weighted picks, cloud accounts, CSV file import, or Google Sheets integration.

## Dependencies

Random Picker v1.2.0 has no third-party runtime dependencies. The application logic, wheel rendering, UI, storage, and randomization are implemented with browser-native APIs.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dependency and notice information.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

### Regression tests

With Node.js 24 or later, run `node --test tests/*.test.cjs`. Tests use the actual inline application script with a minimal DOM/storage harness and no packages. Browser layout and native-dialog behavior still need browser QA.

## Releases

When a pull request is merged into `main`, GitHub Actions runs the regression suite and rebuilds both single-HTML variants. On success it creates the tag matching `app.config.json` (for example `v1.1.0`), publishes a GitHub Release, and attaches the readable and self-extracting HTML files. Existing tags are never moved to another commit. Increment the SemVer version for each subsequent release. The owner performs the merge.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.2.1

Announce selection mode and result actions and wrap the history controls when text is enlarged.

## v1.2.2

Wrap the candidate totals onto a new line when space is tight. Both counts fit on a narrow screen with enlarged text in Japanese and English.

With Playwright installed, run `node scripts/verify-ux.cjs firefox` after building to test enlarged text and controls in both languages.

## v1.2.3

Show the sample confirmation and Undo in the header. The pick button stays available on narrow screens and after rotation.

## v1.2.4

Pending edits to the candidate list are saved when the tab is hidden or the page closes. If the browser cannot save your current list and settings, you can retry without retyping.

## v1.2.5

Adding a candidate list keeps snapshots saved in other tabs. A conflicting name or an undo based on an older list shows the latest list without overwriting it.
