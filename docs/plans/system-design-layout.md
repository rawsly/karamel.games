# System design learning layout

## Scope

Hide Cloud Atlas homepage/navigation entry points while preserving its direct route. Introduce `/system-design` as a bilingual senior-developer learning workspace. This slice establishes layout and navigation, not finished technical lessons.

## Design

A topic rail covers load balancing, caching, designing a balancer, secrets, and DDoS. The reading workspace has a problem brief, an illustrative architecture, failure-mode/trade-off/operations sections, and clearly labeled future visual media. Topic URLs support refresh and browser history. No fake completion, fabricated company case studies, external video embeds, or new persistence.

## TDD and verification

1. Add failing integration tests for homepage replacement, topic navigation, fallback, and bilingual rendering.
2. Implement focused catalog/copy/page modules with responsive CSS and accessible links, headings, focus states, and reduced-motion support.
3. Preserve Cloud Atlas direct-route tests; update its former homepage journey.
4. Add browser coverage for navigation/history, language changes, and 320px layout.
5. Format the project; run unit tests, typecheck, lint, build, and relevant Playwright journeys. Inspect browser screenshots.
