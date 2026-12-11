# No Experience Preferred

**Ten tickets. One d20. Try to get hired.** Take the one-roll trial, then work a full shift and find out if Dev signs off on a permanent badge.

The game deals ten different incidents from a bank of **100 authored problems**. Some full shifts swap one incident for an out-of-scope ticket: a goose in reception, a disputed mug, or another problem that absolutely should not belong to IT. Your response comes back a few tickets later. A ten-ticket shift’s final briefing and review also call out one earlier decision. You can work the process, try a quick fix, or hand off cleanly. Roll an animated d20 to resolve each response. You get two calls to your shift lead for +3. The progress bar counts attempts; the separate closed count tracks fixes. A failed or handed-off ticket stays open in the shift log, and the queue moves on. The performance review is where you see points, trust, heat, and roll calculations. Three natural 1s end a new shift early unless a natural 20 clears the warnings first. A natural 20 also earns an extra call to Dev.

A shift code reproduces its ticket order, dice, and rules. New Full Shift codes start with `P4-`. These deal one continuing case across two to seven real tickets, with at least two standalone incidents in every ten-ticket queue. Some also get a wild non-IT interrupt. `P3-`, `P2-` and unprefixed codes still repeat their original routes and rules. Your choices still change outcomes. The browser saves your choices and results on this device. The game does not need a database or server-side saves. Reduced-motion preferences skip the tumbling animation.

Fresh Trial, Full, and Daily shifts get writing for the weekday and part of day on your device. The setting stays fixed as you play; a Same Shift link carries it without sharing your timezone or exact time. Friday at 4:57 keeps its named time. Plain shift codes reproduce the queue and rolls, not the time flavor.

The service desk leads with an IT Support Trainee job listing and a one-roll trial for new players, the saved ticket or roll result for returning players, and a suggested next assignment after a review. Full Shift, Daily Shift, and Friday at 4:57 save separately. Switch between them without losing your place. The desk shows unfinished shifts and lets you reopen today’s or this week’s review rather than replaying it by accident. Replacing unfinished work of the same type still asks first. Older saves carry forward automatically.

## Run it locally

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Run rule and content checks with `node --test`.

- `dist/shift-bank.mjs`: original incident bank, grouped by desk.
- `catalog/chains-v1.json`: P4 case chapters with stable IDs and predecessor links. Run `node scripts/compile-chains.mjs` to validate and rebuild the static module; CI can run `node scripts/compile-chains.mjs --check && node --test`. Keep a released edition’s IDs, order, and chapter counts stable; version a future route-changing catalog rather than rewriting old seeds.
- `dist/engine.mjs`: seeded shuffle, dice, scoring, and review.
- `dist/game.mjs`: guided flow, animated roll, browser save, and review UI.
- `dist/index.html` and `dist/style.css`: responsive service desk, including the sidebar, dashboard, and incident records.
- `dist/desk-status.mjs` and `dist/shift-saves.mjs`: progress, separate local saves, and migration from the original save.

The `dist/` folder can be served by any static web host.

## Continuing cases

The 100 original tickets can each open a case. **100** cases reach chapter two, **50** reach three, **25** reach four, **12** reach five, **6** reach six, and **3** reach seven. There are **196 playable follow-ups**. Some arrive immediately; others leave one or two ordinary tickets between chapters. A linked briefing names what you did earlier and what that decision left for the next person. Every chapter has its own problem, choices, and roll; the full shift is still ten tickets.

Try `P4-00000000007D` for the reply-all case. The separate wild-ticket callback still has its own place in the shift.

## Deploy to Cloudflare

Create or select the **no-experience-preferred** Worker and connect this repository in **Workers & Pages → Settings → Builds**. Authorize only this repository. The Worker name in the dashboard must match `name` in `wrangler.json`; if yours already has a different name, change that one field before deploying.

| Workers Builds setting | Value |
| --- | --- |
| Production branch | `main` |
| Path / root directory | `/` (or leave blank for the repo root) |
| Build command | `npm run check` |
| Deploy command | `npx wrangler deploy` |
| Preview builds | Off until the first deploy succeeds; optional after that |

`npm run check` validates the compiled ticket catalog and runs the game tests. Wrangler uploads only `dist/`; it does not use a Worker script, database, or storage binding. The source catalog stays in the repo. Do not put an admin editor or secrets in `dist/`. The game Worker can be public; put any future editor on a separate authenticated Worker.

After the first deploy, open the new address while signed out and check the home page, `/trial/`, and a shared challenge. Saved games in the old site's browser storage do not automatically follow a change of hostname. Once the final public URL is chosen, update the social-preview image URL in the three HTML entry pages.

See [Cloudflare Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [static assets configuration](https://developers.cloudflare.com/workers/static-assets/binding/).

## Dice and themes

The game saves the roll before the die moves. The result ticket runs a short 3D tumble into a numbered landing and a stamped outcome. A natural 1 earns a crooked HR stamp; a natural 20 wipes away pending marks and files a clean record. The same numbered mesh renders on desktop and phone without WebGL. All five color themes style the dice and the tray.

You can read the result and take the next ticket without waiting. **Skip roll animation** in Preferences (or your system’s reduced-motion setting) shows the filed result immediately. **Use simpler dice graphics** reduces detail without turning off the roll. Older source distributions used Dice Box; its bundled third-party notices are retained in `dist/vendor/`.

## Trials and sharing

- **Trial Shift** is one decision and one roll, followed by Dev’s pitch for the full shift. Dev reacts to what happened and remembers it in the opening briefing of your first full shift. That personal callback stays in your save, not in a challenge you send to a friend. First-time players get one surprise ticket from a pool of 13, including the original printer problem. Returning players resume their saved work rather than being offered another trial. Detailed results and an exact replay link are in the trial receipt. The full-shift bank is separate. The Daily Shift changes at midnight UTC; Friday at 4:57 is a three-ticket special that changes each Friday UTC.
- **Same Shift Challenge** links carry the seed and route. Receipt links optionally carry a nickname and move choices, so another player can reconstruct the same score, see where you differed, or add the receipt to a session scoreboard. Copy a scoreboard link to pass on the included, unverified results. There is no automatic score collection.
- Use **Share this ticket** or **Share my review** for a native share sheet or copyable link and a themed PNG. Ticket clips are vertical, captioned, and exported locally when the browser supports video recording; PNG export is the fallback.
- **What would you do?** polls are reply links rather than live polls. Open vote replies on the same shift to tally them in the current session. **Stream view** enlarges the roll and hides some navigation for recording.
- The core bank stays at 100 tickets. The three-ticket challenge builder draws from that bank; out-of-scope tickets only appear in new Full Shifts. Existing links for retired packs still open.
- All sharing features run without a database. URLs are shareable data, not signed records. Game progress stays browser-local as before. The game does not collect analytics. Entry pages have static social metadata; private publishing may prevent third-party preview crawlers from seeing it.

## Play-test the dice

Turn on **Test rolls** at the bottom right and choose 1, 4, 10, 16, or 20. The number applies once to the next roll. The test shift is a temporary copy of an in-progress shift using the current rules, or a fresh test shift. It never updates your saved game or creates a shareable score. Turn the checkbox off to go back.

## Credits

The original printer scenario was inspired by [Earlio’s office-printer d20](https://www.tiktok.com/@earlioessen/video/7717426151261490463). The game was previously titled Roll For Init; existing links and browser saves are compatible.
