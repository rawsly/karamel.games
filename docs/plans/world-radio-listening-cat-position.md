# World Radio listening cat position

## Goal

Place the listening Karamel inside the bottom-right player, above the station action buttons, so the listening state and its controls read as one compact unit.

## Plan

1. Add an end-to-end layout regression that requires Karamel to live inside the player and sit above the action buttons.
2. Move the animated listening cat into the player's right-hand action column.
3. Remove the separate floating host and status bubble.
4. Update the Worldwide Radio feature documentation.
5. Format the project and run the relevant unit, type, lint, build, and end-to-end checks.

## Acceptance criteria

- Listening Karamel is contained by the bottom-right now-playing card.
- Karamel appears directly above the station action buttons.
- The cat remains animated only while audio is actively playing.
- The player remains usable at narrow and desktop viewport sizes.
