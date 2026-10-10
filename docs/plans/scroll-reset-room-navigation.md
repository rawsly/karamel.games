# Preserve scroll during room updates

Hosted CI reproduced a drawing regression: resetting scroll for query-string/history-key changes moves the drawing canvas during same-page room updates. Restrict reset behavior to pathname/hash changes. Keep the existing Pati Picasso drawing synchronization journey as the failing regression test and verify it alongside page-navigation scroll tests. Preserve unrelated lesson changes and rerun browser journeys, unit tests, formatter, lint and build before release.
