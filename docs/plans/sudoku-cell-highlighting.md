# Sudoku cell sizing and number highlighting plan

## Goals

- Keep all 81 Sudoku cells the same size when pencil marks are displayed.
- Allow players to select both clues and entered numbers.
- Highlight every board cell containing the selected number.

## Test-driven implementation

1. Add a component test proving a fixed clue can be selected and all matching numbers receive the related-cell treatment.
2. Extend the Playwright Sudoku journey to compare a noted cell's dimensions with a neighboring cell.
3. Run the focused tests and confirm the new expectations fail.
4. Define nine constrained board rows, allow clue selection without allowing clue edits, and expose selected/related visual state consistently.
5. Update the Sudoku feature documentation, format the project, and run all quality checks.

## Accessibility and interaction

- Clues remain read-only but become focusable buttons so keyboard and pointer users can select them.
- The selected cell continues to use `aria-selected`; matching cells are described as related through their accessible label as well as color.
- Number entry remains guarded in the event handler, so selecting a clue cannot modify it.
