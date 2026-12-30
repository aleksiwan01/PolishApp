# Słówka — Polski dla Malucha (iOS PWA)

A toddler- and preschool-friendly (ages 2–4) Polish vocabulary & letters web app built for iPhone and iPad. Add it to the Home Screen in Safari for a full-screen, offline-capable native feel — no Mac or App Store required.

## What's Inside
- **Znajdź! (Listen & Match)** — Hears spoken Polish (*"Gdzie jest żaba?"*, *"Gdzie są lody?"*) and taps the matching picture across 6 everyday themes (Zwierzęta, Jedzenie, Kolory, Dom i Zabawki, Przyroda, Pojazdy).
- **Polskie Literki** — Dedicated spotlight on the 9 Polish diacritic letters (**ą, ć, ę, ł, ń, ó, ś, ź, ż**) + the full 32-letter Polish alphabet, plus two interactive listening/matching mini-games.
- **Pary! (Picture Pairs)** — Gentle 3-, 4-, or 6-pair memory match that speaks every Polish word aloud as cards flip.
- **Słowa (Explore & Repeat)** — Tap-to-hear picture boards with normal speed, slow turtle mode (`🐢 Wolniej`), and fun everyday Polish sentences (`💬 Zdanie`).
- **Zdania! (Sentence Builder)** — Touch drag-and-drop Polish sentence builder where pressing any word magnet speaks it aloud and dropping words into slots `1 / 2 / 3` builds full spoken Polish sentences.
- **Rodzice (Parent Settings)** — Hold the gear icon on the home screen for ~1.1s to unlock voice selection, speech speed, 2-card Toddler Easy Mode, English hints toggle, sound effects toggle, and star reset.

## Polish Voice Pack
All 295 words, sentences, and Polish letter prompts are pre-generated with Microsoft's free **pl-PL-ZofiaNeural** voice into `public/audio/` (~4 MB total), with automatic fallback to iOS Web Speech. If you add new words to `src/data/polishData.ts`, run `python scripts/generate_audio.py` to generate only the missing clips.

## Run Locally & Try on iPhone / iPad
```bash
npm install
npm run dev
```
Vite starts with `--host` and prints a `Network:` URL (e.g. `http://192.168.x.x:5173`). Open that URL in **Safari** on your iPhone or iPad on the same Wi-Fi.

## Best Offline iOS Install (Free HTTPS Hosting)
Safari installs PWAs with full offline caching (Service Worker) over HTTPS. Build once with:
```bash
npm run build
```
Then publish the `dist/` folder to **GitHub Pages** (relative `./` paths work on any repo subpath like `username.github.io/PolishApp/`), **Cloudflare Pages**, **Netlify**, or **Vercel** (all free).

### On iPhone / iPad:
1. Open the app URL in **Safari**.
2. Tap **Share (⬆)** → **Add to Home Screen** (*Dodaj do ekranu początkowego*).
3. For the clearest, most natural Polish voice on iOS, go to **Settings → Accessibility → Spoken Content → Voices → Polish** and download **Zosia (Enhanced)**.
4. Make sure the physical silent switch on the side of the iPhone isn't toggled on (iOS mutes web audio when silent mode is active).
