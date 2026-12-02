# GrowDailyO dashboard, offline piano, and domain update

## Dashboard bubbles
The home page now opens with eight rounded navigation cards: Daily Inspiration,
Piano Academy, Fitness Academy, Daily Routines, Bible Reading, Food & Nutrition,
Recipes, and Growth & Progress. Piano and fitness bubbles show live progress.
The existing sections and account data remain in place.

## Offline piano MP3s
The site now includes 88 local MP3 files in `sounds/piano/`, one per piano key
from A0 through C8. The piano player loads these local assets rather than
streaming audio from Tone.js or another external server.

Open Piano Academy and choose **Download all 88 sounds for offline use** while
online. The progress bar confirms when the complete 7 MB bank is cached on that
device. The service worker then serves those MP3s from its cache offline.

Important: this makes the piano audio available offline on a device once the
sound bank has been cached. The existing private account login and Cloudflare
synchronization still require an internet connection; this change does not
convert the entire account system into a fully offline-first database.

### Audio attribution and technical note
The packaged MP3s are rendered from the Acoustic Grand Piano preset (General
MIDI bank 0, preset 0) in the TimGM6mb SoundFont using FluidSynth. They are
single-velocity samples, one rendered MP3 per key. They are sample-based piano
audio, not oscillator-generated beeps. They are not the multi-velocity
Salamander Grand Piano recordings mentioned in the previous streaming-only
version. See `sounds/piano/NOTICE.txt` and `sounds/piano/source/` for the
SoundFont attribution and GPL-2.0 license/source.

## GitHub Pages custom domain
Keep the root `CNAME` file containing only `growdailyo.com`. Also verify
Repository → Settings → Pages → Custom domain still says `growdailyo.com`.
For a custom GitHub Actions publishing workflow, Pages settings must retain the
domain too; a branch-level CNAME file alone may not configure the workflow.
