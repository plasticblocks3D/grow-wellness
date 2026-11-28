# grow. — responsive mobile refinement

This package is based on the working grow. project and keeps the existing Cloudflare Worker, D1 database, authentication flow, data model, and app features.

## Mobile changes
- Fixes the app shell so its desktop grid layout does not remain forced on small screens after login.
- Uses a five-item mobile bottom bar: Home, Routines, Food, Bible, and More.
- Places Recipes, Growth & Progress, and Settings inside a compact More menu so all seven sections remain reachable on narrow phones.
- Makes the main content fill the phone width, with single-column cards on phones and two-column layouts on tablets where they fit.
- Improves touch targets, safe-area spacing, small-screen forms, reminders, reading schedule, and horizontally scrollable tables.
- Prevents the mobile menu from staying open after navigation, outside taps, or Escape.

## Files changed
- `index.html` — full replacement. Existing app content and JavaScript are retained, with responsive layout and mobile navigation refinements.
- `sw.js` — cache version advanced to `grow-wellness-v8`, and HTML is network-first so a pushed fix is not hidden by an old cached page.

## Apply in VS Code
1. Make a backup of your current project folder.
2. Extract this ZIP.
3. Copy the contents over your existing repository folder, allowing `index.html` and `sw.js` to be replaced.
4. Keep your existing `.git` folder; this ZIP intentionally does not include it.
5. Confirm `config.js` still contains your deployed Worker URL.
6. Commit and push the changes to GitHub.
7. Open the site and hard-refresh with `Ctrl + Shift + R`.

Do not change your Cloudflare Worker or D1 database for this UI update.

## Bible reading pace

The KJV plan is completion-paced rather than tied to calendar dates: about 2–3 chapters per 15–30 minute session, across 450 sessions covering the whole Bible. Uncompleted sessions remain current; after the final session in Revelation, it loops to Genesis.
