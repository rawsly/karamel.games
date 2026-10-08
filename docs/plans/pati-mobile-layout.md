# Pati Picasso mobile layout

Improve screens up to 640px without changing game rules or relay messages.

- Add breathing room between public studio refresh controls and filters.
- Make shared studio settings an accessible disclosure, initially closed on mobile and open on desktop.
- During another player's drawing turn, remove disabled mobile tools and dock a compact guessing corner at the bottom. Reserve space so content can scroll clear of it; keep the canvas aspect ratio and safe-area padding.
- Place chat before the roster on mobile in other phases as well.

Verification: first demonstrate failing disclosure and mobile browser assertions; implement the layout, then check keyboard disclosure, narrow-screen overflow, canvas and input visibility together, guess submission, drawer tools, and desktop settings. Run all unit tests, relevant multiplayer browser tests, type checking, lint, full-project formatting and production build.
