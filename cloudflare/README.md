# Cloudflare backend setup for grow.

This deploys the account API and D1 database. The website is still hosted by GitHub Pages.

## Prerequisites

- A Cloudflare account.
- Node.js installed on your computer.
- The `npx` command available.

## 1. Create the D1 database

Open a terminal in this `cloudflare` folder and run:

```bash
npx wrangler login
npx wrangler d1 create grow-wellness
```

Cloudflare will print a `database_id`. Open `wrangler.toml` and replace:

```toml
database_id = "REPLACE_WITH_YOUR_D1_DATABASE_ID"
```

with the actual ID. Do not put passwords or secret keys in `wrangler.toml`.

## 2. Apply the database schema

From this same `cloudflare` folder:

```bash
npx wrangler d1 migrations apply grow-wellness --remote
```

This creates the single-owner account table, login sessions, one-use login challenges, login-rate-limit records, and encrypted-in-transit data document storage.

## 3. Create a one-time setup key

Generate a random key locally. For example, using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output somewhere private. Then run:

```bash
npx wrangler secret put SETUP_KEY
```

Paste the random key when prompted. Do not put this key in GitHub or share it in chat.

## 4. Deploy the Worker

```bash
npx wrangler deploy
```

Wrangler will print a Worker URL, usually similar to:

```text
https://grow-wellness-api.YOUR-SUBDOMAIN.workers.dev
```

## 5. Connect GitHub Pages to the API

Open the website's root `config.js` and set the Worker URL, without a trailing slash:

```js
window.GROW_API_BASE = 'https://grow-wellness-api.YOUR-SUBDOMAIN.workers.dev';
```

Commit and push the changed `config.js` to GitHub. Enable GitHub Pages for the repository (Settings → Pages → Deploy from a branch → `main` → `/ (root)`).

The Worker currently allows cross-origin requests because the frontend uses explicit bearer tokens rather than cookies. For tighter origin restrictions, change `ALLOWED_ORIGINS` in `wrangler.toml` to the exact GitHub Pages origin, such as `https://YOUR-USERNAME.github.io`, then redeploy. Include the scheme and host only; no repository path.

## 6. Create your account once

1. Open your published GitHub Pages website over HTTPS.
2. The first-run screen will ask for your one-time setup key, username, and password.
3. Choose a unique password of at least 12 characters. It is processed in the browser with PBKDF2 and is not transmitted as plain text.
4. Submit the form to create the only account for this database. The app will then log you in.
5. Immediately delete the setup secret from Cloudflare:

```bash
npx wrangler secret delete SETUP_KEY
```

The existing account continues to work. Public account creation remains disabled.

## Security notes

- The database is intentionally single-user (`id = 1`); this is not a general multi-user SaaS authentication system.
- Password derivation uses PBKDF2-HMAC-SHA-256 with 600,000 iterations in the browser so the free Worker CPU limit is not consumed by password hashing. The Worker checks a nonce-based HMAC proof.
- Passwords are not recoverable. There is no email-based reset. Keep JSON backups from the app's Settings page.
- The app keeps a 30-day bearer session token in browser local storage. Log out on shared devices.
- Failed login attempts are rate-limited by source IP (10 failures per 15-minute window).
- Data synchronization is a debounced whole-document save. Avoid making conflicting edits to the same account in multiple tabs at the exact same time.
- Set Cloudflare spending alerts/limits and periodically export data. Provider plans and free quotas can change; no third-party service can promise free hosting forever.
