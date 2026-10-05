# World Radio station search

Add an accessible search dialog opened by `/` or a visible Search stations button. Clarify that `[` and `]` change stations. Search loaded worldwide and current-country stations by name, country, region, and known city, without extra network requests or query persistence. Deduplicate by station ID. Selection uses the existing playback flow. Escape closes, focus stays inside and returns to the opener; typing in editable fields never invokes background shortcuts.

Use red/green component tests for opening, filtering, selection, empty results, Escape, and editable-field shortcuts, plus a browser journey for focus containment. Format the project, run tests, type checking, lint, build, and browser suites. Preserve the existing uncommitted globe improvements and user-modified lockfile.

Implemented on `codex/world-radio-search`. Two new component regressions failed before implementation, then passed. A browser focus-containment regression exposed a Tab gap and passed after explicit wrapping was added. Validation passed 146 unit/component tests, 14 standard browser journeys, and 10 production Docker browser tests, plus type checking, lint, whole-project formatting, build, and container smoke checks. The existing non-blocking radio bundle-size warning remains. No deployment performed.
