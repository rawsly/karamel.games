# Team identity and match details

Preserve safe provider team crests, country, and venue name in search results and local cache. Carry the selected search result into squad loading without additional provider calls. Replace default side labels visually with team names while retaining side context for accessibility. Display country flags in search and on the scoreboard, and expose an editable stadium field above the board. Home selection supplies the initial stadium; manual edits survive subsequent team changes. Show actual squad shirt numbers and positions on player labels without replacing internal formation slot numbers.

Use failing parser and browser tests first, then implement bounded metadata parsing, backward-compatible cache migration, and bilingual UI. Verify safe URLs, cache metadata retention, team selection, venue editing across modes, and player labels. Run formatter, unit tests, football browser tests, lint, type checking and build.

Follow-up placement: keep the stadium editor beside Board settings in normal mode and align it to the left of the streaming controls. Verify its toolbar placement and streaming alignment before moving it.
