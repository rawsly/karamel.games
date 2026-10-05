# Public studio filters

Continue on the dedicated Pati Picasso feature branch. Add independent language (all/English/Turkish) and category (all/each existing theme) selectors to the discovered public studio list. Apply both filters together locally to the current bounded listing; refresh preserves selections. Distinguish an empty directory from no matching rooms and provide a reset action. Keep private room exclusion and server-side join validation unchanged.

Add a failing component test using real rendered selectors and a mocked discovery socket, then implement filtering. Verify combined filters, reset, refresh retention, localized copy, and narrow layouts. Format the project, run unit/server tests, lint/typecheck/build, relevant browser journeys, and update bilingual feature guidance.
