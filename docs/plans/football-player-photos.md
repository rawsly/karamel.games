# Player portraits

Retain optional provider photo URLs in squad and player-search responses and the
existing JSON cache. Validate URLs against the provider image host and player image
path, including when reading old cache entries. Missing photos remain optional, so
existing saved squads work without a refresh. Carry photos with assignments,
prefilling and custom players; clear them when names are manually replaced or
players returned. Show a reusable portrait with number/initial fallback in squad
rails, the picker and pitch markers. Load images directly from the provider with
no referrer; do not add provider API calls. Document image requests and persistence.

Start with failing sanitization, response and assignment tests, then implement.
Add browser coverage for portraits and failed-image fallback. Format the entire
project and run unit tests, football browser tests, typecheck, lint and build.
