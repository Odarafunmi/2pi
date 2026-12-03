# Seven months of you

A private anniversary page for Ayinke, from Uneek (Odarafunmi). One long scroll, phone first, in plain HTML, CSS and JavaScript with GSAP 3.12.5.

## View it

Open `index.html` in a browser, or serve the folder and visit <http://localhost:8080>:

```
python3 -m http.server 8080
```

The page makes no external requests. GSAP (ScrollTrigger, Flip, Draggable) is in `vendor/gsap/` and Plus Jakarta Sans is in `assets/fonts/` with its rules in `css/fonts.css`.

## Layout

| Section | Script | What it does |
| --- | --- | --- |
| 1 Opening | `js/opening.js` | Hold-to-open gate, hero with the rose 7 and petals |
| 2 Time together | `js/counter.js` | Five live odometer tiles, draggable month scrubber with "Walk me through" |
| 4 Why it is always you | `js/reasons.js` | Ten reasons, reading tracker, "Surprise me", an eleventh that unlocks |
| 5 Press when | `js/press-when.js` | Nine moments, each with its own interaction and a full-screen message |
| 6 Gallery | `js/gallery.js` | Twenty photos, filter (all, us, you, me), shuffle, lightbox, double-tap heart |
| 7 The letter | `js/letter.js` | Wax-seal envelope, a letter lit word by word, marker highlights |
| 8 Promises and finale | `js/finale.js` | Seven lanterns, the turn to night, the heart, the countdown to month eight |
| Last: surprise and moments | `js/photos.js`, `js/mosaic.js` | Wink link opens a reflowing mosaic with pause, swipe and keyboard controls |

Section 3 (Our story) is out of the page for now. Its markup, script, styles and placeholder photos are kept in `archive/our-story/`, with notes on how to put it back.

`js/core.js` holds the shared pieces (entrances, odometer, lightbox, hearts, confetti, focus trap, scroll lock). `js/main.js` has the progress hairline, the `ScrollTrigger.refresh()` calls after images and fonts load, and the generic entrances. `docs/ayinke-anniversary-prd.md` is the brief the page was built from.

## What is left for you to fill in

### 1. The two bracketed slots

Each one is a `<span class="slot">` in `index.html`. Search for `class="slot"` to find them. (The nine slots in the archived story section are listed in `archive/our-story/README.md`.)

| Slot | Where | What it needs |
| --- | --- | --- |
| `[a small detail of how it felt in the beginning]` | The letter, third paragraph | A detail from the early days |
| `[a specific moment]` | The letter, fifth paragraph | A moment you still think about |

### 2. The photos

The 20 submitted photos are stored in `assets/photos/memory-01.webp` through `memory-20.webp`. The gallery, mosaic, letter and finale reuse these files. To replace a photo, keep its filename and update its image dimensions and alt text in `index.html` if needed. The original uploads were converted to WebP without enlarging them.

The gallery filters separate the photos of the couple, Ayinke and Odarafunmi. The mosaic uses 15 of the supplied images (four together and eleven of Ayinke), has previous, pause and next controls, the preview’s layout-tuning controls and an optional desktop scroll mode.

### 3. The dates

The start date is `AY.CONFIG.startISO` in `js/core.js` (2 May 2026, 00:00 in UTC+1). The countdown target is `TARGET` in `js/finale.js` (2 January 2027). If you change the start date, also change the two date labels in `index.html`: the hero date and the first scrubber stop.

## How it behaves

- **JavaScript off:** every message, all seven promises, the letter and the closing message are readable as plain text. The controls that only work with JavaScript are hidden.
- **Reduced motion:** entrances are fades, the night change is a fade, and there are no hearts or confetti. Everything is still reachable.
- **Keyboard:** every control is a real button or link with a visible focus ring, and the sheet and lightbox keep focus inside while they are open.
- **Counters:** they run from the start date, so the tiles show 7 months on 2 December 2026 and keep counting after that.
