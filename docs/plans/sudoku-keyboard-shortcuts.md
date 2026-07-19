# Sudoku keyboard shortcuts plan

## Goals

- Enter digits 1–9 into the selected editable cell from the keyboard.
- Use `N` to toggle Notes mode.
- Use Backspace or Delete to clear the selected editable cell.
- Make available shortcuts discoverable beside the controls.

## Test-driven implementation

1. Add component tests for digit entry, note toggling/note entry, and clearing through both supported keys.
2. Verify keyboard actions cannot change read-only clue cells.
3. Run the focused suite and confirm the shortcuts fail before implementation.
4. Add a scoped keyboard handler that reuses the existing entry and note state transitions.
5. Document the controls, format the project, and run the complete validation suite.

## Interaction safeguards

- Shortcuts act only while the Sudoku page receives the keyboard event.
- Modified key combinations are ignored so browser and operating-system commands keep working.
- Native editable elements are ignored.
- Number entry and clearing retain the same clue/completion guards as pointer controls.
