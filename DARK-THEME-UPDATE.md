# grow. — Dark theme update

This is the complete project with a persistent Light/Dark appearance switch added to Settings.

## What changed
- `index.html`: Adds the theme switch in Settings, stores `settings.theme` with the user's app data, updates the browser/PWA theme color, and applies a complete dark palette to the app, login screen, forms, cards, navigation, tables, and mobile menus.
- `sw.js`: Bumps the service-worker cache version so installed browsers fetch the updated app.

## Install in your existing VS Code project
1. Back up your current project folder.
2. Extract this ZIP.
3. Copy the extracted project contents over your existing `grow-wellness` folder and allow `index.html` and `sw.js` to be replaced.
4. Keep your existing `.git` folder and Git history.
5. Check that `config.js` still contains your deployed Worker URL. The included copy is configured for `https://grow-wellness-api.grow-wellness.workers.dev`.
6. Commit and push to GitHub.
7. Reload the site. Open **Settings → Appearance** and switch **Dark theme** on or off.

The preference is saved in the app's existing data object, kept locally, and synced to the user's Cloudflare account when logged in. Existing accounts default to Light until the user changes the toggle. No D1 migration is required.
