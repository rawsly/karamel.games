# Stadium refresh and football cache cleanup

Home team selection must update the stadium to the newly selected team's ground. A manual stadium edit remains usable until the next Home team selection; switching display modes preserves edits. Old cached search responses may lack venue metadata. Inspect and back up the local football SQLite cache, then clear only responses and teams while retaining quota bookkeeping. Never delete unrelated records or reset provider request limits.

Update the browser regression first to demonstrate the stadium selection failure, implement the selection behavior, document it, and run formatting, relevant browser and unit tests, lint, and build. Verify cache counts before and after cleanup and preserve a recoverable SQLite snapshot.
