# Production logging and configuration

Add a server-only structured JSON logger with levels, timestamps, release identity,
fixed event names and allowlisted diagnostic fields. Do not capture searches,
names, IPs, URLs, headers, credentials, provider bodies or raw exception text.
Log request completion with server-generated request IDs and safe route labels,
provider/cache outcomes, and process lifecycle/failures. Use existing bounded
Docker logs rather than adding services or increasing host capacity.

Pass a persistent root-readable /etc/karamel.games/production.env to deployment
Compose when present, so API_FOOTBALL_KEY survives immutable releases. Document
current-release configuration and the new persistent setup without reading keys.
Keep the reported production failure diagnosis separate until logging is ready.

TDD: fail tests for JSON level filtering/privacy, HTTP correlation and provider
failure categories, and deployment environment-file support; implement and rerun.
Format the entire project; run unit tests, relevant browser journeys, type checking,
lint and production build. Add English/Turkish operational guidance.
