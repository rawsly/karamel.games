# Karamel Sudoku

Karamel Sudoku is the arcade's second game and is available at `/sudoku`. The homepage presents it as the current daily game, while The Password Game remains available as a separate game card.

## Daily puzzle

The local calendar date deterministically selects an easy, medium, or hard Sudoku puzzle. Everyone using the same application date receives the same puzzle, and the selection changes when the local date changes.

The initial implementation includes a curated puzzle for each difficulty. Adding more validated puzzle-and-solution pairs will increase daily variety without changing saved-game behavior.

## Puzzle validity

Every catalog entry is automatically checked for valid clue characters, non-conflicting initial clues, a complete valid provided solution, agreement between clues and the provided solution, solvability, and exactly one answer. The constraint-aware solver stops after finding two solutions because that is sufficient to reject ambiguous puzzles.

This validation uncovered and corrected an invalid stored answer key for the Hard puzzle. All current Easy, Medium, and Hard puzzles now have exactly one valid solution. Future catalog additions must pass the same tests.

## Progress and Karamel

- The enlarged puzzle board is the dominant, left-aligned element beneath the title. Browser-local finishes and the progress meter live in a compact right-sidebar status card.
- Progress counts correctly completed player squares, not fixed clues or incorrect guesses.
- Karamel's mood changes at 25%, 50%, 75%, and 100% completion.
- Entering a number produces a fish-snack animation.
- Entries that conflict with the same number in their row, column, or 3x3 box are visibly identified and announced. A legal entry is not marked red merely because it differs from the curated solution path.
- Completing every playable square opens Karamel's celebration dialog.

## Shadow numbers

Players can toggle Notes mode below the number pad and add multiple small pencil marks to an empty square. Selecting an existing note removes it. Notes are sorted, saved with the daily game, and cleared from a square when a final number or hint is entered there.

The board uses nine explicitly constrained rows, so displaying pencil marks cannot change a cell's dimensions.

## Number highlighting

Selecting any numbered cell—including a read-only clue—highlights every other cell containing the same number. Clues remain protected from editing, while their selectable state makes number scanning available to pointer and keyboard users.

## Keyboard shortcuts

After selecting an editable cell, players can use number keys `1`–`9` instead of the on-screen number pad, and `C` clears the selected cell. Space toggles Notes mode globally anywhere on the Sudoku page and suppresses page scrolling even when the board is not focused. The shortcut pauses while the clear-board confirmation is open so its buttons retain normal keyboard behavior. Modified shortcuts and events originating from editable form controls are ignored so standard browser and operating-system commands remain available. A compact shortcut guide is shown below the number controls.

## Completed digits

When all nine correct solution positions for a digit have been filled, that digit disappears from the number pad. Original clues count toward completion, while duplicates and guesses do not. An inert placeholder preserves the pad layout as controls disappear; replacing one of those values causes its number control to return.

## Clearing the board

The Clear board button lives in a separate Board controls card in the right sidebar, away from frequently used puzzle controls. It opens a playful Karamel confirmation dialog before removing anything, with safe default focus on “Keep my board” and Escape support. Accepting restores every editable square to empty and removes all pencil marks while preserving original clues, remaining hints, and browser finish history. Cancelling leaves both React state and persisted browser state unchanged.

## Hints

Each daily game provides three hints. A hint requires two explicit actions: feed Karamel, then use the unlocked hint. Feeding triggers a visible Karamel eating animation and status update. The hint randomly selects from every empty or unresolved playable square, fills it, and consumes one daily hint.

## Browser persistence

Game entries, shadow notes, remaining hints, and completion state are saved under a date-specific `localStorage` key. A returning player on the same browser resumes that day's state. The displayed daily finish count is also browser-local; it is deliberately labelled “finishes on this browser” because the application has no registration or shared backend.

## Accessibility and motion

The board uses grid and gridcell semantics, exposes row and column coordinates, announces notes and conflicting values, marks selected squares, and supplies a named progress bar and number pad. Focused cells use an inset four-sided ring that remains visible at every board edge. Notes mode exposes its pressed state. Feeding has a live status message, and motion-specific effects stop when the operating system requests reduced motion.
