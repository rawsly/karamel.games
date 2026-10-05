# Visible World Radio shortcuts

Move desktop shortcuts into the spare right column beneath the station list, with a labeled high-contrast card, keycaps, and readable action labels. Keep a compact version within the mobile player to avoid covering the globe. Bound the desktop station list so the guide and player remain separate at 720px height. Update English/Turkish copy and guidance. Use a failing desktop layout regression before implementation; verify narrow-screen layout, full tests, type checking, lint, formatting, and build.

Implemented on `codex/world-radio-visible-shortcuts`. The desktop guide regression failed before implementation and now passes, including station selection and country-retry state. Screenshots were inspected. Validation passed 146 unit/component tests, 15 browser journeys, type checking, lint, whole-project formatting, and production build. The existing non-blocking bundle-size warning remains. No deployment performed.
