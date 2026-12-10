# Roll For Init: Your First Shift

A solo office RPG inspired by [Earlio’s office-printer d20](https://www.tiktok.com/@earlioessen/video/7717426151261490463). Clock in, take ten incoming tickets, and earn a permanent badge (or don’t).

The game deals ten different incidents from a bank of **100 authored problems**. You can work the process, try a quick fix, or hand off cleanly. Roll an animated d20 to resolve each response. You get two calls to your shift lead for +3. The probation review weighs points, trust, and heat.

A 12-character shift code reproduces the ticket order and die results. Your choices still change outcomes. The browser saves your current shift after each roll; no databases, accounts, or server-side game state are needed. Reduced-motion preferences skip the tumbling animation.

## Run it locally

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Run rule and content checks with `node --test`.

- `dist/shift-bank.mjs`: incident bank, grouped by desk.
- `dist/engine.mjs`: seeded shuffle, dice, scoring, and review.
- `dist/game.mjs`: guided flow, animated roll, browser save, and review UI.
- `dist/index.html` and `dist/style.css`: responsive layout and artwork.

The `dist/` folder can be served by any static web host.

## Dice and themes

The game calculates each face from the shift code before rendering it. The tray passes that face to the pinned, self-hosted Dice Box ThreeJS bundle using forced-result notation. A missing, mismatched or slow 3D result falls back to the game's authoritative number; reduced-motion players skip the roll. The visual theme is saved separately from the shift.

Five themes apply to the entire interface, including the tray, die body, edges, and numerals. See `dist/themes.mjs` for the color/material definitions. The Dice Box ThreeJS 0.0.12 browser bundle and the applicable Dice Box, Three.js and cannon-es notices are in `dist/vendor/`.

Rolls are saved and shown before animation starts. Touch devices use a lightweight Canvas 2D projection of the themed, numbered 3D die; desktop can still use the physics tray. Select **Use lightweight dice on all devices** in the Theme menu to opt into the lighter renderer. Reduced motion and rendering errors leave the written result and Next button available.
