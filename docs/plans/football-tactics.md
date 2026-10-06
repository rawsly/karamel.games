# Football tactics: first playable board

## First slice

Build a bilingual `/football-tactics` page and homepage discovery card. The first
version is a manual tactics board, with a marked pitch, two editable teams of
eleven, and five preset formations (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2).
Allow hiding the opposition for a one-team board. Players move with mouse/touch,
arrow keys, or accessible position sliders. Player names can be edited. Changing
a formation resets that team's positions and retains names. A reset restores the
current formations. Explain that this prototype does not predict match results
and changes last only while the page remains open.

## Data boundary and next slice

Use numbered placeholders in this version; do not present invented or cached
rosters as current. Live squad fetching needs a selected provider, credentials,
coverage checks (including the user's leagues), attribution/licensing review,
server-side token handling, caching, rate limits, and visible retrieval timestamps.
Keep player identities separate from board coordinates for future squad mapping.

Official sources inspected on 2026-10-06:

- [football-data.org team resource](https://docs.football-data.org/general/v4/team.html)
  exposes squads via authenticated requests.
- [API-Football squad endpoint](https://www.api-football.com/news/post/football-players-squads)
  describes current team squads.

No API key is requested or stored in the client, and no external data calls are
introduced in this slice. No match engine, networking, roster freshness claims,
or persistent tactical storage are included.

## TDD and validation

1. Add failing domain tests for eleven-player presets, mirrored opposing teams,
   bounded movement, team isolation, and identity preservation.
2. Implement the pure formation/position model and confirm green.
3. Add failing UI tests for presets, renaming, keyboard movement, and hiding an
   opponent. Implement the smallest working board.
4. Add browser coverage for homepage navigation, dragging, touch, keyboard,
   bilingual controls, formation changes, reset, and narrow-screen overflow.
5. Format the entire project. Run all unit and browser tests, type checking, lint,
   formatting checks, and production build. Inspect desktop/mobile screenshots.

Work on `codex/football-tactics`, preserving the existing local homepage changes.
