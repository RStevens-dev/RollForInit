# Accessibility target

No Experience Preferred targets [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). This is not a conformance claim. See [issue #32](https://github.com/RStevens-dev/RollForInit/issues/32) for the open audit.

## Playing without relying on art or motion

- Use **Skip to game** to go straight to the ticket. Tab to a response and press Enter to select it. The selected response is marked in text.
- A roll immediately makes its written result available and moves focus to that heading. The die, glow, and stamp are decorations, not the only way to get the result. The warning gives the actual probation count in text.
- In **Preferences**, turn off roll animation or choose simpler dice graphics. The game also honors the system’s reduced-motion setting. Settings don’t change the seeded result.
- Share dialogs provide a readable text version of the card and a labeled field for copying the link.

## Evidence from the second pass

| WCAG criteria | Tested or changed | Still needed |
| --- | --- | --- |
| 1.4.1 Use of Color, 1.4.3 Contrast, 1.4.11 Non-text Contrast | Text labels for selection and strikes. Automated palette checks cover all three CRT text palettes (4.5:1), choice indicator colors (3:1), and die digits against their outline (4.5:1). | Sample actual rendered states, including focused controls, all die textures, receipts, and forced colors. |
| 1.4.4 Resize Text, 1.4.10 Reflow, 1.4.12 Text Spacing | Chromium: reviewed a 320 CSS pixel frame with 200% root font and enlarged line, letter, word and paragraph spacing. The overview, ticket, results, share dialog and review used the available width without horizontal scrolling; text and controls remained reachable. The test dock no longer floats over narrow layouts. | Check native browser zoom at 200% and 400%, separately and at more starting sizes. The frame test is not native zoom or a real phone. |
| 2.1.1 Keyboard, 2.4.1 Bypass Blocks, 2.4.3 Focus Order, 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum) | Chromium: resumed a saved ticket by keyboard, selected and rolled, resumed the written result after reload, finished the shift, opened an exact challenge, used the forced-roll controls and returned from Preferences and share dialogs. Narrow-fit and desktop CRT focus checked. | Repeat with assistive technology, different zoom levels and short landscape screens. Check all paths and modes, not just the sampled shift. |
| 3.3.1 Error Identification, 3.3.3 Error Suggestion, 4.1.2 Name, Role, Value, 4.1.3 Status Messages | Invalid replay codes and links identify the field and provide instructions. Ctrl/Cmd-free keyboard paths and dialog names checked in Chromium. Share/recording status updates remain in the originating dialog. | Confirm spoken order, focus and status in NVDA and VoiceOver. |

Also check a fresh trial, failed and early-ended shifts, all Preferences and keepsake states, imported comparisons, mobile Safari and Chrome on a physical iPhone, and the exported images and video. Do not mark the full audit complete from automated tests or a single browser run.
