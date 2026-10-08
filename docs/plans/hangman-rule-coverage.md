# Hangman rule and edge-case coverage

After repairing CI and merging PRs #19 and #20, add regression coverage on a dedicated branch. Treat the bilingual feature guide as the rule contract and test public interfaces with deterministic offers and explicit clocks.

## Cases

- Solo: every alphabet letter, repeated positions, five/six mistakes, terminal lock, invalid inputs, immutable rounds, both word banks and replay.
- Shared input: Turkish dotted/dotless I, NFC, alphabet exclusions, room codes, Unicode character limits, blank/control/format text.
- Online: 2–8-player turn cycles and three complete chooser rotations, all word positions and rates, immediate penalties versus deferred rewards, score floors, whole-word attempt limits, ties, replay and stale revisions.
- State machine: phase/actor/action rejection without mutation; just-before/exact/after choice, turn, round and reveal deadlines; round timeout precedence; no duplicate settlement.
- Membership: host transfer, full/duplicate/invalid joins, disconnect by every role during choosing/guessing/reveal, fresh restart, empty lobby.
- Snapshots/chat/offers: detached views, secret isolation, trimmed bounded chat/history, no repeats, word-bank exhaustion fallback.
- Transport: malformed/binary/oversized frames, invalid create/join/actions, room limits, forged identities, chat/frame rate limits, room expiry and handshake deadlines.
- UI/hook: keyboard modifiers/repeats and typing targets, attempt controls, host controls, disconnected states, connection callback/offset, nonfatal errors, malformed responses and constructor errors.

## Verification

Add tests first. For test-only coverage, prove sensitivity by temporarily mutating deadline, scoring, rotation, revision and terminal guards; confirm the new assertions fail, then restore production source. Any actual defect gets its own failing regression before a minimal fix. Run focused coverage, whole-project formatter, lint, type checking, all unit tests, production build and browser journeys. Publish a draft PR with hosted CI results. Record a case matrix in docs/features/hangman-test-coverage.md; coverage is evidence, not proof of every possible input or network schedule.
