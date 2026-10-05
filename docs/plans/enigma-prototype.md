# Enigma prototype implementation plan

Build a local, bilingual Enigma I playground at `/enigma`, discoverable from the home page. First slice: three distinct rotors I–V, reflector B, ring settings, starting positions, and up to ten plugboard pairs. Implement historical pre-key stepping including the middle rotor double step behind a pure module.

Offer a live message transform, rotor windows, output lampboard, clickable keyboard, and ciphertext copy. Every message starts at the configured positions, so independent users can paste ciphertext with the same setup without tracking previous messages. Preserve spaces and punctuation without stepping; fold Turkish letters to Latin and reject other unsupported letters. Explain normalization and the educational, insecure nature of Enigma. No networking, saved messages, configuration URLs, or logging of messages/settings.

TDD: fail first on known vectors, reciprocal encryption with nondefault rings/plugboard, double stepping, validation, normalization, and UI decoding. Then implement and add a browser journey for two independently configured pages, plus narrow-screen layout. Run full formatter, unit suite, typecheck, lint, production build, and browser tests.

Future slices: richer signal-path animation, setup exchange, then separately designed real-time transport with modern security requirements.
