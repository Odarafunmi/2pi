# Ayinke Anniversary Website: PRD and Section Prompts

Dec 3, 2026 · @Uneek

## Product overview

The site has one job: make Ayinke feel chosen, seen and deeply loved on her seven-month anniversary, and give her words she can return to whenever she needs them.

It is a single long scroll, built for her phone first, with a lot of white space and a clean sans-serif voice. Every section has something to touch, press or drag, and every interaction ends in a message written for her.

**Goals**

- She cries a little, laughs a little, and screenshots something to keep.
- She can open it on a hard day and find a message that fits that exact feeling.
- It feels designed for her alone, with real photos and real details, never a template.

**What changed from version one**

- Serif type is replaced by one clean sans-serif family.
- The dark wine page becomes a bright, airy page with generous space between sections.
- The short one-line reasons and notes become full, intentional paragraphs.
- "Press the heart" becomes a set of nine press-when moments: heart, smile, blush and more.
- Every section is animated with GSAP and written as its own build prompt below.

**Timeline fact**

The first month was 2 June 2026, so 2 December 2026 is month seven. The counter therefore starts from 2 May 2026.

Open question: is 2 May the exact day you two began? If it is a different day, the counter and the story timeline need that date.

## Audience and voice

The only reader is Ayinke, most likely on her phone, most likely alone, reading slowly. Write to her the way you would speak when it is quiet and you mean every word.

**Voice rules for every message**

- Speak directly to her with "you" and "I". Never "she" or "my girlfriend".
- Keep sentences plain and warm. One feeling per paragraph, three or four sentences each.
- Be specific. A named memory, a real habit or a real moment beats any general compliment.
- Close each message with something she can do or hold onto: a breath, a reminder, a promise.
- Use "Ayinke mi" sparingly, once or twice per section, so it keeps its weight.
- No emoji inside the messages. The only emoji is the signature heart.

**Signature**

Every long message ends with: Odarafunmi Loves Ayinke ❤

**Length**

- Reasons: 50 to 70 words each.
- Press-when messages: 140 to 220 words each.
- The letter: about 500 words.

**Placeholders**

Where a message needs a real memory, it carries a bracketed slot such as \[our first date\] so you can drop in the true detail. The more of these you fill, the closer the site cuts.

## Global style guide

One page, one family, a lot of air. White space is the main design material: each section gets about a screen of empty room before and after it, and content never crowds the edges. Paste the shared header below before every section prompt so each one is self-contained.

**Colour system**

| Token | Hex | Use |
| --- | --- | --- |
| --paper | #FFFCFB | Page background |
| --paper-2 | #FFF2F0 | Alternate section wash |
| --ink | #2B1B21 | Body text |
| --ink-soft | #7A6168 | Captions, secondary text |
| --rose | #E8506E | Primary accent, buttons, active states |
| --blush | #F9C9D4 | Soft fills, hover, highlights |
| --wine | #4A1428 | Finale background, deep text on blush |
| --gold | #C9A15B | Rare hairlines and small details only |

**Type system**

| Role | Spec |
| --- | --- |
| Family | Plus Jakarta Sans from Google Fonts, weights 300, 400, 500, 600, 700, 800. Fallback: system-ui, sans-serif |
| Display | clamp(2.6rem, 9vw, 5.5rem), weight 700, letter-spacing -0.03em, line-height 1.02 |
| Heading | clamp(1.9rem, 6vw, 3.2rem), weight 600, letter-spacing -0.02em |
| Body | 1.0625rem, weight 400, line-height 1.8, max width 36rem |
| Label | 0.72rem, weight 600, uppercase, letter-spacing 0.2em, colour rose-deep #C23A57 so small text passes contrast |
| Signature | Body size, weight 500, italic, colour gold |

**Motion system (GSAP)**

- Load gsap 3.12.5 and ScrollTrigger 3.12.5 from cdnjs. Flip and Draggable 3.12.5 are allowed where a section needs them.
- Easing: soft = power3.out, glide = power2.inOut, spring = back.out(1.7), pop = elastic.out(1, 0.6).
- Durations: micro 0.25s, base 0.6s, slow 1.1s, hero 1.6s. Word stagger 0.06s, block stagger 0.12s.
- Split headings into words with plain JavaScript spans. Do not rely on a paid plugin.
- One signature moment per section. Everything else stays quiet.
- Respect prefers-reduced-motion with gsap.matchMedia: fade only, no movement.
- All content is visible if JavaScript fails. Animate from hidden states with gsap.from, never by hiding in CSS.
- Touch first: every target is at least 44px, nothing depends on hover.

**Shared header to paste before every section prompt**

```text
You are building one section of a private anniversary website for Ayinke, from her boyfriend Uneek (Odarafunmi). Mobile first, then desktop. Single HTML page, vanilla JavaScript, GSAP 3.12.5 and ScrollTrigger 3.12.5 from cdnjs.
Look: bright, airy, minimal, with generous white space (at least clamp(6rem,16vw,11rem) of vertical padding per section). One clean sans-serif family only: Plus Jakarta Sans (300-800), system-ui fallback.
Colours: paper #FFFCFB, paper-2 #FFF2F0, ink #2B1B21, ink-soft #7A6168, rose #E8506E, blush #F9C9D4, wine #4A1428, gold #C9A15B (hairlines only). Define them as CSS variables.
Type: display clamp(2.6rem,9vw,5.5rem)/700/-0.03em; heading clamp(1.9rem,6vw,3.2rem)/600; body 1.0625rem/1.8, max 36rem; labels 0.72rem uppercase 0.2em tracking in rose-deep #C23A57 (use rose #E8506E only for large text, icons and fills).
Motion: easing power3.out for entrances, power2.inOut for transitions, back.out(1.7) for presses. Durations 0.25 / 0.6 / 1.1 / 1.6s. Split headings into word spans and stagger 0.06s. One signature animation per section. Honour prefers-reduced-motion with gsap.matchMedia. Content must be visible without JavaScript. All tap targets at least 44px. Visible keyboard focus. Use semantic HTML and aria labels on every interactive control.
Tone of all copy: warm, direct, specific, written to "you". Sign long messages: Odarafunmi Loves Ayinke ❤
The section to build is:
```

## Photos and details I need from you

The ideal set is 24 photos: 17 of the two of you and 7 of Ayinke alone. The minimum that still works is 12: 8 of you together and 4 of her alone. I read "Onia" as Ayinke on her own; tell me if you meant someone else.

| Section | Photo | Count | Shape |
| --- | --- | --- | --- |
| Opening | Ayinke alone, a natural smile in her best light | 1 | Portrait |
| Our story | One photo per milestone: first picture together, first outing, a day she supported you, a trip or special day, a silly moment, a recent one | 6 | Any |
| Gallery | The two of you: close-ups, laughing, candid, dressed up, outdoors | 10 | Mix |
| Gallery | Ayinke alone: candid, laughing, dressed up, the one you love most | 5 | Mix |
| Letter | Ayinke alone, calm and soft, close crop | 1 | Portrait |
| Finale | The two of you, your favourite photo | 1 | Portrait or square |

**Photo specs**

- JPG or WebP, long edge at least 1600px.
- Original files, not screenshots, and ideally not compressed by WhatsApp.
- No heavy filters. I will handle the colour treatment on the page.
- Upload them in this chat in the order of the table, and tell me what each one is.

**Details that make the messages cut close**

- The exact day you two started, and how you met.
- Your first date, or the first moment you knew.
- A time she supported you that you will never forget.
- Her favourite food, song, colour, place and phrase.
- Pet names, inside jokes and Yoruba words she loves to hear.
- Three things she does that quietly win you over each time.
- Any promise you want on the final page, in your own words.

## Section 1 prompt: Opening

The first screen is a quiet gate. She has to hold a soft circle to open the page, which turns arrival into a small act of intention. Photo needed: 1 portrait of Ayinke.

```text
Build the OPENING section.

Layout
- Full-screen gate on paper #FFFCFB. Centre: a 96px circle with a thin rose outline and a small heart, a label above it reading "For Ayinke" (label style) and a caption below reading "Hold to open".
- After the gate opens, the hero shows: a huge rose "7" (weight 800), the headline "Seven months of you." (display), a sub-line, and Ayinke's portrait in a tall rounded rectangle on the right on desktop, below the text on mobile.
- Sub-line: "Ayinke mi, this page is for you. Take your time. Nothing here is in a hurry."
- Small date line in ink-soft: "2 December 2026".
- Scroll hint at the bottom: a 1px rose line with the words "Keep going".

Colours for this section
- Ground paper, glow blush, accent rose, text ink, hairline gold.

GSAP interactions
1. Breathing: the circle scales 1 to 1.06 and back on a 2.4s yoyo loop (power2.inOut).
2. Hold to open: on pointerdown, animate an SVG ring stroke-dashoffset from full to 0 over 1.2s (power1.inOut). On pointerup before completion, reverse it over 0.4s. Support touch, mouse and keyboard (hold Space or Enter).
3. On completion: the circle scales to 1.4 and fades out, 14 small petal shapes burst from the centre (random angle, 0.9s, power3.out, fade), the gate lifts away with yPercent -100 over 1.1s (power3.inOut) and is removed.
4. Headline: each word sits in an overflow-hidden wrapper and rises from yPercent 110 to 0, stagger 0.08, power3.out.
5. The "7" counts up from 0 to 7 using a tween on a plain object with snap 1, 1.4s, while it scales from 0.8 to 1.
6. Portrait: clip-path from inset(100% 0 0 0 round 28px) to inset(0 round 28px) over 1.6s, with the image scaling 1.15 to 1 at the same time. After that, a ScrollTrigger scrub moves the image yPercent from 0 to -8.
7. Desktop only: a 320px blurred blush circle follows the pointer using gsap.quickTo with duration 0.8.
8. Ambient: 10 faint petals drift down the hero on slow looping timelines of 14 to 22 seconds.
9. Scroll hint line scaleY loops 0 to 1 with transform-origin top.

Accessibility
- The gate is a button with aria-label "Hold to open the page". Provide a visible "Skip" text button that opens it instantly. With reduced motion the gate opens on a simple tap and the hero fades in.
```

## Section 2 prompt: Seven months counter

A live count of your time together, with a draggable month scrubber that lets her walk back through all seven months. No photos needed. The start date is 2 May 2026 until you confirm otherwise.

```text
Build the TIME TOGETHER section.

Layout
- Label "Time together". Heading: "Every day counted, and I would count them again."
- A row of five odometer tiles on paper-2 #FFF2F0 with a 24px radius: Months, Days, Hours, Minutes, Seconds. On mobile the row becomes a 2 by 3 grid. Numbers use weight 700, tabular-nums, rose.
- Below it, a month scrubber: a 1px gold line with 7 stops labelled Jun, Jul, Aug, Sep, Oct, Nov, Dec, a rose handle, and a caption card under the line.
- Start date constant: 2026-05-02T00:00:00+01:00. Months = whole calendar months elapsed. Days, hours, minutes and seconds are the remainder after the last whole month.

Colours for this section
- Ground paper, tiles paper-2, numbers rose, labels ink-soft, handle rose with a blush halo, active stop filled rose.

GSAP interactions
1. Odometer: each digit lives in an overflow-hidden box with a vertical strip of 0 to 9. Move the strip with gsap.to y in steps of 1em. Seconds roll every tick with 0.5s power2.out.
2. Entrance: when the section enters view (ScrollTrigger, once), every strip spins from 0 to its live value, staggered 0.08 from the first tile to the last, 1.4s power3.out.
3. Tap a tile to see the same time in another unit. Months goes to weeks, days goes to total hours, and so on. The number rolls out upward and the new one rolls in from below, 0.5s.
4. Scrubber: use Draggable on the handle (type x, bounds the line, snap to the 7 stops, inertia off). The rose progress line grows with scaleX to follow the handle. On snap, the stop dot scales 1 to 1.6 to 1 with back.out(1.7), and the caption card swaps: old text yPercent 0 to -20 and fades out, new text from yPercent 20 to 0 and fades in, 0.5s.
5. Keyboard: left and right arrows move the handle one stop. Add an auto-play button "Walk me through" that steps through the stops every 2.5s.
6. The headline words rise in with the standard 0.06 stagger when the section enters.

Scrubber captions
- Jun 2, month 1: "The first month. Everything felt new, and somehow I already knew."
- Jul 2, month 2: "The second month. You became my favourite person to talk to at the end of the day."
- Aug 2, month 3: "The third month. I stopped wondering if this was real and started planning around you."
- Sep 2, month 4: "The fourth month. You showed me what steady love looks like."
- Oct 2, month 5: "The fifth month, and your birthday. I wanted the whole day to feel like you."
- Nov 2, month 6: "Half a year of you, and I am still finding new things to love."
- Dec 2, month 7: "The seventh month. I would choose you again today, and tomorrow."
```

Swap any caption for a real memory from that month when you have one.

## Section 3 prompt: Our story

A scroll-drawn timeline of six milestones, each with one photo and a short, intentional paragraph. Photos needed: 6 of the two of you. Bracketed text marks the real details you should fill in.

```text
Build the OUR STORY section.

Layout
- Label "Our story". Heading: "How we got here, one moment at a time."
- A vertical SVG path (a gentle S-curve) runs down the centre on desktop and down the left edge on mobile. Track colour blush, progress stroke rose, 2px.
- Six milestones sit along the path. Desktop alternates left and right; mobile is a single column. Each has: a date label, a title (heading style, smaller), a 4:5 photo with a 28px radius and a very soft wine shadow (0 30px 60px -30px rgba(74,20,40,0.35)), and a paragraph.
- Section ground paper, with a paper-2 wash behind every second milestone.

GSAP interactions
1. Line draw: set strokeDasharray to the path length and scrub strokeDashoffset from full to 0 with ScrollTrigger (start top 70%, end bottom 30%, scrub 0.6).
2. A rose dot rides the end of the drawn line. In onUpdate, place it with path.getPointAtLength(progress * length).
3. Each milestone enters with its own timeline: the date label tracks from letter-spacing 0.6em to 0.2em while fading in; the photo reveals with clip-path inset(0 100% 0 0) to inset(0 0 0 0) over 1.1s (power3.inOut); the title and paragraph lines rise with stagger 0.1. Play once on enter.
4. Photo parallax: the image inside its frame moves yPercent -8 to 8 with scrub true.
5. Tap a photo to open it large with Flip: record state, move the photo into a full-screen lightbox, call Flip.from with duration 0.7 and power3.inOut. Show the title and date as a caption. Tap, swipe down or Escape to close with the same Flip in reverse.
6. The milestone dot on the path scales 0 to 1 with back.out(1.7) when its milestone enters, and a faint blush ring pulses once.
7. The final milestone ends with a small heart that draws itself (stroke-dashoffset, 1.2s) and then fills rose.

Milestones (replace brackets with real details)
1. 2 May 2026, "How it began": "It started quietly, the way the best things do. [how you met]. There was no grand plan, just a feeling that I should pay attention to you. I did, and every day since has proved that feeling right. I did not know then that I was meeting the person who would become my peace."
2. [date], "The moment I knew": "Somewhere in those early weeks, I stopped pretending to myself. [the moment you knew]. You laughed, or said something simple, and I realised I wanted a lifetime of exactly that. I remember thinking: this one is different. Ayinke is different."
3. [date], "When you showed up for me": "There was a day I needed someone, and you were already there. [what happened]. You did not make a speech. You stayed, you listened, and you believed in me when I was tired of believing in myself. I have never forgotten it, and I never will."
4. [date], "Our special day": "[where you went and what you did]. I remember how the day felt more than what we did: unhurried, easy, completely ours. With you, ordinary places become somewhere I want to return to."
5. [date], "The silly one": "[the inside joke]. This is the version of us the world rarely sees, the one that laughs until it cannot breathe. I love every tender moment we share, and I love this one just as much."
6. 2 December 2026, "Today": "Seven months in, and I love you more than I did at the start, which I did not think was possible. You are still my favourite person, my safest place and the best decision I have made. I am excited for every page we have not written yet."
```

## Section 4 prompt: Why it is always you

Ten reasons, each a full paragraph, opened one at a time from a spacious list. Reading all ten unlocks an eleventh. No photos needed.

```text
Build the WHY IT IS ALWAYS YOU section.

Layout
- Label "Reasons". Heading: "Why it is always you." Intro line in ink-soft: "Ten reasons, written slowly. Tap one."
- A list of 10 rows with very generous spacing (at least 2.5rem between rows). Each closed row shows only the title in heading style (clamp 1.5rem to 2.2rem, weight 600) and a gold hairline underneath. A small "+" in rose sits at the right.
- An open row grows to show the paragraph in body style, with a paper-2 #FFF2F0 background, a 24px radius and 1.5rem padding.
- A thin reading tracker above the list: "3 of 10 read" in label style with a 2px rose bar on a blush track.

Colours for this section
- Ground paper, open row paper-2, titles ink, open title rose, hairlines gold at 40% opacity, tracker rose on blush.

GSAP interactions
1. Entrance: the hairlines draw with scaleX 0 to 1 (transform-origin left), stagger 0.1, and the titles rise 24px while fading in, triggered per row by ScrollTrigger.
2. Open and close: animate the panel height from 0 to auto with gsap, 0.7s power3.inOut. The paragraph is split into lines and each line fades up with stagger 0.05. The "+" rotates 45 degrees to become a cross.
3. Only one row is open at a time. Opening a row dims the others to opacity 0.35 over 0.4s. Closing restores them.
4. On pointer hover (desktop) a row title moves x 10px with power3.out. On touch, a tap ripple (a blush circle scaling from the touch point and fading) plays instead.
5. Reading tracker: when a row is opened for the first time, mark it as read, tween the bar width to (read/10) and tick the counter with a small y roll.
6. A "Surprise me" button opens a random unread row and scrolls to it with gsap.to window scroll, 0.9s power2.inOut.
7. When all ten are read, a heart pulse runs on the tracker and an eleventh row slides in with a height tween and a blush highlight sweep.

The ten reasons
1. "You show up": "When it matters, you are there. Not loudly, not for applause, just there, with your whole attention. You have shown up for me on days I could not explain what I needed, and you still found the right words or the right silence. That kind of presence is rare, and I do not take it for granted. It is the reason I feel safe being fully myself with you."
2. "You are an amazing being": "I have looked for a bigger word, and there is not one. You carry kindness, strength and humour in the same breath. People are better for being near you, and I am the proof. Every day I get to see who you really are, and every day it is more than I expected. I am proud to stand next to you."
3. "You know the way to my heart": "You never needed a map. You listen to what I say and notice what I do not say. You know when to tease me and when to hold me still. Somehow you found the softest part of me and have never once used it carelessly. That trust is the greatest gift I have been given."
4. "You are my perfect match": "We fit in the small ways: the same pace, the same silences, the same laughter at the wrong moments. We fit in the big ways too: what we want, how we love, what we hope to build. I stopped searching without realising it. With you nothing has to be forced, and that is how I know it is right."
5. "Your support carried me": "You believed in my work before I could see the result. You encouraged me when I doubted my designs, my plans and my future. [a specific time she supported you]. Whatever I build from here, a piece of it stands on your faith in me. Thank you for being my loudest cheerleader and my calmest place."
6. "Your love is steady": "Some love arrives in waves and leaves just as fast. Yours is steady. It is the same on a good day, a tired day and a difficult day, and I can rest inside it. Because of that, I am becoming calmer, kinder and more patient. Your consistency is changing me for the better."
7. "You make ordinary days special": "A call, a voice note, a plate of food shared. With you, small things carry weight. I find myself looking forward to the ordinary parts of the day because you are in them. You have taught me that love is not only the big gestures. It is the thousand small ones, repeated, and you do them all."
8. "You are beautiful in every way": "Outwardly, yes, and I notice it every time. But the beauty I love most is how you carry yourself: your grace, your laugh, the way you care. I see you dressed up and I see you with no effort at all, and I think the same thing both times. I am lucky."
9. "You make me want to be better": "I do not feel pressure from you. I feel inspiration. I want to be more patient, more present and more intentional because of how you love. You make the future feel like something worth preparing for. You have made me braver, and I intend to spend my life earning what you give."
10. "You are home": "Wherever you are is where I want to be. A room turns warm when you walk in. When the world is loud, I think of you and it quiets down. You are my home, my rest and my favourite place to return to. I hope I make you feel exactly the same."
11. Unlocked after reading all ten, "And this is the eleventh": "You read every word. That is the eleventh reason: you pay attention to the things I make for you, and you pay attention to me. Thank you for that. Thank you for all of it, Ayinke mi."
```

## Section 5 prompt: Press when

This replaces the single "press the heart" button with nine press-when moments, each with its own icon, colour, interaction and long message, plus a tenth that unlocks at the end. It is the emotional core of the site. No photos needed.

| Press | When | Colour | Signature interaction |
| --- | --- | --- | --- |
| Heart | You miss me | #E8506E | Heart beats, tapping sends hearts floating up |
| Smile | You need a smile | #F2B24C | Mouth widens with each tap, sparkles pop |
| Blush | You are sad | #F59DB0 | Hold to warm the cheeks, a soft glow rises |
| Anchor | You doubt my love | #3F8F8B | Drag the anchor down, ripples settle the page |
| Moon | You cannot sleep | #3B3F73 | Page turns to night, guided breathing circle |
| Leaf | I have upset you | #7FA37A | A leaf unfurls and sways while you read |
| Cloud | You are overwhelmed | #8FB4D9 | Swipe the cloud away, the sun rises |
| Star | You doubt yourself | #A58BE6 | Light seven stars to draw a constellation |
| Sun | You have good news | #F28C4B | Confetti burst and a bouncing number seven |

```text
Build the PRESS WHEN section.

Layout
- Label "Press when". Heading: "Whenever you need me, press." Intro in ink-soft: "Nine moments, nine messages. I wrote each one for that exact feeling."
- A grid of 9 round buttons (3 columns on desktop, 2 on mobile) with at least 3rem gap. Each button is 112px, paper-2 fill, a 1px hairline in its moment colour, a simple line icon in that colour, and a caption under it in body-small: "When you miss me", "When you need a smile", "When you are sad", "When you doubt my love", "When you cannot sleep", "When I have upset you", "When you are overwhelmed", "When you doubt yourself", "When you have good news".
- Tapping a button opens a full-screen MOMENT SHEET over the page. The sheet background is paper mixed with 12% of the moment colour. It holds a large animated icon at the top, the message below in body style (max 36rem, centred), the signature, and two quiet text buttons: "Close" and "Next moment".
- Moment colours: heart #E8506E, smile #F2B24C, blush #F59DB0, anchor #3F8F8B, moon #3B3F73, leaf #7FA37A, cloud #8FB4D9, star #A58BE6, sun #F28C4B.

Shared GSAP interactions
1. Grid entrance: buttons pop in with scale 0.6 to 1 and back.out(1.7), stagger {each 0.07, from: "center", grid: "auto"}, triggered by ScrollTrigger.
2. Press feedback: scale 0.94 on pointerdown, 1.06 on hover, magnetic pull toward the pointer on desktop using gsap.quickTo (max 10px).
3. Open: a circular reveal from the button centre, clip-path circle(0px at X Y) to circle(150% at X Y) over 0.9s power3.inOut. The icon scales from 0.4 to 1 with back.out(1.7). Lock page scroll while open.
4. Message reveal: split into paragraphs, then lines. Each line fades up 16px with stagger 0.18. A "Tap to skip" hint shows the full message instantly.
5. Signature: a mask wipe from left to right over 1.2s, in gold.
6. Close: reverse the circular reveal. Next moment: cross-slide the sheet content (old x -40 and fade out, new x 40 to 0 and fade in).
7. Opened buttons get a small rose dot. When all nine have been opened, a tenth button "Press me last" grows in with a height and scale tween and a blush shimmer sweep.

Moment-specific interactions
- HEART: the icon beats at about 60 bpm (scale 1 to 1.12, 0.5s, repeat -1, yoyo). Each tap releases 6 small hearts that float up with random x drift, rotation and fade (1.6s power1.out). A counter reads "Hearts sent to you: N".
- SMILE: an SVG face. Each tap morphs the mouth path wider through three states and pops 8 small sparkles from the cheeks. After the third tap the eyes squint into happy arcs.
- BLUSH: two cheek circles pulse softly. Pointer hold (or touch hold) increases glow intensity with the hold time over 2s and a warm gradient rises from the bottom of the sheet (yPercent 100 to 0). The message appears once the hold completes. Release before then lets it fade back.
- ANCHOR: Draggable on the anchor along y with an SVG rope line that stretches to follow it. Past 70% of the track it drops with a small bounce, three ripple rings expand and fade, and the background colour settles darker by 6%. The message appears after the ripples.
- MOON: the sheet fades to night #1F2240 over 1.2s and text switches to paper colour. 30 stars twinkle at random (opacity 0.2 to 1, random durations). A breathing circle guides 4 seconds in, 4 hold, 6 out, with the words In, Hold, Out cross-fading, for three rounds before the message appears.
- LEAF: the leaf stroke draws (stroke-dashoffset), then fills with leaf green, then sways in a slow rotate loop of plus and minus 6 degrees. Veins draw after the fill.
- CLOUD: a cloud with falling rain lines on a loop. Swipe or tap the cloud and it drifts off right (x to 120vw, 1.6s power2.inOut), the rain fades, a sun rises from below with rays rotating, and the message appears.
- STAR: seven small stars (for seven months) are scattered in an outline. Tapping each lights it (scale pop, glow) and draws a line to the previous one. When all seven are lit the constellation brightens and the message appears.
- SUN: a confetti burst on a canvas (rose, blush, gold, sun-orange, 120 pieces with gravity) and a large "7" that bounces in with elastic.out(1, 0.6). Tapping the number fires another small burst.

Accessibility and fallback
- Every button has aria-label "Open the message for when [feeling]". The sheet is a dialog with a focus trap, Escape to close, and focus returned to the button.
- With reduced motion, use a simple fade for the sheet and show the message at once, and skip confetti and rain.
- The interactions are delight, never a gate: a visible "Read the message now" link reveals the text immediately in every moment.
```

### Press when: messages 1 to 5

Paste these after the section prompt above. Each is 150 to 190 words. Bracketed text is a slot for a real detail.

```text
MESSAGES (part 1 of 2). Use these exact texts inside the moment sheets.

HEART, "When you miss me"
Ayinke mi, if you are pressing this, then you are missing me, and I want you to know the feeling is completely mutual. Right now, wherever you are, a part of my mind is quietly with you. It stays in the middle of my work, my day and my silence. It does not leave.

Missing someone is just love with nowhere to go for a moment. So let it be what it is. It means what we have is real enough to be felt when we are apart. I do not see distance as something that weakens us. I see it as proof of how much room you take up in my life, and how glad I am that you do.

Close your eyes for a second and picture me. I am smiling, because I am thinking of you. Hold on to that picture, and know I am counting every hour until I see you again. Until then, send me a message, call me, or just keep this page open. I am here, and I am yours.

Odarafunmi Loves Ayinke ❤

SMILE, "When you need a smile"
Hello, beautiful. I am going to guess your day has been heavier than it should be, so I am going to take a few minutes of it back.

Remember [a moment she laughed so hard she could not breathe]. I replay that more often than I admit. Your laugh is one of my favourite sounds in the world, and I would take a hundred bad days just to hear it once. So here is my promise: I will keep trying to be the reason it happens.

You are allowed to smile today, even if only a little. Not because everything is perfect, but because you are loved, you are capable, and someone out here thinks you are the best thing about his life. That someone is me. You light up a room without trying, and you light up my whole world on purpose.

So go on. Let the corners of your mouth go up, just for me. There it is. That is the smile I fell for. Keep it for the rest of the day.

Odarafunmi Loves Ayinke ❤

BLUSH, "When you are sad"
I am sorry you are sad. I wish I could be next to you right now, because there is nothing I would rather do than sit with you until it passes. You do not have to explain it or make it make sense. Feelings do not need permission to exist.

Here is what I want you to know. Whatever is weighing on you, it does not change who you are to me. You are still strong, still kind, still deeply loved. Sadness is not a flaw in you. It is a sign that you feel things fully, and I love the way your heart works, even when it hurts.

Be gentle with yourself today. Drink some water, breathe slowly, and let yourself rest. You do not have to be strong for anyone. With me you never have to perform. I am not going anywhere, and I will hold whatever you hand me.

When you feel ready, tell me what happened, or tell me nothing at all. Either way, I am right here. Soon, I will make you blush again. I promise.

Odarafunmi Loves Ayinke ❤

ANCHOR, "When you doubt my love"
I need you to hear this clearly, Ayinke mi: my love for you is not in question. If a doubt crept in, I am sorry for any moment that gave it room. That is on me, not on you, and I want to fix it.

Love is not only what I say. It is what I choose, quietly, every day. I choose you when it is easy and when it is hard. I choose you when I am busy, when I am tired and when I am not at my best. I chose you seven months ago, and I would choose you again right now.

You are not competing with anyone or anything for my heart. You already have it. The doubt is a visitor, not the truth. If you ever feel unsure, please ask me, and I will tell you, over and over, as many times as you need. I would rather repeat myself a thousand times than let you carry that thought alone.

I love you. Not a little. Not for now. Completely, and for a long time to come.

Odarafunmi Loves Ayinke ❤

MOON, "When you cannot sleep"
It is late, and your mind will not slow down. Let me sit with you for a minute. Whatever is circling in your head tonight can wait until morning, because nothing important gets solved at this hour, and you are far too precious to be fighting your thoughts in the dark.

Take a breath in through your nose, hold it gently, and let it go slowly. Do it again. With every breath out, let one worry leave. You do not have to carry tomorrow tonight.

Think of one good thing from today, however small, and hold it. Then think about the fact that you are loved, by me, in a way that does not switch off when the lights do. Even when you are asleep, I am thinking of you.

You did enough today. You are enough. Close your eyes and let your body grow heavy. I will be here when you wake up, and I will be the first thing on your mind, as you are on mine. Goodnight, my love. Sleep well.

Odarafunmi Loves Ayinke ❤
```

### Press when: messages 6 to 10

```text
MESSAGES (part 2 of 2). Use these exact texts inside the moment sheets.

LEAF, "When I have upset you"
If you are pressing this, then I have hurt you, and I am sorry. I am not going to hide behind an excuse or explain it away. You deserve better than a defensive answer from me, and I would rather be honest than comfortable.

I know that when I upset you, it is not only about what I said or did. It is about how it made you feel, and your feelings are valid whether or not I understood them in the moment. I am learning to listen first, and to understand before I respond. Thank you for being patient with me while I learn.

I promise to do better. Not with grand speeches, but with small, steady changes you can actually see. I want you to feel safe telling me when something is wrong, and I want you to know I will never make you regret it.

Take the time you need. When you are ready to talk, I will listen with my whole heart. You are too important to me to lose over something I can fix. I love you, and I am sorry.

Odarafunmi Loves Ayinke ❤

CLOUD, "When you are overwhelmed"
Stop for a moment. Breathe. You are carrying too much, and you do not have to carry it all at once. The list in your head is not going to disappear by being stared at, so let us make it smaller together.

Pick one thing. Just one. The easiest, or the most urgent. Do that, and leave the rest. You have handled every hard day you have ever had, and you will handle this one too. Not because you are made of steel, but because you are resilient, intelligent and far more capable than your tired mind is telling you right now.

It is okay to rest. Rest is not quitting, it is part of finishing. Drink some water, step outside for two minutes, and give yourself permission to be human.

And remember that you are not doing this alone. If it is heavy, hand some of it to me. I would be honoured to help. This cloud will pass, Ayinke mi, and I will be standing next to you when the sun comes out.

Odarafunmi Loves Ayinke ❤

STAR, "When you doubt yourself"
I wish you could see yourself through my eyes for just one minute. You would never doubt yourself again.

I see a woman who works hard, loves deeply and keeps going even when it is difficult. I see someone whose kindness is not a performance, and whose strength is quiet but real. I see [something specific she is great at]. None of that is small, and none of it is an accident.

When doubt speaks, remember that it is a voice, not a fact. You are allowed to be unfinished and still be worthy. Nobody has it all figured out, and the ones who pretend they do are simply better at hiding it. You are growing, and growth is never a straight line.

You do not have to prove anything to me. I believe in you completely, and I always have. Whatever you are aiming at, aim at it. I will be right behind you, cheering the loudest.

You are a star, Ayinke. Do not let anyone, including your own mind, tell you otherwise.

Odarafunmi Loves Ayinke ❤

SUN, "When you have good news"
Tell me everything. I already know I am going to be proud, because I am proud of most things you do, but I want to hear it in your own words, with all the detail.

Whatever you have achieved, big or small, I want you to stop and enjoy it properly. You work hard, and you do not always give yourself credit. So today, take the credit. You earned every bit of it.

I love watching you win. It is one of my favourite things in the world: the joy on your face, the way your whole mood lifts, the way you try to act calm and cannot. I want to be there for all of your wins, and I intend to be.

Let us celebrate. Dinner, a call, a dance in the kitchen, whatever you like. You choose, and I will make it happen. Congratulations, my love. The sun looks good on you.

Odarafunmi Loves Ayinke ❤

PRESS ME LAST (unlocks after all nine are opened)
You pressed every single one. Which means you wanted to see how much I had thought about you, and the answer is: all of it. These nine are only the moments I could think to write. There are a hundred more I would be glad to be there for.

Wherever you are and whatever you feel, there is a place for it with me. I love you through the missing, the smiling, the sadness, the doubt, the sleepless nights, the mistakes, the heavy days and the wins. That is not a list I memorised. It is simply the shape of how I love you.

Come back to this page whenever you need it. It will be here, and so will I.

Odarafunmi Loves Ayinke ❤
```

## Section 6 prompt: Gallery

Fifteen photos with a caption each, a filter between "Us" and "You", a shuffle, a lightbox, and a double-tap heart. Photos needed: 10 of the two of you and 5 of Ayinke alone.

```text
Build the GALLERY section.

Layout
- Label "Gallery". Heading: "Frames I would keep forever." Sub-line: "Double-tap any photo to send me a heart."
- Three filter chips: "All", "Us", "You". The active chip is filled rose with paper text, inactive chips have a blush hairline.
- Desktop: a horizontally pinned track. The section pins with ScrollTrigger and the track translates x as the user scrolls (scrub 0.8, end "+=" the track width). Mobile: a native horizontal scroller with scroll-snap-type x mandatory, one 78vw photo at a time, with Previous and Next buttons and arrow keys.
- Each photo card: 4:5 image, 24px radius, soft wine shadow, caption beneath in ink-soft. Cards sit on paper-2 #FFF2F0 with at least 2rem gap.
- A counter at the bottom right: "04 / 15" in label style that updates with the visible card.

Colours for this section
- Ground paper-2, chips rose and blush, captions ink-soft, lightbox backdrop wine #4A1428 at 92%, hearts rose.

GSAP interactions
1. Entrance: cards rise 40px and fade in with stagger 0.08, each starting from a slight rotation (alternating -3 and 3 degrees) that settles to 0.
2. Pinned horizontal travel on desktop as described. Each image also moves x -6% to 6% inside its frame for depth.
3. Tilt on hover (desktop): quickTo rotationX and rotationY up to 6 degrees based on the pointer position inside the card, with a moving light highlight.
4. Double-tap or double-click a photo: a large rose heart pops from the tap point (scale 0 to 1.2 to 1 with back.out(1.7), then floats up and fades), the card scales to 0.98 and back, and a small "hearts sent" counter increments.
5. Filter chips use Flip: capture the state of all cards, hide the ones that do not match, then Flip.from with duration 0.7, power3.inOut, absolute true, and fade-in for newcomers.
6. Shuffle button: Flip reorders the cards in a random order with stagger 0.03.
7. Lightbox: tap a photo to open with Flip into a full-screen view. Swipe left and right (Draggable on x) or use arrow keys to move between photos. Caption fades up. Tap the backdrop, swipe down or press Escape to close with Flip in reverse.
8. The counter digits roll with a short y tween when the visible card changes.

Accessibility
- Each photo has alt text from its caption. The lightbox is a dialog with a focus trap. With reduced motion, drop the pin and tilt, keep the native scroller, and fade instead of Flip.

Captions, together (replace brackets with real details)
1. "Us, unposed."
2. "The kind of laugh you cannot plan."
3. "My favourite place is next to you."
4. "[where this was taken]"
5. "Dressed up and still looking at you."
6. "Quiet days are the best days."
7. "You make every frame better."
8. "Proof that we are happy."
9. "Same smile, different day."
10. "My person, in my favourite photo."

Captions, Ayinke alone
1. "This one, Ayinke. This one."
2. "Effortless."
3. "The smile I fell for."
4. "Grace, as always."
5. "How I see you every day."
```

## Section 7 prompt: The letter

A sealed envelope she opens with a tap, then a long letter that lights up line by line as she reads. Photo needed: 1 portrait of Ayinke, calm and soft.

```text
Build the LETTER section.

Layout
- Label "A letter". Ground paper-2 #FFF2F0 with a lot of space.
- Closed state: a centred envelope (paper #FFFCFB, 1px gold hairline, 24px radius, soft shadow) with a rose wax seal showing the letter "A" in paper colour. Caption under it: "Tap the seal."
- Open state: a white letter card, max 36rem, padding 2.5rem, body text size 1.125rem with line-height 1.9. On desktop, Ayinke's portrait sits in a sticky column on the left (4:5, 28px radius). On mobile the portrait sits at the top of the letter, then the text.
- A 2px rose reading-progress line runs down the left edge of the letter.

Colours for this section
- Letter card #FFFFFF, text ink, unread text ink-soft at 40% opacity, highlight marker blush #F9C9D4, seal rose #E8506E with #C23A57 edge, signature gold.

GSAP interactions
1. Seal break: on tap the seal splits into two halves that rotate (plus 18 and minus 14 degrees), drop 90px and fade (0.8s, power2.in). A small burst of 8 blush flecks flies outward.
2. Flap: the envelope flap rotates with rotationX from 0 to -180 (transformPerspective 1200, 0.9s, power3.inOut). The letter then slides up out of the envelope (yPercent -60, 0.9s), scales to full width, and the envelope drops away and fades.
3. Reading light: split the letter into words. With ScrollTrigger scrub, each word moves from 40% opacity to 100% in sequence as it passes the centre of the viewport, so the text lights up as she reads.
4. Marker highlights: the phrases "amazing being", "perfect match", "great support" and "the way to my heart" get a blush background that sweeps in with background-size 0% to 100% when they reach the centre.
5. Portrait: slow zoom scale 1 to 1.08 with scrub, plus a gentle yPercent drift.
6. Reading line: scaleY from 0 to 1 scrubbed across the full letter.
7. Ending: the signature draws with a left-to-right mask wipe in gold, a small heart pulses once, and a text button "Read it again" scrolls back to the top of the letter over 1.2s.

Accessibility
- The seal is a button with aria-label "Open the letter". Provide a "Skip the envelope" link. With reduced motion, show the letter at once with full-opacity text.

Letter text (replace brackets with real details)
Ayinke mi,

I have started this letter many times tonight, and every time the words fall short of you. That is the truth I keep coming back to. I know how to design, and I know how to arrange things so they feel right, but I do not know how to arrange words so they hold what you mean to me. So I am going to be simple and honest.

Seven months ago, my life gained a new centre, and it was you. I did not plan for it. I did not know how much room I had been leaving for someone like you until you stepped into it as if it had always been yours. [a small detail of how it felt in the beginning]

You are an amazing being. I say it often because it is the closest I can get to the truth. You are gentle without being weak, strong without being hard, and generous in a way that asks for nothing back. You are the perfect match for me, not because we are the same, but because where I am rough, you are patient, and where I am unsure, you are certain about me.

You have been a great support in ways you may not even realise. You listened to my plans when they were still half-formed. You believed in my work before it had proof. You stayed steady on the days I was anything but. [a specific moment]. When I think about the person I am becoming, I see your fingerprints all over it.

You know the way to my heart. You always have. You find it in the way you say my name, in the way you check on me without making a fuss, in the small attentions nobody else would notice. I have never felt so understood, and I have never felt so safe being understood.

I want you to know what I see when I look at you. I see someone I admire. I see someone I trust. I see someone I can rest beside, and also someone who makes me want to rise. That combination is rare, and I know it.

I am not perfect, and I will not pretend to be. I will get things wrong. But I promise you this: I will keep learning you. I will keep showing up. I will keep choosing you, in the loud moments and the quiet ones, in the easy seasons and in the ones that test us.

Thank you for loving me the way you do. Thank you for your patience, your laughter, your care and your belief. Thank you for being exactly who you are.

Here is to seven months, to the months ahead, and to a love that keeps growing quietly and surely.

Always yours,
Odarafunmi Loves Ayinke ❤

P.S. Today, and every day: I love you.
```

## Section 8 prompt: Promises and finale

Seven lanterns for seven months, each holding one promise. Lighting all seven turns the page to night and unlocks the final heart, the closing message and a countdown to month eight. Photo needed: 1 favourite photo of the two of you.

```text
Build the PROMISES AND FINALE section.

Layout
- Label "Seven promises". Heading: "One lantern for every month." Sub-line: "Tap each one to light it."
- Seven paper lanterns hang from a thin gold line at staggered heights, spaced wide with lots of air between. Each lantern is an SVG: a rounded body with ribs, in paper-2 with a gold outline. A tracker reads "3 of 7 lit".
- A promise card sits below the lanterns and swaps to show the most recently lit promise.
- After all seven are lit, the section turns to wine #4A1428 and shows the finale: a large rose heart button (120px) labelled "Press the heart", then the closing message, the photo of the two of you in a circle, the signature, and a countdown.

Colours for this section
- Before: paper ground, lanterns paper-2 with gold outline.
- Lit lantern: gradient from blush #F9C9D4 to rose #E8506E with a soft glow rgba(232,80,110,0.45).
- Finale: ground wine #4A1428, text paper #FFFCFB, heart rose, signature gold.

GSAP interactions
1. Idle sway: each lantern rotates plus and minus 3 degrees around its top with random durations of 3 to 5 seconds (sine.inOut, yoyo, repeat -1).
2. Light a lantern: the body fills from blush to rose, a halo circle scales 0 to 2.4 and fades, the lantern scales 1 to 1.12 with back.out(1.7), and a small cluster of 6 sparks rises and fades. The tracker counter rolls up.
3. Promise card swap: the old text moves yPercent 0 to -20 and fades, the new one rises from 20 to 0, 0.5s power3.out.
4. When the seventh is lit: after a 0.6s pause the background tweens from paper to wine over 1.6s (power2.inOut), text colours tween to paper, lanterns lift 24px and begin to twinkle, and the finale heart scales in with elastic.out(1, 0.6).
5. Press the heart: a ring pulse expands from the heart, 30 hearts rise from the bottom of the screen on random paths (1.8 to 3s, power1.out), then the message lines fade up with stagger 0.2. The circular photo reveals with clip-path circle(0%) to circle(50%) over 1.4s, with a slow scale from 1.2 to 1.
6. The signature draws with a left-to-right mask wipe over 1.4s.
7. Countdown: a live count to the next anniversary, 2 January 2027, shown as days and hours with odometer digits. Label: "Until month eight."
8. "Replay from the start" text button scrolls to the top over 1.6s (power3.inOut).

Accessibility
- Lanterns are buttons with aria-label "Light promise [number] of 7". Provide a "Skip to the finale" link. With reduced motion, lighting is an instant colour change, the background changes with a simple fade, and hearts are replaced by a static glow.

The seven promises (add your own wording where you want to)
1. "I will listen first." Before I defend myself, before I answer, I will listen. I want you to feel heard every time, even when we disagree.
2. "I will show up." Not only on the special days. On the ordinary Tuesday, on the tired Sunday, on the day nobody is watching.
3. "I will be honest with you." Even when it is uncomfortable. You deserve the truth said kindly, and I will always choose that over a comfortable silence.
4. "I will protect your peace." Your calm matters to me. I will not add noise to your life, and I will do my part to keep what we have steady.
5. "I will celebrate you loudly." Your wins are my wins. I will cheer for you with my whole chest, in public and in private.
6. "I will keep growing." For me, for you and for us. I will work on my patience, my habits and my future, so you can be proud of the man beside you.
7. "I will keep choosing you." Today, tomorrow and on the days it would be easier not to. My choice has not changed, and it will not. [Add a promise in your own words if you like.]

Closing message
Happy seven months, my love.

Thank you for every message, every laugh, every quiet moment and every time you chose patience with me. You have made these seven months the best of my life, and I do not say that lightly.

I do not know everything the future holds. I know that I want you in it, and I know I will spend it showing you, in small ways and big ones, that you were the right choice. You are my best friend, my peace, my perfect match and my favourite person.

Here is to month eight, and every month after it. I will be right here, with my hand in yours.

Forever yours,
Odarafunmi Loves Ayinke ❤
```

## Build notes

**Order of work**

1. Build the shell first: CSS variables, font link, GSAP and ScrollTrigger registration, the reduced-motion switch and the scroll-progress hairline.
2. Paste the shared header plus Section 1, then check it on a phone width before moving on.
3. Add Sections 2 to 8 in order, one prompt at a time, testing each before the next.
4. Fill every bracketed slot, then drop in the photos.

**Stack**

- Plain HTML, CSS and JavaScript. GSAP 3.12.5 with ScrollTrigger, Flip and Draggable from cdnjs. Plus Jakarta Sans from Google Fonts.
- No framework, no paid GSAP plugins, no external image hosts. Photos are embedded or shipped beside the page.

**Contrast and legibility**

- Rose #E8506E on paper is about 3.5 to 1, which only suits large text, icons and fills.
- Small rose text such as labels uses rose-deep #C23A57, about 5 to 1.
- Body text is always ink #2B1B21 on paper.

**Performance**

- Photos as WebP with a long edge of 1600px, lazy loaded below the first screen.
- Call ScrollTrigger.refresh() after images load, and kill triggers on resize before rebuilding them.
- Reuse one confetti canvas and one heart pool across all sections.
- Pause ambient loops when their section is off screen.

**Quality checklist**

- Every message reads correctly with all animations switched off.
- Every tap target is at least 44px and works by touch, mouse and keyboard.
- Reduced motion shows content immediately and removes movement.
- Nothing scrolls sideways at 360px wide.
- No placeholder in square brackets remains in the final copy.
- The counter shows 7 months on 2 December 2026 and keeps counting.
