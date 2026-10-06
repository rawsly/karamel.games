# Football search cooldown errors

The local cache has five reserved requests, and a direct provider team search succeeds. Existing code converts every active cooldown into HTTP 429, including cooldowns caused by provider authentication, invalid responses and network failures. The original triggering failure is not recorded, so its cause cannot be recovered reliably.

Persist the cooldown status alongside its expiry, migrate existing SQLite databases without deleting cached squads or quota counts, and return the original safe error category during cooldown. Keep genuine provider and local rate limits as 429. Add failing tests for transient and authentication cooldowns and persistence; run formatting, unit tests, type checking, lint and production build.

Follow-up reproduction: the provider accepts `Besi` but returns an HTTP 200 search
validation error for `Beşi`. Remove diacritics from provider query parameters while
preserving names. Scope transient failures to their query in a bounded in-memory
cooldown; keep persistent global cooldowns for rate limits and authentication.
Ignore previously saved transient 502 global cooldowns without changing quota.
