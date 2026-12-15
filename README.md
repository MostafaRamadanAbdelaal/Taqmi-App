# TAQMI | طقمي 🧥 — Smart Wardrobe & Outfit Generator

**Fully local, offline-first wardrobe app (Arabic / English) that picks color-harmonious outfits from your own clothes.**

![Home screen](docs/home.jpg)
![Generated outfit](docs/outfit.jpg)
![Wardrobe](docs/wardrobe.jpg)

## What it does — and why

We all stand in front of a full closet every day asking the same question, end up wearing the same combinations, and keep hitting the same problem: the piece we want is dirty, in the wash, or lent to someone.

**TAQMI** solves that loop:

1. Upload a photo of each clothing item once, with its category, fit, and colors (the main colors are also **auto-detected from the photo** and remain fully editable).
2. Tap **🎲 Pick my outfit** — the app builds a complete outfit (outer layer → under-layer → bottoms → shoes) from your **available** items only, with colors that work **as a whole outfit**, and without repeating what you wore recently.
3. Don't like one piece? Re-roll just that piece, pin your favorite item so every outfit is built around it, or mark pieces unavailable (in the wash / lent out) with a single tap.

Everything stays on your device: **no server, no online database, no tracking.** Photos and item data live in **IndexedDB**; history and settings in `localStorage`.

> 📱 **Android APK:** download the latest build from [Releases](../../releases/latest) (or grab `Taqmi.apk` from this repo) and install it directly — it works fully offline after setup.

## Features

- 🎲 **Smart outfit generator** — weighted multi-objective scoring (color harmony, 60-30-10 distribution, style/fit balance, formality consistency, saturation balance, texture & patterns), plus variety/cooldown and learned taste from outfits you confirm wearing.
- ⛔ **Whole-outfit harmony guard** — any outfit with a clashing core pair or more than two loud chromatic colors is rejected; a top and bottom in the *exact same main color* are never paired (with a clear fallback warning only if your wardrobe has no alternative at all).
- 📌 **Pin / Lock an item** — build every outfit around a chosen piece (e.g. specific shoes or pants).
- 🔁 **Re-roll a single piece** — swap just the shoes or the tee for a compatible alternative, keeping the rest.
- 🧢 **“Worn on its own” pieces** — mark items like a sports jersey that must never have anything over or under them; the generator respects that (and they are excluded in “must have jacket” mode).
- 🎨 **Auto color detection from the photo**, then freely **add/remove colors** from a single editable list (first = main color, second = secondary).
- 🔁 **Repeat control** — configurable no-repeat cooldown in days (default 7), or a one-tap **“Allow repeats”** mode that disables cooldowns and waiting periods entirely. Main pieces (tee/jacket) also avoid reuse within 3–5 days in normal mode, while basics (shoes/pants) repeat more naturally. Real (non-sample) pieces that were never worn get a discovery boost so your own clothes surface quickly.
- 👕 **Full wardrobe management** — search, filters (category / color / availability), one-tap availability toggle, pin, edit, delete.
- 🌙 **Dark mode** and a **bilingual Arabic ⇄ English UI** (full RTL/LTR flip), both persisted.
- 💾 **JSON backup** — export/import your whole wardrobe (photos included) from the Wardrobe page.
- 📱 **PWA + Android APK** (Capacitor) — installable, works offline, home-screen icon included.

## Categories & tags

| Layer | Types | Fits |
|---|---|---|
| Under-layer tops | T-shirt, shirt, polo, light sweatshirt, sweater, light hoodie, long-sleeve | Oversized, boxy, regular, slim, skinny, cropped |
| Outerwear | Jacket, denim jacket, leather jacket, coat, blazer, cardigan, zip hoodie, hoodie, heavy sweatshirt, overshirt, vest | Oversized, boxy, regular, slim, cropped |
| Bottoms | Jeans, trousers, chinos, cargo, sweatpants, shorts | Wide-leg, baggy, straight, regular, slim, skinny, cargo |
| Footwear | Sneakers, runners, classic shoes, boots, sandals, slippers | — |
| Accessories | Cap, watch, sunglasses, belt, bag | — (stored; not yet part of generation) |

Every item also carries a material, pattern, season (summer / winter / autumn-spring / all), occasion (casual / semi-formal / formal / sport / night out / work-university), and up to two colors.

## How the algorithm picks an outfit

Every candidate combination (up to 400 sampled) is scored, then the best-scoring one wins:

| Component | Weight |
|---|---|
| Pairwise color harmony (color-wheel theory blended with proven fashion pairings & clash list) | 42% |
| Style / fit balance & layering (e.g. oversized top + skinny bottoms) | 14% |
| Formality consistency across the whole outfit | 12% |
| 60-30-10 color distribution (dominant / supporting / accent) | 12% |
| Pattern discipline (max one statement piece) | 8% |
| Saturation balance (pastel with pastel, vivid with vivid) | 7% |
| Texture variety (prevents flat monochrome looks) | 5% |

Final ranking then mixes in **variety** (pieces not worn recently rank higher), **learned taste** (color pairs from outfits you confirmed wearing get stronger), and **context** (season/occasion filters). Layering rules are enforced: an outer layer always gets a suitable under-layer (except standalone pieces and closed hoodies/sweatshirts, which may stand alone), and a jacket is only forced when you select it — in Auto mode an outer appears in roughly 45% of candidates and wins only if it scores best.

## Quick start (web)

```bash
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

On a phone on the same Wi-Fi, open `http://<your-PC-IP>:8000` and use “Add to Home Screen” to install it as a PWA. Or simply run `./run.sh`.

First time? Open the **Settings** page (the small “🧪 Try the demo version” link on Home and My Wardrobe jumps straight there) and enable the demo wardrobe — 30 items (15 tops, 10 bottoms, 5 shoes) with product-style photos stored inside the app, so it works fully offline — then add your own clothes from the **My Wardrobe** page.

## Android

Download `Taqmi.apk` from [Releases](../../releases/latest) (or the repo root), allow installation from unknown sources once, and install. It runs fully offline; updates keep your data (same package/signature).

## Privacy & storage

- **IndexedDB** — items and photos (stored on-device only).
- **localStorage** — wear history, settings (cooldown, filters, theme, language, pinned item).
- **Export/Import (JSON)** — portable backup of everything; export before switching browsers/devices.

> Note: web and APK storage are separate — use export/import to move your wardrobe between them.

## Tech stack

Vanilla HTML/CSS/JavaScript (no frameworks, no build step) · IndexedDB · Service Worker (PWA) · Capacitor (Android APK) · hand-tuned color-theory engine in plain JS.

## Project structure

```
index.html          UI structure (Arabic-first, RTL)
style.css           Design system (glassmorphism → tuned for mobile performance)
app.js              Storage, wardrobe CRUD, i18n/theme, outfit engine, backup
sw.js               Service worker (offline cache)
manifest.webmanifest PWA manifest
icon.svg / icon-*.png  App icon (wordmark)
DESIGN.md           Design tokens & palette documentation
START-HERE.txt      Quick start notes
docs/               Screenshots used above
```

---

Made for people who open their closet every morning and think: *“what am I wearing today?”* 🧥
