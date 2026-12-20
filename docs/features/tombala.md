# Tombala · 90-ball Bingo

Open /tombala, enter a name and leave the code empty to create a private room. Share the link or eight-character code with up to seven friends. The host can play alone against bots or mix friends and bots. Select **Add bot** (**Bot ekle**) in the lobby or before a rematch. Use **Remove bot** (**Botu kaldır**) on a specific highlighted bot in the standings to free a seat. All eight seats are shared. Only the human host can change bots or start the match.

Bots have names beginning with “Bot ·” throughout play and in the results. Each buys one to three randomly chosen cards at the start of every shop through the same server purchase logic as human players. Bots compare balances before anyone pays. When all are tied they pick a random quantity. Otherwise leaders cap their purchases at two, last-place bots aim for at least two, and all trailing bots buy the largest affordable set in rounds 8–10. Bots pay the same prices, play the same draws and qualify for the same prizes. Rematches keep the roster and reset all balances. English and Turkish players can share a room.

Each player starts with 300 Karamelira, a virtual currency used only in Tombala. During each 20-second shop, choose one to three cards for a total of 10, 25 or 40 Karamelira respectively. Choose a quantity, then select that many different tickets from the shared pool. The shop uses nine colors. Each ticket keeps its color through selection, play and the tear animation. All hidden card backs look alike. Each pick reserves one ticket immediately. Tap a selected ticket again to release it before completing the set. The last pick confirms and charges the full purchase. The server rejects duplicate, conflicting, stale and late picks. If the 20 seconds expire before completion, only the first reserved ticket is purchased. A player with no picks gets one random available ticket. Bots and people use the same unique pool. The shop protects 10 Karamelira per future round. This amount stays in your balance but cannot be spent yet. With no winnings, buying the largest affordable set every time yields six triples, a pair and three singles, leaving 5 Karamelira. A round without winners refunds the exact set price.

The server deals 3 × 9 cards with five numbers per row and sorted decade columns. By default, the first human in the room controls every draw, without replacement from 1–90. Each request starts a 1.2-second mixing phase. The next server tick after mixing reveals the new ball to everyone. No further request or mark is accepted during mixing. Five seconds triggers a reminder only. The caller may draw immediately or wait indefinitely. If the caller leaves, the next human takes control of the same call.

Mark any of the last three revealed numbers on each matching ticket, in any order. For example, after 12, 34 and 56 you can still mark 12. When a fourth number appears, any ticket that needed 12 and left it unmarked is out for that round. Waiting alone never eliminates a card. A server-confirmed mark animates a chip. Bots mark their own tickets on each call. During selection all players can preview available faces. Claimed options are hidden from others. Open **Player cards** (**Oyuncu kartları**) to see other players’ purchased tickets, confirmed marks, completed lines and eliminations. The panel includes bots and is read-only. Custom ticket names stay local. Live Karamelira balances appear both at the seats and inside the panel. Close with Escape or the close button. Drag a ticket by its handle or use the arrow keys while the handle has focus. Reset cards restores the layout. Positions stay on the current device.

If nobody can win, the server refunds remaining players and advances to the next shop. If several players can finish using the last three numbers, the caller can close that call with **End round**. This control also closes the final ball without drawing another number. The first complete card wins the entire pot. Simultaneous winners split it per player, with any remaining Karamelira assigned randomly among them. After eight seconds another shop opens. The highest balances after round ten share the title. The host can start a fresh match.

## Game sounds

Open **Game settings** (**Oyun ayarları**) in the room toolbar to toggle bag rustling and number clicks. Effects are synthesized locally and the preference is saved in browser storage when available. Muting effects leaves the microphone, incoming chat and server timing alone.

## Table controls

The active table header shows Tombala and the round. Each ticket has an editable name beside the drag grip. The name stays on this device for the current deal. Enter finishes editing. A missed ticket tears away, or disappears immediately with reduced motion. Other cards retain their server indices and names. The next deal starts with fresh tickets.

| Key | English                   | Türkçe                       |
| --- | ------------------------- | ---------------------------- |
| M   | Mute or unmute            | Mikrofonu sustur veya aç     |
| L   | Leave voice chat          | Sesli sohbetten ayrıl        |
| D   | Draw a number (host only) | Sayı çek (yalnızca yönetici) |
| R   | Reset card positions      | Kartları hizala              |

Shortcuts work only when the corresponding control is available. They ignore editing, selectors, modified keystrokes and key repeats. Joining voice and closing a round require explicit button clicks.

## Private reactions

Select **Send reaction** (**İfade gönder**), choose a human recipient in the same room and pick an emoji. Only the sender and recipient see it. The server accepts one reaction per sender every five seconds across recipients, rounds and rematches. The picker shows the remaining wait.

## Optional voice chat

Join voice chat explicitly in the room panel. Mute disables the microphone track. Leaving voice chat, leaving the table or disconnecting stops capture and closes peer connections. A denied request leaves the game playable. Joining requires microphone permission in a secure browser context such as localhost or HTTPS.

The table shows a green ring on the avatar of each active speaker, including your own. A crossed-out microphone replaces the ring when you mute. Silence and leaving voice chat clear the ring. The browser measures sound locally and sends only activity changes for these indicators. Everyone seated at that table can see the indicators, including players who have not joined voice.

The room relay forwards signaling between opted-in participants only. Audio goes directly between browsers using WebRTC, without external STUN or TURN servers. Direct peers may see network addresses. Networks that block direct connectivity may prevent voice chat. The game server does not record audio.

## Room lifetime

The /ws/tombala relay holds rooms in memory. Joining is available before and after a match. Leaving or refreshing forfeits the seat and any stake. The next human becomes host. When the last human leaves, the server discards all bots and closes the room. With fewer than two players an unfinished match resets. Empty rooms disappear and idle lobbies and finished rooms expire after 15 minutes. No accounts, real payments or persistent balances are involved.

## Checks

Run `pnpm test server/tombalaGame.test.ts --environment node` for ticket, economy and lifecycle checks and `pnpm exec playwright test tombala` for the multiplayer, bot, responsive layout, manual marking, drag and synthetic voice journeys.

The main element grows inside the shared site column so the footer reaches the viewport bottom on short screens of content and scrolls normally after longer content.

## Room rules, spectators and chat

Open **Game settings / Oyun ayarları** above Create room to set rules before creating a room. The server applies the creator’s choices before anyone joins. Use the same button in the lobby or table header to review them. Close the dialog with Done or Escape. Only the host can change room rules. All four start off and persist for rematches. Sound remains a personal preference.

- **Rotate caller each round** starts with the host, then cycles through humans in join order. Bots never call. Only the caller can use D, including after losing their own tickets. Host controls stay with the host.
- **Automatic card selection** deals random distinct cards immediately when you choose a quantity. Prices, reserves, the 20-second timer and single-card fallback still apply.
- **Automatic marking** covers matching numbers on all hands when the server reveals the call. Calling remains manual unless automatic draws are enabled.

- **Automatic draws / Otomatik sayı çekme** lets the host choose 2–60 seconds between calls, including mixing (initial choice 5 seconds). Timing starts once cards are dealt. Only the host can pause or resume during play, even mid-mix. Remaining time is preserved. Manual calls and rotation are inactive during automatic draws. Each new round starts unpaused. If the host leaves, control passes to the new host.

After your last ticket is eliminated, use the on-screen arrows or the left and right arrow keys to switch between active humans and bots. The view follows their live cards and marks without granting control. A draw updates the existing preview. Arrow shortcuts pause in text fields and modal dialogs. Your own cards return next round.

**Room chat / Oda sohbeti** works without microphone access. Only connected members of this room receive messages. Each client keeps the last 50 messages in memory. The server accepts one message per second per seat, up to 240 characters, and supplies the sender's name. Leaving clears the local history.

Verify with two browsers and bots: check host permissions, automatic purchases and marks, caller rotation and departure, spectator switching, and chat delivery including a separate room. Run the Tombala Vitest and Playwright suites.

## Welcome screen

The bilingual three-step guide shows current set prices, the marking window and the winning condition. The room form comes first on phones. Expand the frequently asked questions with a tap or Enter to learn about bots, missed numbers, Karamelira, timeouts and drawing options without losing the entered name or room code.

The homepage uses a decorative winter scene drawn as local SVG. Its bag, cards and numbered balls scale together without changing the link’s accessible name.
