# Sudoku clear-board sidebar placement plan

## Goals

Move the destructive Clear board action away from Notes mode and into a separate right-sidebar section to reduce accidental activation.

Replace the native browser confirmation with an accessible, playful Karamel confirmation dialog.

## Test-driven implementation

1. Extend the component layout test to require Clear board inside the sidebar.
2. Confirm the structural test fails with the action beside the puzzle controls.
3. Add component tests for opening, cancelling, and confirming the Karamel dialog, including preservation of entries on cancel.
4. Move the button into its own labelled sidebar card and implement the modal with safe default focus and Escape cancellation.
5. Update feature documentation, format, and run the complete validation suite.

## Safety

- Physical separation reduces accidental clicks near the frequently used Notes mode control.
- Explicit confirmation remains mandatory, with “Keep my board” as the safely focused default.
- The action remains reachable by keyboard and touch and keeps its destructive visual treatment.
- Space continues to toggle Notes mode from grid cells without intercepting buttons inside the dialog.
