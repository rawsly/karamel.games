# Drawer letter help

Add optional, server-authoritative letter help during drawing rounds. The drawer can reveal one randomly selected Unicode letter position, shared with every player and late joiner. Spaces and punctuation cannot be selected; the complete secret remains hidden from guessers.

Approved rules: one use per round, unlocked 20 seconds after drawing begins, with a 20% penalty to every point earned in the current round, including earlier correct guesses and drawer rewards. Previous rounds are unaffected. No help is accepted after the round has ended; a completed win cannot be reversed.

Keep timing, permission, once-only enforcement and scoring in DrawingGame. Validate the current round at the relay. Show the drawer a countdown, explicit penalty explanation and disabled/used feedback; show the shared assisted-round status and hinted word to everyone. Retain Turkish and English guidance and mobile visibility.

Use failing tests first for authorization, timing, expired and stale requests, duplicate use, Unicode masking, scoring before/after help and round resets. Add relay synchronization and a browser journey for drawer controls, synchronized hints and reduced scores. Format the project and run unit tests, browser coverage, lint, type checking and production build.
