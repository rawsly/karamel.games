# Hangman CI repair

The solo and online PRs fail because homepage browser tests still expect seven experiences. Reproduced both failures locally before editing. Keep the existing layout, accessibility, and route-order assertions; include Hangman as the eighth experience.

Validate whole-project formatting, lint, type checking, unit tests, production build, browser journeys, and hosted production-container checks. Merge solo first, update the online branch against main, and merge only after its checks pass. Then create a dedicated rules-test branch with a documented case matrix for solo and online Hangman, including boundary and invalid-action coverage.
