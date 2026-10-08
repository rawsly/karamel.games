# Hangman regression coverage

The contract is [Hangman / Adam Asmaca](hangman.md). This change adds 243 unit/server/React cases and two browser journeys to the merged game. The complete local suite has 618 tests and 82 browser journeys. Gameplay source is unchanged.

| Rule or boundary                                                                                                                                           | Evidence                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Solo alphabet, repeated positions, immutable state, invalid inputs, five/six mistakes, final-chance win, terminal lock                                     | `src/games/hangman/hangman.edges.test.ts`, existing `hangman.test.ts`              |
| Every solo word, category and language; deterministic replay at random selection boundaries                                                                | `hangman.edges.test.ts`                                                            |
| Locale-aware I/ı and İ/i, NFC accents, all alphabet symbols and exclusions                                                                                 | `src/shared/hangman.test.ts`, `hangmanGame.test.ts`                                |
| Room ID shape; 20/40/200 Unicode-character limits; empty/control/format text                                                                               | `src/shared/hangman.test.ts`, `hangmanGame.edges.test.ts`                          |
| Every online word in both languages; both 20/30 rates; repeated positions; position/point conservation                                                     | `server/hangmanGame.edges.test.ts`                                                 |
| All 2–8-player turn cycles, skipping chooser, all three chooser rotations, exact total rounds, tied winners and replay                                     | `hangmanGame.edges.test.ts`; existing highest-score case in `hangmanGame.test.ts`  |
| No upfront charge; immediate letter/word penalties; deferred rewards; sixth shared mistake; prior discoveries and whole-word remainder ownership           | Both game suites; original score-floor and recover-from-zero cases retained        |
| One whole-word attempt per player per round; invalid attempts do not consume it; letters remain usable; attempt reset                                      | Both game suites and `OnlineHangmanPage.test.tsx`                                  |
| Invalid phase, actor, index, input and stale/future revisions cannot change state                                                                          | `hangmanGame.edges.test.ts`, relay tests                                           |
| Just before, exactly at and after choice, turn and round deadlines; round-time precedence; auto-selection and reveal advance; idempotent settlement        | Both game suites, explicit synthetic server clocks                                 |
| Departure of host, active guesser or waiting guesser during choosing/guessing/reveal; no unfair winner; host transfer; fresh fair match                    | `hangmanGame.edges.test.ts`; real disconnect and browser cases retained            |
| Duplicate/invalid/full/late joins, unknown departure, empty lobby, finished-lobby joins and score reset on replay                                          | Both game suites and relay tests                                                   |
| Detached snapshots for choices, players, arrays, messages, result awards, offers and winner lists; secret privacy                                          | Both game suites; relay isolation tests                                            |
| Unique offers, full 24-round match without repeats, exhausted-bank fallback without immediate repetition                                                   | `server/hangmanWords.test.ts`                                                      |
| Trimmed/bounded plain chat, last 40 messages, monotonic IDs, unauthorized text, cooldown just before/at boundary                                           | Game and real WebSocket tests; React escaping case retained                        |
| Foreign origin, malformed JSON/primitive/array frames, binary/oversized frames, invalid protocol fields, forged identity/scores, full room, frame flooding | `server/hangmanRelay.test.ts`                                                      |
| Empty-room deletion, inactive lobby expiry, eight-second join deadline                                                                                     | `hangmanRelay.test.ts`                                                             |
| Join callback once, server clock offset, timeout cleanup, nonfatal errors, constructor/malformed-response failure, closed-socket sends, old socket events  | `useHangmanRoom.test.ts`                                                           |
| Keyboard modifiers/repeats, typing targets, room alphabet independent of interface language, duplicate letters, chooser/out-of-turn/disconnected controls  | Solo/online React tests and `e2e/hangman-online.spec.ts`                           |
| Private word focus/cancel, host-only next/replay, invalid invite recovery, one-player start prevention                                                     | React tests and new browser journeys                                               |
| Complete three-player match, chat, scores, replay, Turkish play, mobile layout and disconnects                                                             | Existing Hangman browser journeys, retained in dev and production-container suites |

## Regression sensitivity

Run `node scripts/check-hangman-mutations.mjs` in an idle checkout. It temporarily introduces eight deliberate defects one at a time and requires assertion failures in the **new** tests: exclusive instead of inclusive deadline rejection, wrong penalty sign, failure to skip chooser, missing round revision guard, wrong position rewards, shared player snapshots, missing solo terminal lock and English normalization of Turkish input. Each source file is restored in `finally`; the production build runs afterward in CI. All eight were detected locally. This check is also a CI step.

An early mutation survived because the test's baseline shared references with the deliberately broken snapshot. The baseline now uses an independent structured clone, and that mutation fails. This demonstrates why a passing test count alone is insufficient.

## Validation and limits

Local formatting, lint, type checking, 618 tests, production build and 82 browser journeys pass. Engine coverage is 100% of lines and approximately 97% of branches; focused measured Hangman coverage improved from approximately 74% to 89% of branches. Coverage figures apply to the files instrumented by that run, not every imported module.

The tests cover documented gameplay rules and the listed boundaries. They do not prove every possible Unicode input, network interleaving, or extreme server capacity condition. Per-IP/global connection capacity, slow-consumer backpressure, heartbeat loss and random room-ID collision exhaustion retain their existing guards but are not exhaustively simulated here. Real production routing and security-header journeys run in hosted CI; local browser journeys alone do not establish deployment success.

## Türkçe

Bu testler belgelenen oyun kurallarını; 2–8 oyuncu, üç seçim döngüsü, puan/ceza hesapları, Türkçe harfler, süre sınırları, geçersiz işlemler, bağlantı kopması ve yeniden oyun durumlarını kapsar. Ayrıca klavye kullanırken sohbet ve özel kelime alanına yazmanın oyunu yanlışlıkla etkilemediğini kontrol eder. Sekiz kasıtlı kural hatasının yeni testleri gerçekten başarısız yaptığı doğrulanır; ardından kaynak geri yüklenir. Oyun kuralları değiştirilmez. Testler her olası ağ sıralamasının veya Unicode girdisinin matematiksel kanıtı değildir.
