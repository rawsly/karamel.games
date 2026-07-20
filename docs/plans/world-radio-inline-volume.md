# World Radio inline volume control

## Goal

Place the volume slider in the same row as the play and stop buttons, without showing a redundant visible volume label.

## Plan

1. Add an end-to-end regression for the shared action and volume row and the hidden visual label.
2. Move the accessible volume input beside the playback buttons.
3. Preserve the percentage readout and screen-reader label while removing the visible label text.
4. Update the Worldwide Radio feature documentation.
5. Format and run the full project validation suite.

## Acceptance criteria

- Play, stop, and volume controls share one horizontal row.
- “Volume” / “Ses seviyesi” is not rendered as visible text.
- The slider retains its accessible name and existing functionality.
- The compact player remains contained on narrow screens.
