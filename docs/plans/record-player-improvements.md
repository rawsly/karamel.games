# Record room improvements

Continue on `codex/interactive-record-player`, preserving the current uncommitted feature.

1. Match World Radio shortcut behavior: Space play/pause, left/right previous/next, up/down volume by 5%, `/` collection search; modifiers, repeated keys, editable fields and native button/link controls retain their behavior. Show bilingual shortcut hints in the player.
2. Remove optional native fullscreen UI and code; keep the viewport-filling modal and Escape/back behavior.
3. Expand to 20 distinct recordings. Verify recording reuse permission, preserve source/license/artist credits, keep exact local audio copies, derive counts from catalog length, and bound the queue so controls and credits remain reachable.
4. Provide a searchable gallery and player queue for the larger catalog. Filter without disrupting playback; next/previous follow the collection order.
5. Visitor additions: clarify private local files versus remote links versus shared submissions. A browser-only local file option is the preferred first step: no server uploads, temporary object URLs, clear session scope and cleanup. Do not add persistent/shared storage without a selected scope.
6. TDD: add failing tests for shortcuts, native-control exclusion, no fullscreen button, count/search and any selected import behavior, then implement. Add browser coverage for full catalog playback and desktop/mobile journeys.
7. Update EN/TR docs and exact music provenance. Format the entire project, run tests, lint, type checking, production build and targeted browser checks, inspect screenshots.

The user selected private local audio files. Implement session-only imports, removal, format/size/count validation, and object URL revocation on removal/navigation. Do not send files or filenames to a server.
