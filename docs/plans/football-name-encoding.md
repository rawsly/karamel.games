# Repair provider name encoding

Cached evidence contains O. Mimovi followed by U+00C4 U+0087 instead of U+0107.
Repair valid UTF-8 sequences that were decoded as Latin-1 or Windows-1252, preserving correct accented names. Apply this focused name normalization to provider ingestion, cached response/directory reads and client parsing, without refreshing the provider or changing manual names.

Add failing regressions for the observed name, Windows-1252 equivalents, correctly encoded multilingual names and cached squads. Verify visible names in a browser fixture. Format and run tests, type checking, lint, build and browser journeys, then commit the accumulated football/homepage work, create a PR, wait for hosted checks and merge the validated head. Report deployment separately.
