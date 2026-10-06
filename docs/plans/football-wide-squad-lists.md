# Wider squad lists

Remove the tactics page width cap and prioritize readable squad cards. Reserve at
least 260px per side on desktop, with extra width on larger displays. Keep the pitch
usable and move rosters below it before the sidebar and side lists become cramped.
Allow long names to wrap at word boundaries, using character wrapping only for
unbroken names. Preserve fullscreen and drag/drop behavior.

First strengthen the responsive browser test to fail on the current narrow lists
and page cap. Verify both rails, long-name overflow, full-width large screens and
the stacked layout on smaller screens. Then implement and update EN/TR docs.
Format the whole project, run unit and football browser tests, typecheck, lint
and production build.
