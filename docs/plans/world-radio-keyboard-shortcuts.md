# World radio keyboard shortcuts plan

## Goal

Let listeners control playback, station selection, and volume without leaving the globe.

## Plan

1. Add an interaction test for Space playback toggling, Tab/Shift+Tab station switching, Arrow volume adjustment, and scroll prevention.
2. Add a focused keyboard handler that ignores modified keystrokes, key repeats, and text-entry/range controls.
3. Cycle within the currently visible station list and reuse the existing playback functions.
4. Add localized, visible shortcut guidance to the player.
5. Update feature documentation and run the full project quality suite.
6. Ensure rendered pages are unmounted between component tests so global keyboard listeners are always cleaned up.

## Acceptance criteria

- Space plays or pauses the selected station and does not scroll the page.
- If no station is selected, Space starts the first currently available station.
- Tab selects and plays the next visible station; Shift+Tab selects the previous one.
- Arrow Up and Arrow Down change volume in 5% steps, clamped between 0% and 100%.
- Shortcuts do not interfere while an input, select, textarea, or editable field has focus.
