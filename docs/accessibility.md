# Accessibility target

No Experience Preferred targets [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). That is a target, not a conformance claim.

## Checks in the current release

- Test the core flow without a mouse: open a shift, select a response, roll, read the result, use the next action, and open and close Preferences and the desk collection.
- The die is not the only way to read a result. The result heading states the number and outcome; the live status announces the result. Turning animation off never stops play.
- All three desk text palettes are tested against the 4.5:1 normal-text target. Die digits use a solid keyline over the textured faces. Status uses text, not color alone.
- Primary game and dialog buttons have 44 CSS pixel minimum height. Focus is outlined, scroll containers have focus padding, and modals return focus to the initiating area or a visible fallback.
- Turn off die motion or texture rendering in Preferences. The game honors the operating system’s reduced-motion preference.

## Still to verify for a conformance claim

Run the complete criterion checklist on the public site, including 200% text resizing and 400% browser zoom, forced colors, screen reader reading and focus order with NVDA and VoiceOver, physical iPhone Safari and Chrome, and the share and replay workflows. Check downloaded/share graphics separately; a screenshot or an automated contrast test is not a full audit.
