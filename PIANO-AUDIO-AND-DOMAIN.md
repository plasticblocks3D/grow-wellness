# GrowDailyO piano audio and custom domain update

## Piano audio
The piano note explorer now uses real recorded samples from the Salamander Grand Piano (Yamaha C5), recorded by Alexander Holm and distributed under Creative Commons Attribution 3.0 (CC BY 3.0). The browser loads the sample nearest to the requested pitch, then preloads the remaining sample positions in the background and pitch-shifts them to cover the note range. This is a multisampled instrument rather than one separate recording for every key.

Samples are streamed from the Tone.js public audio collection at `https://tonejs.github.io/audio/salamander/`. They are not bundled as local MP3 files in this package, so an internet connection is needed for the first load. The browser may retain fetched samples in its HTTP cache, but this is not guaranteed as permanent offline storage. The attribution is also displayed below the piano keyboard.

On iPhone, tap a piano key once to unlock audio. Keep the page open while the sample bank preloads. If audio does not start, check Silent Mode / media volume and try another tap after the loading message changes.

## GitHub Pages custom domain
The package includes a root-level file named `CNAME` containing only `growdailyo.com`. Keep this file in the root of the GitHub Pages publishing branch whenever you replace website files. If it disappears during a copy, generated build, or force-push, GitHub Pages can lose the branch-based custom-domain association.

Also verify **Repository → Settings → Pages → Custom domain** still says `growdailyo.com`. A `CNAME` file does not itself configure the domain when publishing through a custom GitHub Actions workflow; in that case the domain must remain set in Pages settings.
