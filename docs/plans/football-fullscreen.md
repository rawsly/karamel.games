# Fullscreen tactics workspace

Add a fullscreen button and Alt+Enter toggle for the board/sidebar layout.
Use the browser Fullscreen API so only that workspace is visible; keep a fixed
viewport fallback when fullscreen is unavailable or denied. Keep dialogs within
the fullscreen workspace, preserve board state, track browser Escape/external
fullscreen exit, and provide an exit button. Ignore the shortcut in editable
fields or open dialogs. Add English/Turkish controls and documentation.

Confirm failing UI tests for toggle and fallback, then browser coverage for
Alt+Enter, visible workspace only, preserved state and Escape. Run formatting,
unit tests, type checking, lint, build and football browser journeys.
