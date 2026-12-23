# Who Am I? / Ben Kimim?

Open `/who-am-i`, enter a name and create a private room. Share the invite or eight-character code with 1–7 friends. The first player is the host and can change settings before a game or rematch.

## Cards and turns

Classic deals distinct bilingual cards from Winter, Animals, Objects or Mixed. Each person sees cards in their own interface language. In Friends’ Choice, write one private card for the next seat. The last player writes for the first. Custom cards appear as written and can repeat.

Ask a typed yes/no question or submit a guess. Other players vote, including anyone who has solved their card. A strict majority settles the answer. Unsure or a split vote lets the player retry. A correct guess reveals the card and ends that player's turns. Pass skips a turn, including an unanswered question.

- **Traditional** is the default. Yes continues the turn. No or an incorrect guess passes it.
- **Round Robin** gives each player one resolved question or guess per turn.
- **Timed** allows repeated questions and guesses for 30 or 60 seconds. The server discards unanswered prompts at expiry.

Each player gets up to six turns. The game reveals remaining cards when everyone has solved or exhausted their turns. The host can return to the lobby early. A departure during writing or play returns everyone to the lobby and clears cards. There is no seat recovery.

## Privacy and operation

History is enabled by default. Each player can review their own latest 50 resolved questions and guesses with answers. Everyone sees the current prompt and most recent result. With history off, the server drops the prompt text on resolution and keeps just the current verdict and its context. Rematches clear history. Voice chat is optional and is never transcribed. Use the text field to trigger voting.

The in-memory room relay uses `/ws/who` through Vite and Caddy. Keep the players in each room on the same relay instance. The server omits a player's unsolved card from their view until the final reveal.

## Verification

Run `pnpm exec vitest run server/whoGame.test.ts` and `pnpm exec playwright test e2e/who.spec.ts e2e/homepage.spec.ts` with the configured port free. Check the two-player invitation, private writing, votes and timed rematch with history disabled. For manual voice verification, join from two devices, grant microphone access and check mute and leave on both.

## Layout checks

The shared footer stays at the bottom on short pages and follows longer content. Single-select controls use the shared chevron with a 14px right inset. Keep native pickers for touch and keyboard input, and restore system arrows in forced colors. The history control occupies a separate row below the selectors. Check Turkish at 320px and 1280px, including Timed mode with its extra seconds selector.

Single-select menus use the shared cream panel, mint selection and caramel hover colors in browsers with customizable select support. The system picker remains available in other browsers and in forced colors. Check Space, arrow keys, Enter and Escape on the language selector and verify that the wordmark fits at 320px.

At narrow widths, check the header after fonts load. The chevron is a CSS background positioned 14px from the right edge.
