# GrowDailyO upgrade guide

## What's included

- A Daily Inspiration feature on the dashboard plus a browsable library page. The first release contains **100 starter entries** (25 Scripture, 25 original wisdom reflections, 25 sourced discovery facts, and 25 daily challenges). The rotation remembers the queue and does not repeat entries until the current collection is exhausted. Favorites, history, and reflections sync with the existing private account.
- Piano Academy with 16 sequential lessons, a clickable note explorer, a timer, manual practice-minute logging, a daily check-off, session history, and a 100-hour goal. Practice time and lesson completion are separate measures. Missing a day does not advance the lesson.
- Fitness Academy with Monday push/shoulders/core, Wednesday pull/biceps/core, and Friday legs/glutes/core sessions. It supports the pull-up bar, dumbbells, bodyweight, and optional treadmill warm-ups/walks. It records exercise completion, optional weight/reps, and workout history.
- The home screen now starts with eight bubble-style navigation cards.
- Updated mobile navigation and PWA caching.
- An offline piano pack with 88 local MP3 notes (A0–C8), plus a button to cache all notes on the current device.

## Install into the existing GitHub repository

1. **Back up first.** In GrowDailyO, open Settings → Export backup (JSON). Also make a copy of the current repository folder.
2. Download and extract this upgrade ZIP. Open the `grow-wellness` folder inside it.
3. Copy the contents of that folder into the root of your existing GitHub repository. Allow `index.html`, `sw.js`, and `README.md` to be replaced. Make sure `inspiration-data.js` and the entire `sounds/piano/` folder are uploaded beside `index.html`. Keep the root `CNAME` file containing `growdailyo.com`.
4. Keep your existing `.git` folder. Do not replace it with anything from the ZIP (the ZIP intentionally excludes `.git`).
5. Check `config.js` before uploading. Preserve the Worker URL that your current working website uses. This upgrade does not need a new Worker URL.
6. Commit and push the updated files to GitHub. GitHub Pages will publish the new version.
7. Open GrowDailyO and sign in. If an old page is still cached, hard-refresh with `Ctrl + Shift + R`, or close and reopen the installed PWA.

## Cloudflare / database changes

**No Worker deployment or D1 migration is required for this upgrade.** The existing API stores the app's account data as one JSON document. The new progress records are added to that document and are normalized when an older account signs in. Keep the current Worker, D1 database, and secrets as they are.

## How to use the new features

### Bubble dashboard

The home page opens with eight rounded bubble cards linking to the main areas of GrowDailyO. Piano and fitness cards show saved progress.

### Daily Inspiration

The dashboard selects one entry per local calendar day. It is drawn from a shuffled queue, and an entry is not shown again until the current library has been exhausted. Use the star to save a favorite and the reflection field to save a thought. Use the library page to search, filter by category, browse history, and find favorites. Discovery entries include a source link when available.

The initial library has 100 entries, not 1,500 yet. To expand it, add entries to `inspiration-data.js` using this structure:

```js
{
  id: 'unique-id',
  category: 'Scripture', // Scripture, Wisdom, Discovery, or Challenge
  title: 'A short title',
  body: 'The verse, thought, fact, or challenge.',
  reference: 'A Bible reference, source, or GrowDaily original',
  reflection: 'A short explanation or question.',
  tags: ['growth', 'learning'],
  sourceUrl: 'https://example.com' // optional
}
```

IDs must be unique. For Scripture, include the translation in the reference. For attributed quotations, verify the wording and attribution before adding them. For discoveries, include a reliable source URL.

### Piano Academy

- Check off today's practice after you practice. The check-off is separate from recorded minutes.
- Use Start / Pause / Save session, or enter minutes manually. Saved practice time adds to the 100-hour goal.
- Complete each lesson task before selecting Complete lesson and continue. The next lesson will not unlock just because a date changes.
- The note explorer uses your browser's audio capability. It is a learning aid, not a replacement for your physical piano/keyboard.

### Fitness Academy

- Start one of the three planned sessions.
- Enter weights and repetitions if you want a training log.
- Check off each exercise after completing its prescribed sets. The workout is only recorded as complete when all exercises are checked.
- If you start a different workout while one is unfinished, the site asks before replacing the unfinished checklist.

## Important notes

- Keep regular JSON backups from Settings. Cloud sync is convenient, not a substitute for a backup.
- The inspiration content is shipped in a static JavaScript file; personal favorites, history, and reflections are stored in your account data.
- The static library is not added to the D1 account document, so adding more inspiration entries does not make your personal cloud backup grow by the same amount.
- This upgrade preserves your existing login, recipes, routines, nutrition logs, Bible plan, weight history, theme, reminders, and settings.


### Offline piano

Open Piano Academy while online and click **Download all 88 sounds for offline use**. Wait for the progress message to confirm all notes have been saved on the device. Then test a note with the device disconnected. This only makes the piano audio available offline; login and private cloud synchronization still require a connection.
