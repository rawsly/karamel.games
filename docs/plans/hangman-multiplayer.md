# Online Hangman implementation plan

## Scope and architecture

Work in the original repository on `codex/hangman-multiplayer`. Keep local solo
play available; the homepage card opens private invite rooms on the same Hangman
page. Reuse the existing WebSocket service, origin restrictions, Caddy routing,
and bilingual UI. No new checkout or hosting service.

Use a shared protocol/rules module with a server-only curated word catalogue and
room engine. The server controls identities, offered words, points, turn order,
letter ownership, deadlines, whole-word attempts and settlement. Guesser views
never contain the secret or the chooser's three options. Client frames cannot
override points. Round and turn revisions reject stale/duplicate actions. Handle
host transfer, a frozen match roster, equal chooser rotations and bounded cleanup.

Provide create/join/lobby, priced word choices, turn guidance, disabled out-of-turn
controls, one whole-word attempt per guesser per round, scoreboard, round reward
breakdowns, match results, replay and room chat. Keep names, words and chat out of
logs and storage. Rooms and chat are temporary. Joining during a match is blocked.
A disconnect cancels a running match without declaring a winner and resets the
remaining lobby to 100 points, preserving equal chooser opportunities in each
completed match. Rejoining the lobby starts a fresh identity, not an old score.

## Approved scoring

The user revised the initial descending-score proposal and explicitly approved:

- Everyone starts at 100 points, regardless of room size (2–8 players).
- Play exactly 3 complete chooser rotations; highest score wins, ties shared.
- Each revealed letter _position_ earns its finder the displayed per-letter value.
  One F guess in GIRAFFE credits both Fs. Correct letters also end the turn.
- At round end, unrevealed positions earn the chooser their per-letter value.
  These rewards settle once, with no up-front rental debit.
- Wrong letters cost 10 points. Wrong whole-word attempts cost half the total
  word value, consume the player's once-per-round attempt, and count as a mistake.
- A correct whole-word attempt credits all remaining positions to that guesser.
- Scores are floored at zero; reaching zero does not end the match.

Word values use 20 points per position for ordinary words and 30 for curated harder
words. Choice values are visible only to the chooser; selected category/value is
public. Six shared mistakes or 3 minutes end the round. Each turn lasts 20 seconds;
timeout skips it without a points penalty. After 30 seconds, an idle chooser gets
the first offered word. Reveals last 8 seconds; the host may advance sooner.

## Verification (red, green, refactor)

1. Confirm failing engine tests for permissions, two/many-player turns, repeated
   letters, exact GIRAFFE arithmetic, whole-word success/failure, floors, once-only
   settlement, locale handling, secret isolation, rotations and disconnects.
2. Implement the deterministic engine and testable catalogue/word valuation.
3. Confirm failing real-WebSocket tests for isolated rooms, personalized views,
   stale actions, invalid frames, unauthorized clients and cleanup; implement the
   relay and integrate dev/preview/production routing.
4. Confirm failing React tests for entry, turn/score controls and discovery; build
   the bilingual UI. Exercise multi-context browser journeys for invites, full
   match rotations, chat, scoring, penalties, Turkish, narrow layout and disconnect.
5. Add EN/TR feature guidance with exact formulas and persistence limits. Format
   the entire project; run all unit tests, lint, types, build and browser tests.
   Test the actual Node production entrypoint. Exercise Caddy/relay containers when
   Docker is available and report any environment blocker without claiming success.
