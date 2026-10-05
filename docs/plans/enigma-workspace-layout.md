# Enigma workspace layout plan

## Stylesheet repair

The existing development server serves the component stylesheet as an empty CSS module, including after reload. Add a browser regression checking the rendered machine background and workspace grid against that server first. Import the machine CSS from the main CSS entry so the page styles share its compilation lifecycle. Verify the existing browser, fresh development server and production build, then run the required checks.

Replace the long vertical Enigma page with a viewport-height workspace. On desktop, keep the machine and conversation side by side with independent scrolling, a compact page header and expandable help/privacy text. Remove the site footer on this route and constrain only this route's app shell; preserve the shared header/language selector in regular mode.

Provide an explicit Full screen / Exit full screen button. Use the browser Fullscreen API where available and fall back to a fixed viewport workspace if unavailable/rejected. Restore page mode on Escape, native fullscreen exit and route unmount. Focus the exit control on entry and restore the entry control on exit. Keep machine settings, draft and socket connection mounted when changing layout.

At narrow widths, use Machine / Chat panel buttons with message count and keep the inactive panel mounted but hidden. Switching to chat follows the newest message. Independent panel scroll keeps the chat header visible and stops the machine from pushing messages below the page. Respect keyboard focus and reduced motion. Do not change transport or encryption behavior.

TDD: fail first on layout toggle/panel switching and draft preservation; add browser geometry checks at desktop and 320px, fullscreen/Escape behavior and real two-user messages visible after scrolling the machine. Run formatter, full unit suite, typecheck, lint, build and browser suite. Document layout controls in the existing bilingual feature guide.
