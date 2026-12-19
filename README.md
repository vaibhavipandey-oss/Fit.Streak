# FitStreak — Fitness and Activity Tracker

A responsive, browser-based activity tracker built for the IAIB 2026 Health and Fitness problem statement. FitStreak helps students record everyday movement, see weekly patterns, and track a self-chosen active-minutes goal.

## Features

- **F1 — Add an entry:** Record date, activity, positive whole-number active minutes, and an energy-after rating (1–5). Validates required fields, calendar dates, future dates, and minute/rating ranges.
- **F2 — Saved history:** Stores records in browser `localStorage`; shows newest records first and keeps them after refresh/reopen on the same browser/device.
- **F3 — Edit and delete:** Edit or delete any saved record; dashboard, chart, progress and alerts recalculate immediately.
- **F4 — Filter/search:** Search activity types and filter the history by start and end date.
- **F5 — Goal and dashboard:** Editable weekly active-minutes target, weekly total, active-day count, activity-type chart and progress bar.
- **F6 — Smart alerts:** Detects whether any activity was logged in the last three calendar days and calculates the minutes remaining to the weekly goal.
- Responsive layout for laptop and small phone screens.
- Fictional sample-data button for demonstrations; clear-all control.

## Run locally

No build step or backend is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add an activity. Data is stored locally in that browser.

## Deploy a public live link

**GitHub Pages**
1. Create a public GitHub repository and upload `index.html`, `styles.css`, `app.js`, and this README.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Wait for the Pages URL to appear. Open it in an incognito/private window to verify that it loads without login.
5. Keep the repository and Pages site public/live through 27 December 2026.

## Data and date logic

- Data is saved only in the current browser's local storage. It is not synced across devices or browsers.
- “This week” is implemented as today plus the previous six calendar dates.
- The inactive-period alert checks today and the previous two calendar dates.
- The weekly goal defaults to 300 minutes and can be changed.
- Sample records are fictional and are only added when the user chooses **Load sample data**.

## Tools and technologies used

- OpenAI ChatGPT — planning and code generation.
- HTML5, CSS3, and vanilla JavaScript — application structure, responsive styling and interactions.
- Browser `localStorage` — local persistence.
- Google Fonts (DM Sans and Manrope) — typography.
- No backend, account system, API keys, or external JavaScript libraries.

## Screenshots

Add your own screenshots of the running app here before submission. Suggested screenshots:
- Full dashboard with sample data
- Add/edit activity form
- Activity history and date filters on a narrow mobile viewport

## Important

This is a general activity-recording tool, not medical advice or a training prescription. Use fictional data in demonstrations and avoid entering sensitive personal details.
