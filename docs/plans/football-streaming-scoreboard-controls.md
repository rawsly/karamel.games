# Streaming scoreboard controls

Make streaming Home/Away labels text buttons opening the existing team search dialog within the fullscreen workspace. Reuse one squad-loading handler for scoreboard and sidebar so colors, assignments and formation prefill behave consistently. Restore focus to the clicked label on dialog close.

Render each streaming formation as a native select styled like the existing text, with an accessible team-specific label and all established formations. Changes reuse the existing formation handler, preserve assigned players and arrows, and leave the sidebar hidden. Keep ordinary editor scoreboard presentation unchanged.

Add failing browser coverage for team selection from both labels, dialog cancellation/focus restoration, formation changes and preserved player identity. Verify streaming, squads and fullscreen journeys; format and run unit tests, type checking, lint and build.
