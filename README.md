# For Thulaa — A little infinity

An intimate, responsive love letter: antique gold, a painted moonlit garden, original poetry, three small letters to open, a star that offers a tender thought, and an original piano miniature with flowing accompaniment and soft strings.

## Run locally

Requires Node.js 14 or newer. No packages need to be installed.

```sh
npm run dev
```

Open http://127.0.0.1:4173/ForThul/.

```sh
npm run check
npm run build
```

`dist/` contains the deployable site. All links are relative so the page works under the GitHub Pages repository path. Fonts, artwork, and the original music track are self-hosted. Music uses the phone's native media player rather than a live Web Audio context. It is enabled by default and starts automatically where permitted; browsers that require interaction show **Tap for music** and begin on the first tap or key press. The music button can mute or resume it, and only shows **Music on** after a native `playing` event. Loading failures offer a retry. Music pauses when the tab is hidden, and an explicit mute is respected during later interactions. Reduced motion preferences disable animation. The page has no analytics, cookies, trackers, forms, or external runtime requests.

Optional browser verification (with the local server running): install Python's `playwright` package, run `python -m playwright install chromium`, then run `python scripts/browser-check.py`. On Windows it can use an existing Microsoft Edge installation. The checks cover seven screen widths, all letters, keyboard focus, the star interaction, autoplay and first-interaction playback, mute, reduced motion, and reading without JavaScript. Screenshots are saved to the ignored `test-results/` directory.

For phone audio checks, also install Playwright's WebKit browser (`python -m playwright install webkit`) and run `python scripts/mobile-music-check.py`. This checks native decoding, touch controls, looping, mute, recovery, retry, and byte-range delivery in Chromium and WebKit with an iPhone profile. Emulation cannot confirm a physical phone's speaker output.

## GitHub Pages

In the repository's **Settings → Pages**, select **GitHub Actions** as the source. `.github/workflows/deploy.yml` checks, builds, and publishes the site on pushes to `main`, and also supports a manual workflow run.

Expected site URL once deployed: https://sahan-thilakaratne.github.io/ForThul/

Actions: https://github.com/Sahan-Thilakaratne/ForThul/actions

GitHub Pages for a private repository requires an eligible paid GitHub plan. The hosted page is public unless account-specific access controls are explicitly configured. `noindex` discourages search engines but is not access control.

## Personalize

- Edit the main letter and signature in `index.html`.
- Edit the three little letters and star thoughts in `app.js`.
- Edit playback controls in `music.js`.
- Edit the original 16-bar piano score, soft strings, and tempo in `scripts/compose-music.js`. Regenerate `assets/audio/moonlight.mp3` with `python scripts/render-music.py` (optional authoring dependencies: Python Playwright, Chromium or Edge, and FFmpeg). The score is rendered offline and normalized for clear playback on phone speakers.
- Change the colors, typography, spacing, and motion in `styles.css`.
- Replace `assets/moon-garden.webp` with another artwork if desired.

## Assets

The moonlit garden was created with the built-in image generation tool. Prompt: “A mystical antique golden crescent moon hanging over a quiet dark lake, framed by delicate antique-gold botanical roses and vines; an old-world celestial oil painting in deep charcoal olive, aged gold, and warm ivory; portrait composition, no text or people.” Final web asset: `assets/moon-garden.webp`.

Cormorant Garamond and Inter are distributed under the SIL Open Font License. Their licenses are included in `assets/fonts/`. Poetry, interface, illustrations, and the synthesized soundscape were created for this project.
