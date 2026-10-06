# Football team search popup and visible player names

## Scope

Work on codex/football-search-ui and preserve existing board, homepage and
persistent-cache work. Replace inline team search with an accessible native dialog
opened independently from Home/Away panels. Search after a 600 ms typing pause
and at least three characters. Enter can search immediately. Cancel pending timers
and requests on query changes, dialog close, squad selection and unmount; ignore
obsolete results. Deduplicate identical searches within the popup session.
Retain saved-team-first lookup and explicit wider provider search, retries,
provider attribution, freshness warnings and manual board editing.

Use native dialog keyboard containment, Escape dismissal and focus restoration.
Results are ordinary accessible buttons, with loading/empty/error feedback.
Close only after successful squad selection. Preserve board state on cancel or
failure. Support Turkish and English and a scrollable mobile layout.

Display entered/assigned player names below numbered markers with compact
high-contrast labels. Keep full names in accessible labels and titles; visually
truncate long names without extending beyond the pitch or blocking other markers.
Preserve movement, selection, formations, touch gestures and team independence.

## TDD and verification

Add failing tests for debounced typing, obsolete request cancellation, modal
close behavior and visible board names. Update browser journeys to open the popup
and verify automatic search, keyboard dismissal/focus restoration, assigned names,
stale data and mobile overflow. Implement the smallest correct change, refactor,
format the entire project and run unit tests, browser tests, typecheck, lint and
production build. Inspect browser screenshots at desktop/mobile sizes.
Update bilingual feature documentation. No provider migration, deployment or
networking expansion in this slice.
