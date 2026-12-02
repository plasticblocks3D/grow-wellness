# GrowDailyO — Personal Growth Dashboard

This is a GitHub Pages frontend with a private, single-owner Cloudflare D1 backend. It includes daily routines, skincare and haircare checklists, a repeatable KJV Bible reading plan, Daily Inspiration, a sequential Piano Academy with a 100-hour practice goal, an equipment-based Fitness Academy, reminders, meal and water logging, recipes, weight history, and workout tracking.

## Important architecture details

- GitHub Pages serves the static website.
- Cloudflare Workers provides the private API.
- Cloudflare D1 stores the account and wellness records.
- Account creation is one-time only; there is no public sign-up after the first account is created.
- The password is never sent to the Worker as plain text. The browser derives a salted PBKDF2-SHA-256 verifier (600,000 iterations); login uses a one-use challenge and HMAC proof.
- The Worker stores a password verifier, not the original password. A random session token is stored in the browser and its hash is stored in D1.
- App data syncs to D1 after changes. JSON export/import remains available as an independent backup.

## Deployment overview

1. Configure and deploy the Worker in `cloudflare/` using the instructions in `cloudflare/README.md`.
2. Put the resulting Worker URL in `config.js` as `window.GROW_API_BASE`.
3. Upload the root website files to your GitHub repository and enable GitHub Pages.
4. Open the published site, create your one private account using the one-time `SETUP_KEY`, then delete that Cloudflare secret.

## Browser files to publish to GitHub Pages

Upload these files and folders to the repository root:

- `index.html`
- `config.js`
- `manifest.webmanifest`
- `sw.js`
- `inspiration-data.js` (Daily Inspiration collection; publish this file alongside `index.html`)
- `icon.svg`
- `icon-192.png`
- `icon-512.png`

The `cloudflare/` folder contains the separate API Worker and database migration. Keep it in the repository for version control, but deploy it from its own folder as described in `cloudflare/README.md`.

## Data and privacy

- Each account is private behind username/password login.
- The current backend is deliberately single-owner: one user account per D1 database.
- Sessions last 30 days and can be revoked by logging out.
- The session token is kept in this browser's local storage. Log out on shared devices.
- Do not commit `SETUP_KEY`, passwords, API tokens, or JSON backups to GitHub.
- D1 and Workers have free-plan limits and terms that can change. Free hosting cannot be guaranteed forever. Keep periodic JSON backups.
- If you forget the password, there is no email reset because no email address is collected. Preserve JSON backups before attempting any manual credential reset.

## Local development

Serve the static website over HTTPS or localhost. Browser cryptography and notifications require a secure context; `file://` is not suitable. Set a valid Worker URL in `config.js` after deploying the API.

## KJV reading plan

The Bible tracker follows all 1,189 chapters of the 66-book KJV in canonical order. It groups the chapters into 450 reading sessions (usually 2–3 chapters each), intended to allow about 15–30 minutes for reading and reflection. Sessions advance when marked complete, so missed days do not skip passages. After Revelation, the next session automatically returns to Genesis. Completion history and reflections are retained by date.

## GrowDailyO expansion

The current upgrade adds three modules without changing the Worker API or D1 schema:

- **Daily Inspiration:** a 100-entry starter library with Scripture, original reflections, discoveries, and daily challenges. A saved queue rotates without repeating an entry until the current library cycle is exhausted. Favorites, viewed history, and personal reflections are part of the synced account data. Add more entries to `inspiration-data.js` using the same object format to expand the collection.
- **Piano Academy:** a 16-lesson sequential beginner course, clickable note previews, a practice timer, manual practice logging, a daily practice check-off, session history, and a 100-hour goal. A lesson only advances after all of its tasks are checked.
- **Fitness Academy:** three nonconsecutive dumbbell/bodyweight workouts, optional weight and rep logs, saved exercise completion, and workout history. An unfinished workout remains available until completed or explicitly replaced.

The new personal progress fields are included in the existing JSON data document, so no D1 migration is required. Keep regular JSON backups.


## Bubble dashboard and offline piano

The home page opens with eight rounded navigation bubbles for Daily Inspiration,
Piano Academy, Fitness Academy, Daily Routines, Bible Reading, Food & Nutrition,
Recipes, and Growth & Progress. Piano and fitness cards display live progress.

Piano Academy includes a local MP3 sample for each of the 88 piano keys in
`sounds/piano/`. The sound bank is bundled with the site. Open Piano Academy and
choose **Download all 88 sounds for offline use** to cache the full bank on that
device. The service worker then serves these local note files from cache while
offline. The account login and Cloudflare sync still need an internet connection.

See `PIANO-AUDIO-AND-DOMAIN.md` and `sounds/piano/NOTICE.txt` for offline setup,
audio attribution, and licensing details.
