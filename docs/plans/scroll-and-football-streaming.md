# Page navigation and football streaming

Reset page scroll on route changes and disable browser restoration while the app is mounted. Preserve same-page hash navigation.

Add an explicit streaming mode using the existing fullscreen API and viewport fallback. Show a horizontal pitch with team names and an accessible exit button; hide editing panels and roster rails. Keep player and arrow state across entry and exit, and keep pointer and keyboard movement usable.

Preserve optional validated API team colors and jersey images. Use provider appearance when supplied, allow manual color overrides, and retain default markers when data or images are unavailable. No extra provider requests.

Verification follows failing-test-first unit and browser coverage for scroll navigation, streaming entry/exit, horizontal movement, and optional appearance parsing. Run project formatting, unit tests, type checking, lint, production build, and relevant football browser journeys.
