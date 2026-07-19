# Sudoku board-first layout plan

## Goals

- Move the browser-local finish count into the right sidebar.
- Move the completion progress meter into the right sidebar.
- Make the board the first major element below the title and subtitle.
- Align the board and its controls with the title's left edge.

## Test-driven implementation

1. Add a component structure test requiring the finish count and progress meter inside the complementary sidebar.
2. Extend the desktop browser journey to verify the board and title share the same left coordinate.
3. Run focused tests and confirm the old layout fails.
4. Simplify the main-column header, left-align the board/control stack, and add a compact status card at the top of the sidebar.
5. Update feature documentation, format the repository, and run all validation checks.

## Responsive behavior

- On large screens, status appears at the top of the sticky right sidebar.
- On smaller screens, the existing single-column flow places the sidebar status after the board controls.
- The finish counter remains explicitly browser-local and the progress bar retains its accessible value metadata.
