# Pati Picasso studio upgrades

Continue on the dedicated `codex/pati-picasso` feature branch. Preserve the first playable version as a local commit before extending it.

## Behavior

- A server-owned word pool excludes every selected/drawn word for the entire match. Offer three distinct unused choices privately to the drawer, with a 15-second choice deadline and automatic fallback. Drawing gets its own 80-second deadline. Unselected alternatives remain available; selected words never repeat. Rematches reset the pool. If fewer than three fresh words remain, end with final standings and a clear word-bank-complete explanation rather than repeating a word or claiming someone reached the target.
- Creation uses a three-step wizard: name/player capacity/target/private or public; word language; category. Provide General, Animals, Flags, Foods, Jobs, Logos, Marvel / DC, Objects, Pokémon, and Actions, with original bilingual text-only word banks. Default to private. Public lobbies appear in a same-origin, ephemeral discovery list; private lobbies never appear. Explain visibility and finite word banks before creating.
- The guessing corner always scrolls to the newest message, including after the bounded transcript rolls over. Monotonic message IDs also drive sound events without replaying the transcript on join/reconnect.
- Replace brush dropdown with four visibly different size buttons. Color shortcuts 1–8; brush shortcuts Z/X and [ / ]; E toggles eraser. Scope to the current drawer; ignore editing fields, native controls, modifiers, repeats, and IME. Show an EN/TR shortcut guide.
- Browser-generated quiet tones for a new guess, a correct guess, and a new drawing round. Unlock audio from a user gesture; mute toggle persists locally when storage is available; audio failure cannot stop gameplay. No remote audio, microphone access, or sound dependencies.

## Architecture and validation

Separate public settings/category labels from server-only word banks. Keep capacity, visibility, language, category, word options, non-repetition, scoring, and timers authoritative on the server. Extend bounded WebSocket protocol with discovery and choice messages, preserve stale-round rejection, origin checks, and existing relay limits. Browser discovery connections are short-lived and cleaned up.

Add failing engine tests for three choices, word secrecy/selection/timeout, whole-match no-repeat, exhaustion/rematch, capacities and bounded unique messages. Add failing real-relay tests for listing only public rooms, validation and private choices. Adapt browser tests for word picking; add coverage for wizard, public discovery, capacity, shortcuts/brushes, transcript rollover/scrolling, and mute/sound event behavior. Run complete formatter, unit/server tests, lint, typecheck, build, browser journeys, and multiplayer production-container journeys; inspect responsive screenshots. Update bilingual feature guidance and limits. No PR, merge, or deployment is requested here.
