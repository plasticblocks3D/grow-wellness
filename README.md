# grow. — Personal Wellness Dashboard

This is a GitHub Pages frontend with a private, single-owner Cloudflare D1 backend. It includes daily routines, skincare and haircare checklists, shower/hygiene habits, a repeatable KJV Bible reading plan paced for 15–30 minutes per session, reminders, meal and water logging, recipes, weight history, and home workout tracking.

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
