# No Experience Preferred

**Ten tickets. One d20. Try to get hired.** Take the one-roll trial, then work a full shift and find out if Dev signs off on a permanent badge.

The game deals ten different incidents from a bank of **100 authored problems**. Some full shifts swap one incident for an out-of-scope ticket: a goose in reception, a disputed mug, or another problem that absolutely should not belong to IT. Your response comes back a few tickets later. A ten-ticket shift’s final briefing and review also call out one earlier decision. You can work the process, try a quick fix, or hand off cleanly. Roll an animated d20 to resolve each response. You get two calls to your shift lead for +3. The progress bar counts attempts; the separate closed count tracks fixes. A failed or handed-off ticket stays open in the shift log, and the queue moves on. The performance review puts the verdict and the next assignment first. Open Score breakdown for points, trust and heat, or Ticket record for roll calculations. Three natural 1s end a new shift early unless a natural 20 clears the warnings first. A natural 20 also earns an extra call to Dev.

A shift code reproduces its ticket order, dice, and rules. New Full Shift codes start with `P6-`. Follow-ups can carry over from earlier shifts. Use an exact replay link to share that starting queue; a bare P6 code starts with an empty desk. `P5-`, `P4-`, `P3-`, `P2-` and unprefixed codes still repeat their original routes and rules. Your choices still change outcomes. The browser saves your choices and results on this device. The game does not need a database or server-side saves. Reduced-motion preferences skip the tumbling animation.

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

The 100 original tickets can each open a case. **100** cases reach chapter two, **50** reach three, **25** reach four, **12** reach five, **6** reach six, and **3** reach seven. There are **196 playable follow-ups**. In P5 and P6, a potential follow-up waits for at least two other tickets. An eligible draw starts at 8%, rises 10 percentage points on each miss (up to 68%), and resets when a follow-up is dealt, regardless of the die result. Up to eight unfinished cases carry into future Full Shifts on this browser, even on another day. Existing cases get priority when the queue is full. A trial, scheduled shift, test session, or shared replay does not change your local queue. A linked briefing names what you did earlier and what that decision left for the next person. Every chapter has its own problem, choices, and roll; the full shift is still ten tickets.

Try `P4-00000000007D` for the reply-all case. It replays the original P4 pacing. The separate wild-ticket callback still has its own place in the shift.

## Dice and themes

The game saves the roll before the die moves. The result ticket runs a short 3D tumble into a numbered landing and a stamped outcome. A natural 1 earns a crooked HR stamp; a natural 20 wipes away pending marks and files a clean record. The same numbered mesh renders on desktop and phone without WebGL. All five color themes style the dice and the tray.

You can read the result and take the next ticket without waiting. **Skip roll animation** in Preferences (or your system’s reduced-motion setting) shows the filed result immediately. **Use simpler dice graphics** reduces detail without turning off the roll. Older source distributions used Dice Box; its bundled third-party notices are retained in `dist/vendor/`.

## Trials and sharing

- **Trial Shift** is one decision and one roll, followed by Dev’s pitch for the full shift. Dev reacts to what happened and remembers it in the opening briefing of your first full shift. That personal callback stays in your save, not in a challenge you send to a friend. First-time players get one surprise ticket from a pool of 13, including the original printer problem. Returning players resume their saved work rather than being offered another trial. Detailed results and an exact replay link are in the trial receipt. The full-shift bank is separate. The Daily Shift changes at midnight UTC; Friday at 4:57 is a three-ticket special that changes each Friday UTC.
- **Visitor Badge.** Finish the interview on any roll to earn this unique badge. Once you leave the result, the trial offer is gone. The badge takes one of the six desk slots. In a personal Full Shift, select it for a one-time +2 on an ordinary roll. Natural 1s and 20s don’t spend the bonus. If your desk is already full, choose what to replace in Desk or leave the badge waiting. Reception calls it back after 15 attempted tickets in personal Full Shifts, win or lose; shared replays and test rolls do not count. The return receipt stays in this browser.
- **Same Shift Challenge** links carry the seed and route. Receipt links optionally carry a nickname and move choices, so another player can reconstruct the same score, see where you differed, or add the receipt to a session scoreboard. Copy a scoreboard link to pass on the included, unverified results. There is no automatic score collection.
- Use **Share this ticket**, **Share my review**, or **Share my badge** to preview the image before you share. **Copy link** copies the URL; **Share link…** opens a native share sheet when available. **Save image** downloads the preview as a PNG. More options include optional nicknames, manual link copying and a ticket video on supported browsers. Friends opening a review link see the shared result before deciding whether to play the same shift.
- **What would you do?** polls are reply links rather than live polls. Open vote replies on the same shift to tally them in the current session. **Stream view** enlarges the roll and hides some navigation for recording.
- The core bank stays at 100 tickets. The three-ticket challenge builder draws from that bank; out-of-scope tickets only appear in new Full Shifts. Existing links for retired packs still open.
- All sharing features run without a database. URLs are shareable data, not signed records. Game progress stays browser-local as before. The game does not collect analytics. Entry pages have static social metadata; private publishing may prevent third-party preview crawlers from seeing it.

## Play-test the dice

On an active ticket, click the ticket number and choose **Copy repro** to send a reproducible bug report. It includes this shift’s game state and appearance settings, not account information or other saves. In QA tools, paste the code under **Copy or load a ticket repro** to open it in a sandbox. Paste the code as text, not into the **Replay a shift** dialog.

Click the ticket number and enter the QA desk code in the **Ticket menu**. **QA tools** can force the next roll to 1, 4, 10, 16, or 20, undo the last test roll, start a fresh test shift, and open the Content Library or the current ticket’s record. **Scenario presets** reproduce the Visitor Badge return, Galaxy unlock, two-warning probation and a full desk. **Browse and play tickets** searches the Content Library and can set the prior outcome for a linked case. **Set up a desk item** stages its perk, sacrifice, or catch. **Last roll breakdown** shows the actual modifiers used. Ticket diagnostics provides a copyable report. **Exit QA and restore game** returns to the original shift. The code only hides local tools; it is not authentication. Test runs don’t grant rewards, write progress, or create shareable scores.

## Credits

The original printer scenario was inspired by [Earlio’s office-printer d20](https://www.tiktok.com/@earlioessen/video/7717426151261490463). The game was previously titled Roll For Init; existing links and browser saves are compatible.
