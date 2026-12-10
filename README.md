# Roll For Init: Your First Shift

A solo office RPG inspired by [Earlio’s office-printer d20](https://www.tiktok.com/@earlioessen/video/7717426151261490463). Clock in, take ten incoming tickets, and earn a permanent badge (or don’t).

The game deals ten different incidents from a bank of **100 authored problems**. You can work the process, try a quick fix, or hand off cleanly. Roll an animated d20 to resolve each response. You get two calls to your shift lead for +3. The performance review is where you see points, trust, heat, and roll calculations. Three natural 1s end a new shift early unless a natural 20 clears the warnings first. A natural 20 also earns an extra call to Dev.

A shift code reproduces its ticket order, dice, and rules. New codes start with `P2-`; older 12-character codes retain their original rules. Your choices still change outcomes. The browser saves your choices and results on this device. The game does not need a database or server-side saves. Reduced-motion preferences skip the tumbling animation.

The service desk leads with the Printer Trial for new players, the saved ticket or roll result for returning players, and a suggested next assignment after a review. Full Shift, Daily Shift, and Friday at 4:57 save separately. Switch between them without losing your place. The desk shows unfinished shifts and lets you reopen today’s or this week’s review rather than replaying it by accident. Replacing unfinished work of the same type still asks first. Older saves carry forward automatically.

## Run it locally

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Run rule and content checks with `node --test`.

- `dist/shift-bank.mjs`: incident bank, grouped by desk.
- `dist/engine.mjs`: seeded shuffle, dice, scoring, and review.
- `dist/game.mjs`: guided flow, animated roll, browser save, and review UI.
- `dist/index.html` and `dist/style.css`: responsive service desk, including the sidebar, dashboard, and incident records.
- `dist/desk-status.mjs` and `dist/shift-saves.mjs`: progress, separate local saves, and migration from the original save.

The `dist/` folder can be served by any static web host.

## Dice and themes

The game calculates each face from the shift code before rendering it. The tray passes that face to the pinned, self-hosted Dice Box ThreeJS bundle using forced-result notation. A missing, mismatched or slow 3D result falls back to the game's authoritative number; reduced-motion players skip the roll. The visual theme is saved separately from the shift.

Five themes apply to the entire interface, including the tray, die body, edges, and numerals. See `dist/themes.mjs` for the color/material definitions. The Dice Box ThreeJS 0.0.12 browser bundle and the applicable Dice Box, Three.js and cannon-es notices are in `dist/vendor/`.

Rolls are saved and shown before animation starts. Touch devices use a lightweight Canvas 2D projection of the themed, numbered 3D die; desktop can still use the physics tray. Select **Use lightweight dice on all devices** in the Theme menu to opt into the lighter renderer. Reduced motion and rendering errors leave the written result and Next button available.

## Trials and sharing

- **Printer Trial** is one decision and one roll. The Daily Shift changes at midnight UTC; Friday at 4:57 is a three-ticket special that changes each Friday UTC.
- **Same Shift Challenge** links carry the seed and route. Receipt links optionally carry a nickname and move choices, so another player can reconstruct the same score, see where you differed, or add the receipt to a session scoreboard. Copy a scoreboard link to pass on the included, unverified results. There is no automatic score collection.
- Use **Share this ticket** or **Share my review** for a native share sheet or copyable link and a themed PNG. Ticket clips are vertical, captioned, and exported locally when the browser supports video recording; PNG export is the fallback.
- **What would you do?** polls are reply links rather than live polls. Open vote replies on the same shift to tally them in the current session. **Stream view** enlarges the roll and hides some navigation for recording.
- The main shift keeps its original 100 tickets. The three-ticket challenge builder draws from those same tickets. Existing links for retired packs still open.
- All sharing features run without a database. URLs are shareable data, not signed records. Game progress stays browser-local as before. The game does not collect analytics. Entry pages have static social metadata; private publishing may prevent third-party preview crawlers from seeing it.

## Play-test the dice

Turn on **Test rolls** at the bottom right and choose 1, 4, 10, 16, or 20. The number applies once to the next roll. The test shift is a temporary copy of an in-progress shift using the current rules, or a fresh test shift. It never updates your saved game or creates a shareable score. Turn the checkbox off to go back.
