# Sudoku puzzle validation plan

## Goals

- Verify every curated puzzle has valid clue characters and no initial row, column, or box conflicts.
- Verify the provided solution is a complete valid Sudoku and respects every clue.
- Prove each puzzle is solvable and has exactly one solution.
- Keep these checks in the automated suite so future catalog additions cannot silently introduce invalid boards.

## Test-driven implementation

1. Add catalog-level tests that require every current easy, medium, and hard puzzle to pass structural, solution, solvability, and uniqueness validation.
2. Add negative tests for conflicting clues, a provided solution that disagrees with clues, and a puzzle with multiple solutions.
3. Run the focused tests and confirm the validator API is missing.
4. Implement a side-effect-free validator with a constraint-aware backtracking solver that stops after finding two solutions.
5. Update feature documentation, format the repository, and run the complete validation suite.

## Validation contract

- Puzzles and solutions must contain exactly 81 characters.
- Puzzle cells must be digits `0`–`9`; solutions must be digits `1`–`9`.
- Each solution row, column, and 3x3 box must contain `1`–`9` exactly once.
- Every non-zero clue must match the provided solution.
- Solver results are capped at two because only the distinction between zero, one, and multiple solutions is needed.
