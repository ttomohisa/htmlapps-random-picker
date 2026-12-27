# Random Picker — APP_SPEC.md

## 1. Product identity

- **Name:** Random Picker / ランダムピッカー
- **Purpose:** Pick one or more items, randomize an entire order, split people into balanced teams, or choose one item with a classic wheel or optional full-screen Dopa-Gaki presentation.
- **Primary users:** People who need a quick draw for classes, meetings, events, games, meals, chores, or small giveaways.
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`

## 2. Problem and outcome

Many random picker sites prioritize a large roulette UI or require users to send their list to a server. Random Picker prioritizes the fastest common flow: paste one item per line and immediately draw.

The application is fully local. Names and candidate lists can contain class, staff, family, or event information without being uploaded by this app.

## 3. Core user flow

1. Open the HTML locally or on GitHub Pages.
2. Enter or paste one candidate per line.
3. Choose Pick, Order, Teams, or Wheel.
4. Adjust the settings shown for the selected mode when relevant.
5. Run the action.
6. Copy or share results, present them, repeat, or inspect draw history. Candidate-list sharing controls are not shown.
7. Reload later and recover the last candidate list and settings from local storage, or load a named saved list.

## 4. Functional requirements

### Candidate input

- Accept plain text with one item per line.
- Detect tab-separated spreadsheet paste, let the user choose a column, and preserve a paste-as-is path.
- Ignore blank lines when drawing.
- Trim leading/trailing whitespace when interpreting a candidate.
- Preserve duplicate labels as separate candidates by default.
- Show candidate count, remaining count, blank-line status, and duplicate status.
- Support up to 10,000 non-empty candidates and 500,000 source characters.
- Provide reversible cleanup actions for whitespace, blank lines, duplicates, sample loading, and clearing.
- Editing the candidate source resets excluded candidates, result state, and draw history.
- Cleanup and Clear all Undo restore candidates, exclusions, history and the prior result as one session.
- Do not expose a candidate-list sharing control. Existing candidate-list links remain readable for backward compatibility.
- After importing a valid link, clear its fragment so reloading restores later user edits instead of overwriting them.

### Pick mode

- Pick 1–1,000 unique rows in a single draw, limited by the remaining pool.
- Use `crypto.getRandomValues()` with rejection sampling to avoid modulo bias.
- When “remove selected items” is on, selected rows are excluded from later draws.
- Allow all excluded rows to be restored, with Undo.
- Disable Run when the requested count exceeds the remaining pool and explain how to resolve it.
- When every candidate has been selected, offer a prominent “restore all and pick again” action.
- Keep duplicate labels distinct when they came from separate rows.

### Order mode

- Securely shuffle all currently available candidates.
- Show the complete numbered order in a scrollable result.
- In the Order result header, provide separate copy actions for numbered output and names-only output.
- In large presentation mode, optionally reveal the randomized order one item at a time without exposing later positions.

### Teams mode

- Support splitting by either a 2–50 team count or a requested people-per-team size, limited by available candidate count.
- Securely shuffle candidates first.
- Calculate a balanced number of teams and distribute round-robin so team sizes differ by at most one.
- Preview the expected team count and size range before running.
- Disable invalid splits (more teams than candidates in count-based mode, or over 50 teams) with team-specific feedback. Preserve one-person size-based splits.

### Wheel mode

- Support up to 200 total candidates.
- Select the winning candidate before animation using the same secure random routine as Pick mode.
- Animate a Canvas wheel to the selected segment.
- Respect `prefers-reduced-motion` and complete nearly immediately when reduced motion is requested.
- Wheel mode never changes the Pick-mode excluded-candidate pool.
- Classic retains the compact wheel. Dopa-Gaki (label `ドパガキ` in JA and `Dopa-Gaki` in EN) opens a full-screen countdown, illuminated stage, dramatic stop, gold winner reveal, a full-screen machine cabinet with a separate inset LCD, machined metal SVG bezel, fixed lamp columns and an oversized countdown, physical-looking lamps, a radial stage, gold side plates, a large gold winner title and a full-stage winner banner, peripheral fireworks, and layered confetti, foil streamers, cannons and rings. A single stop shockwave and radial debris precede two expanding reveal shockwaves, a mechanical crown and larger finite radial rays. Oversized stamped text and metal side plates fill the stage; the outcome and timing remain unchanged. The wheel moves forward continuously in a 5.15-second first stage and a 2.2-second deceleration over the final 135 degrees; optional pointer ticks follow actual candidate boundary crossings with a rate cap. The stopped wheel remains visible for 420ms with a stop label and shockwave; the winner then appears across the stage without a curtain or progress gauge. No false stop, reversal, or simulated near miss. All stage animation is decorative and independent of the result.
- Use optional browser-generated sound (off by default), including synthesized brass/countdown impacts, a fixed opening drum-and-bass synth score and a continuing brass-and-bass braking score with real pointer ticks, and an original 2.7-second layered victory fanfare with cymbal noise, bass and melody. Audio uses a shared compressor/output gain, is independent of the draw, and stops on dialog close, sound disable, page hide or tab hide; supported-device vibration is canceled on dialog close. Never fetch an audio asset.
- Do not render or activate the wheel canvas when more than 200 candidates exist.
- Reduced-motion preferences skip countdown, long spin, flashing, and confetti. Sound is always opt-in; no external audio or runtime network assets.

### Result actions

- Copy current result with mode-specific labels and formatting via Clipboard API and a compatibility fallback.
- Use native Share when available; otherwise copy the result.
- Provide a full-screen presentation dialog.
- Provide an Again action.
- Record Pick and Wheel results in a maximum 50-entry session history.
- Provide reversible history clearing with a destructive confirmation dialog.

### Persistence

- Store the current source list, mode-specific settings (including wheel style and optional sound), remove-selected setting, exclusion state, and recent history in local storage when available.
- Store up to 30 named candidate-list snapshots separately in local storage when available. Show the total against this capacity and never evict an existing list to save a 31st.
- Search saved-list names case-insensitively with a matched count and a distinct no-matches state.
- Rename saved lists without changing their ID, candidates, or creation time. Reject blank or duplicate names (ignoring case). Submitting the same normalized display name closes the editor without a storage write, timestamp change, or replacing the previous Undo; case-only edits are real changes.
- Duplicate any saved row from its exact stored source, preserving blank lines and duplicate labels. Create a new ID and timestamps without altering the original snapshot or active candidates, settings, result, history, and exclusions.
- Name copies with localized collision-safe suffixes: ` (copy)` / ` (copy 2)` in English and `（コピー）` / `（コピー 2）` in Japanese. Reserve the complete suffix within the existing 40 UTF-16-unit input limit without splitting surrogate pairs, and test uniqueness case-insensitively after truncation. Copies of copies use the selected row's name as their base.
- Successful duplication clears the saved-list search to reveal the copy, reports its new name, and focuses the in-dialog Undo. At capacity or on write failure, preserve saved data, the prior Undo, search, and any open editor. Never evict an existing list.
- Saving under an existing name asks for explicit candidate replacement. Cancel leaves the original unchanged; replacement preserves ID and creation time.
- Keep the latest duplication, replacement, rename, or deletion reversible through an Undo button inside the saved-list dialog, available until another saved-list mutation or reload. Search and closing/reopening the dialog do not discard it.
- A named-list save, duplication, replacement, rename, deletion, or Undo commits in memory only if the local-storage write succeeds. Display storage errors inside the dialog and allow a failed Undo to retry.
- Store language separately.
- The application must still work if local storage is unavailable.

### Language and appearance

- Japanese and English in one HTML.
- The header language button shows `EN` in Japanese and `JA` in English, with localized target-language accessible names and tooltips. Help and its Close button expose localized accessible names and tooltips.
- Auto-select Japanese when browser language starts with `ja`, otherwise English, unless the user previously selected a language.
- Light-only UI.
- No dark-mode switch.

## 5. Data and privacy

- No runtime network requests.
- No analytics, telemetry, account, or server storage.
- Candidate data and results stay in browser memory/local storage.
- Sharing or copying occurs only after explicit user action. Candidate-list share links encode the candidates in the URL fragment; recipients can restore the list from that link.

## 6. Non-goals for v1.0.1

- Weighted probability.
- Cloud-saved lists or accounts; named lists are device-local only.
- Google Sheets / CSV file import. Spreadsheet clipboard paste is supported.
- Images inside wheel segments.
- Sound packs, custom themes, or remote assets.
- Verifiable public audit logs or externally witnessed randomness.

## 7. UX and accessibility

- Mobile-first from 320px upward.
- At smartphone widths, keep the primary Run button reachable near the mode-specific settings and result immediately below the input workflow.
- Smartphone layouts must fit from 320px upward without page-level horizontal scrolling.
- After a valid smartphone run, smoothly bring the result section into view unless reduced motion is requested.
- Desktop uses a two-column input/result layout; result stays visible while editing.
- All controls have labels or accessible names.
- Keyboard focus is visible.
- `Ctrl+Enter` / `Cmd+Enter` runs the current mode when valid, including from the main candidate textarea. Ignore repeated/composing keys, Alt-modified keys, open dialogs, and other editable controls.
- Enter in save/rename name fields submits only an unmodified, non-repeated, non-composing key event.
- Source edits refresh the Teams summary and invalidate session Undo so old excluded row IDs cannot affect a new source.
- Restoring the Pick pool and undoing that action refresh both the controls and result UI.
- Use Toast + Undo for reversible destructive changes.
- Help opens from the upper-right `?` button and is bilingual.
- While any native modal dialog is open, lock background page scrolling without changing its inner scrolling or native close behavior. Restore normal page scrolling when the modal closes.
- Motion respects `prefers-reduced-motion`.
- No generic emoji as core interface icons.

## 8. Performance expectations

- No third-party runtime dependencies.
- Typical lists should update immediately.
- 10,000-candidate Pick/Order/Teams operations should remain practical on current phones and desktops.
- Wheel drawing is capped at 200 candidates to keep animation readable and responsive.

## 9. Browser target

Current stable desktop and mobile Chromium, Firefox, and Safari. Direct `file://` opening is required.

## 10. Acceptance criteria

- `build-standalone.ps1` produces both release HTML variants.
- Generated files contain no unresolved build placeholders or external runtime resources.
- CSP includes `connect-src 'none'`.
- Empty input disables execution.
- Duplicate labels remain separate unless the user explicitly removes duplicates.
- Pick mode never selects the same candidate row twice in one multi-pick.
- Remove-selected mode reduces the remaining pool and restore returns it.
- Order contains every available row exactly once.
- Team sizes differ by at most one.
- Wheel winner matches the segment targeted by the animation. Choose the candidate uniformly first, then choose an independent stop angle randomly within the candidate's sector, leaving an 8% boundary margin on either side.
- Current list/settings and named list snapshots survive reload when local storage is available.
- Duplicating a saved row copies its exact source independently of the active draft and supports Undo, repeated/localized names, Unicode truncation, storage failure, capacity, search, and close/reopen.
- An unchanged or whitespace-normalized unchanged rename preserves the Undo of a prior deletion, replacement, or duplication; genuine case-only renames remain undoable.
- Spreadsheet column selection never overwrites existing input until the user chooses how to paste.
- Order presentation can advance and go back one item at a time.
- Team split-by-size never creates a team larger than the requested size when within the supported team-count limit.
- Japanese and English fit at 360px width.
- Page-level `scrollWidth` does not exceed the viewport at 320px, 360px, 375px, 390px, or 430px widths.
- Previously issued candidate-list share URLs still import duplicate and Unicode labels without a network request, and their fragments are removed after successful import.
- Help accurately describes privacy, storage, editing reset behavior, and wheel limits.
- At narrow and short viewports, outside-wheel scrolling must not move the page behind an open modal; inner dialog content remains scrollable, and closing restores normal page scrolling.

- Hide only the informational page footer at 820px and below, preserving the sticky Run action. Show the existing version/date metadata at the end of Help on desktop and phones; candidate-sharing creation is removed, and legacy import remains.

- Keep the Help header within the existing dialog bounds while its body shrinks and scrolls, including the relocated final build metadata on desktop and phones. Other dialogs and drawing behavior are unchanged.

## Local-processing badge (v1.0.4)

- Show a decorative localized shield badge beside the one-line introduction on desktop. Hide it at the 620px smartphone breakpoint.
- No candidate-sharing creation action remains. Legacy URL-fragment import is allowed and must not overwrite subsequent local edits after reload.

- Keep the language switch and Help fully visible at 320px, 360px and 390px. The app title may truncate. Read the current version in About this app at every width.

## v1.1.0 UI and regression requirements

- Replace the visible hero heading with a concise one-sentence description and keep an accessible page heading.
- Put candidate and remaining counts on the same row as the candidate heading.
- Remove candidate-share creation and the file-URL tooltip; preserve old link imports.
- On phones use the short Clear history action and a compact, single-line history explanation, with a localized accessible button name.
- Require zero horizontal page scrolling at 320, 360, 390, and 620px in the readable and self-extracting file releases.
- Both wheel styles use the same cryptographically secure and unbiased choice, and respect the 200-candidate limit.
- Keep both languages consistent, the standalone variants functional, and external runtime requests absent.

### Dopa-Gaki winner screen

- Keep the full-screen presentation dialog fixed to the visual viewport. Normal-length winner names must not allow any page, dialog, or presentation-content vertical scrolling. Exceptionally long labels may scroll only inside the winner card.
- Avoid oversized decorative pseudo-elements increasing scrollable dimensions. Respect top and bottom safe areas and keep the Close / Again controls reachable.
- No artificial near-miss manipulation: the outcome is determined by equal-probability random selection before any animation.
- Celebration effects are DOM/CSS-only, limited in count on phones, and skipped on reduced-motion devices. Closing the presentation mid-spin must cancel the pending draw, restore controls and avoid recording a result.

## Automated release acceptance

- Only a merged pull request targeting `main` triggers the publish workflow; closing without merging never publishes.
- Read a strict SemVer version from `app.config.json`. Publish tag `v<version>` and a GitHub Release at the exact merge commit, attaching both verified single-HTML files.
- Re-run Node tests and build/repository checks before releasing. Do not publish on build or test failure.
- Idempotence: rerunning a release for the same version and commit does not duplicate the release; an existing tag pointing elsewhere must never be moved or overwritten.
- Do not merge pull requests automatically. GitHub Pages deployment is separate from the Release workflow.
- Legacy compressed share-link imports must limit compressed and expanded bytes, so hostile URL fragments cannot exhaust browser memory.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.2.1 — Interaction requirements

Announce selection mode and result actions and wrap the history controls when text is enlarged.

## v1.2.2 — Interaction requirements

Wrap the candidate totals onto a new line when space is tight. Both counts fit on a narrow screen with enlarged text in Japanese and English.

## v1.2.3 — Interaction requirements

Show the sample confirmation and Undo in the header. The pick button stays available on narrow screens and after rotation.

## v1.2.4 — Interaction requirements

Pending edits to the candidate list are saved when the tab is hidden or the page closes. If the browser cannot save your current list and settings, you can retry without retyping.

## v1.2.5 — Interaction requirements

Adding a candidate list keeps snapshots saved in other tabs. A conflicting name or an undo based on an older list shows the latest list without overwriting it.
