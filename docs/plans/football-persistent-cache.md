# Persistent football data cache

Keep API-Football. Add a focused SQLite repository using Node 24's built-in
SQLite support. Preserve existing uncommitted board/homepage work.

## Behavior

Persist normalized responses, a local team directory, UTC-day/minute request
counts and provider backoff. Use parameterized queries and atomic quota reservation.
Keep successful squads for seven days by default; expose a configurable squad
TTL so operators can select one day during the relevant transfer windows rather
than assume one worldwide calendar. Search responses remain fresh for one day;
empty results expire after one hour. Preserve expired successful data for fallback.
Refresh only when requested. Deduplicate concurrent refreshes and back off failed
refreshes. Never replace an existing usable squad with an empty response.

Search known teams first; expose an explicit wider provider search. Preserve
provider IDs, attribution and original retrieval timestamps. Mark stale squad
fallbacks in English and Turkish. Saved data remains readable without an API key.
Bound stored responses and directory size. Store no user board edits or API keys.

## Integration

Development/preview use ignored .data/football.sqlite. Production uses a named
volume mounted at /app/data with ownership prepared for the node user, retaining
the existing read-only filesystem and host infrastructure. Persist counters across
restarts. Close database connections on service shutdown.

## TDD and verification

First demonstrate failing tests for restart persistence, stale fallback, local
search/wider search, missing-key reads, quota persistence and refresh scheduling.
Implement then run focused tests. Add UI coverage for stale labels and wider
search. Format the entire project; run all unit tests, typecheck, lint, production
build and browser journeys. Check container configuration where Docker is
available. Document behavior, TTL configuration, persistence, privacy and limits.
No deployment or provider migration in this change.
