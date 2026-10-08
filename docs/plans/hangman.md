# Hangman implementation plan

Add a bilingual /hangman route and homepage card. Use curated category-labelled
English/Turkish words, six mistakes, repeated-letter reveals, duplicate handling,
win/loss locking, replay without immediate repeats, physical keyboard and touch.
Turkish alphabet and locale-aware case conversion preserve I/ı versus İ/i.
Use responsive styling, a progressive SVG, and accessible status announcements.
Changing language resets the round; progress stays in memory and is not logged.

## Verification

Confirm failing domain and component tests before implementation. Cover wins,
losses, invalid/duplicate guesses, Turkish letters, replay and discovery.
Add browser journeys and mobile overflow coverage. Format the entire project,
then run unit tests, type checking, lint, build and focused Playwright tests.
Keep unrelated Pati Picasso changes in the original checkout untouched.
