# grow. — responsive redesign

This package is based on your uploaded working project.

## What changed
- Reworked the visual design with a consistent sage/cream palette, refined typography, spacing, cards, forms, and controls.
- Improved desktop, laptop, tablet, and phone layouts with responsive breakpoints.
- Added Settings to the mobile bottom navigation so every page is reachable on phones.
- Improved touch targets, keyboard focus visibility, reduced-motion support, and small-screen form/table layouts.
- Bumped the service-worker cache version so browsers can receive the updated interface.

## What did not change
- `config.js` and your Cloudflare Worker URL
- Cloudflare Worker source, D1 schema, and Wrangler configuration
- Authentication, password derivation, session flow, data model, and app features
- Existing icons, manifest, recipes, routines, and user data logic

## Apply the update
1. Make a backup copy of your current `grow-wellness` folder.
2. Extract this ZIP.
3. Copy the contents of the extracted `grow-wellness-redesign` folder over your existing repository folder, allowing `index.html` and `sw.js` to be replaced.
4. Do not delete or replace your Cloudflare account, D1 database, or Worker.
5. In VS Code, review the two changed files: `index.html` and `sw.js`.
6. Commit and push to GitHub.
7. Open the site and do a hard refresh with `Ctrl + Shift + R`. If an older version persists, close the tab and reopen it after a minute.

## Files changed
- `index.html` — full file, existing app markup and JavaScript retained; visual CSS redesigned and mobile Settings navigation added.
- `sw.js` — cache name changed from `grow-wellness-v4` to `grow-wellness-v5`.

All other project files are included unchanged so this ZIP can be used as a complete replacement project. The `.git` directory is intentionally omitted; keep your existing Git repository and history.
