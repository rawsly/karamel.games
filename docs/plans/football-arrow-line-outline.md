# Stop arrow lines at their heads

Share measured outline geometry between visible lines and arrowheads so attached
lines stop at the same outline point. Preserve center-based invisible hit targets
and attachment coordinates. Remove auxiliary selected-end connector lines, which
can also appear beyond an arrowhead. Keep offset edit handles and undo unchanged.

Add a failing browser comparison between the line end and head position, then
refactor the measurement into a shared hook. Update bilingual docs, format the
project and run unit/browser tests, typecheck, lint and build before any merge.

Hosted CI exposed an unrelated radio fallback test race: live directory results
replaced Radio Paradise during its click. Stabilize the two fallback-station
journeys by aborting directory requests, matching neighboring tests. The dedicated
production radio checks retain real-service coverage.
