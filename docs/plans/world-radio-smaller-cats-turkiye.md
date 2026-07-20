# Smaller station cats and deeper Türkiye radio plan

## Goal

Reduce marker overlap at close zoom and expose a substantially deeper selection of healthy Turkish radio stations.

## Plan

1. Add marker-size regression tests that cap close-zoom cats and selected cats at compact sizes.
2. Add a catalogue regression test requiring a larger exact-country request.
3. Reduce cat and dot marker scales while retaining a visible selected state.
4. Expand exact-country discovery so Türkiye can return more of the stations available in Radio Browser.
5. Update the worldwide radio documentation and run all quality checks.

## Acceptance criteria

- Close-zoom cats remain at or below 0.07 world units.
- The selected cat is distinguishable without becoming large enough to dominate nearby stations.
- Exact-country discovery requests up to 300 healthy HTTPS stations with geographic data.
- Türkiye uses the expanded country catalogue without special-casing unsafe or broken streams.
