# Sudoku access point implementation plan

## Goal

Make the existing daily Karamel Sudoku implementation discoverable and playable through the shared arcade interface.

## Scope

1. Add an accessible Sudoku game card to the homepage.
2. Add the `/sudoku` application route.
3. Make the shared header's primary play action open Sudoku, the newest game.
4. Preserve The Password Game card and route.
5. Update the visible game count.
6. Document the daily Sudoku behavior and browser-only persistence boundary.

## Test-driven sequence

1. Extend the rendered application test to expect a “Play Karamel Sudoku” link on the homepage.
2. Add a route test that opens `/sudoku` and expects the daily board, difficulty, progress, and navigation back to the arcade.
3. Run those tests and confirm they fail because the card and route do not exist.
4. Implement the smallest routing and homepage changes that satisfy the tests.
5. Add an end-to-end discovery assertion for the new card and route.
6. Refactor and format after the tests pass.

## Verification

- `npm run format`
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e`
