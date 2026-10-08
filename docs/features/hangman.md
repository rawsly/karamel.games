# Hangman / Adam Asmaca

Open the Hangman card on the homepage or visit `/hangman`. Guess the secret word
one letter at a time using the on-screen alphabet or physical keyboard. The
category is a clue. Correct guesses reveal every occurrence; duplicate guesses
cost nothing. Six wrong letters complete the drawing and reveal the answer.
Winning or losing disables guesses. **New word** starts a fresh round and avoids
immediately repeating the previous word; it also works during a round.

English and Turkish each have 24 curated words across five categories. The shared
language selector changes both the interface and word bank, starting a fresh
round. Turkish includes Ç, Ğ, I, İ, Ö, Ş and Ü; I/ı and İ/i are distinct. Q, W and
X are excluded from the Turkish keyboard. Modified shortcuts and typing inside
editable controls are ignored. Buttons provide touch and keyboard access.

Progress is held in memory and resets on reload or navigation away. No guesses
or secret words are stored or logged. The game needs no external word service.
Responsive layout, visible focus, non-color guess markers, accessible word labels
and live result announcements support smaller screens and assistive technology.

Verification: domain and React tests cover round rules, Turkish normalization,
terminal locking, replay, localization and homepage discovery. Playwright covers
winning, losing, replay and Turkish mobile play without horizontal overflow.
