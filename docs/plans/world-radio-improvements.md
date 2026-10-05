# World Radio improvements

Date: 2026-10-05. Status: implemented and locally validated on `codex/world-radio-improvements`; no deployment performed.

## Goal and visual direction

Make station discovery and listening dependable, then improve the existing Three.js globe into a clean, readable atlas with recognizable Karamel cat pins and useful place labels. Preserve English/Turkish support, touch controls, camera position, reduced motion, and a keyboard-accessible station list.

Recommended appearance: deep blue oceans, muted sage land, subtle country borders, restrained atmosphere, and warm caramel pins. Reduce decorative stars and grid prominence. Use local geography rather than runtime map imagery. Keep the globe visibly three-dimensional while avoiding dark lighting that hides geography.

## Repository findings

- `Caddyfile` sets `connect-src 'self'`, which blocks the external Radio Browser fetches when this policy is served. It omits `media-src`, so external station audio inherits `default-src 'self'` and is blocked too. Verify the deployed response header and browser violations before attributing all live failures to this configuration.
- Existing Playwright tests run against Vite development, not Caddy. The radio journey checks station selection but does not require actual audio playback. It therefore cannot catch the production policy regression.
- `radioStations.ts` uses one directory hostname, with no bounded timeout, mirror recovery, or explicit retry flow. Its normalization tests do not exercise fetch failures.
- `WorldRadioPage.tsx` allows an older rejected play promise to set the current station into error. Loading has no deadline. Stream format and browser compatibility are not represented in the station model.
- Radio Browser's `state` field is mapped to `city`. This is region information, not verified city data. Country labels can be accurate immediately; city labels require a reliable source.
- The globe already uses local atlas polygons and coordinate-positioned sprites. Improve those focused modules rather than replace the framework. Audit texture orientation and antimeridian handling against known geographic anchors before adding labels.
- The current country merge can grow beyond the global 240-marker overview. Define separate bounded catalog storage and visible marker budgets.
- Global Tab interception currently prevents normal focus traversal outside form fields. Restore native Tab behavior and provide explicit next/previous station controls or a scoped shortcut.

## Delivery order and TDD gates

Implement each slice on a dedicated branch, update `docs/features/worldwide-radio.md`, and record a failing regression test before its production change. Confirm the failure is caused by missing behavior, make the smallest correct change, then refactor with tests passing.

### 1. Production fetching and audio permissions

1. Add a production-server browser regression with a controlled cross-origin directory fixture and playable HTTPS audio fixture. Demonstrate that current Caddy headers block both requests. Test unrelated origins remain blocked for fetches.
2. Permit only the selected Radio Browser HTTPS hosts in `connect-src`. Add explicit `media-src 'self' https:` for direct audio from the community catalog. This media permission is intentionally broader because station origins change; retain strict script and general fetch rules. Do not add a stream proxy or broadly open `connect-src`.
3. Verify the effective headers through Caddy, including any deployment overrides. Test a decoded audio fixture reaches `playing` and advances media time; changing the selected label alone is insufficient.
4. Separately sample real directory responses and several real stations, including Türkiye. Record date, response status, content type, redirects, and browser playback outcome. Never put external service availability in a deterministic CI assertion.

Acceptance: catalog requests and supported HTTPS audio work under the production security policy. No autoplay on page load. Remaining provider outages are distinguishable from policy failures.

### 2. Reliable station discovery

- Add failing unit tests for HTTP failures, rejected fetches, timeout, malformed JSON, non-array payloads, null/malformed records, empty global responses, valid empty country results, duplicate IDs, invalid URLs, and cancellation.
- Use a focused directory client with a bounded request deadline and bounded recovery through verified official mirrors. Cancellation must stop recovery; distinguish user abort from timeout. Validate mirrors against official documentation and current responses before choosing the host list, then keep the CSP host list aligned.
- Expose loading, live, fallback, empty, and recoverable error states with an explicit retry button. Keep bundled stations usable while loading. Avoid repeating identical successful country requests within the current page session.
- Test rapid country changes and late responses so stale requests cannot overwrite the current view. Validate country codes and finite coordinates; parse HTTPS URLs rather than checking only a prefix.
- Preserve codec/HLS metadata where needed for compatibility decisions. Do not equate directory health with guaranteed browser playback.

Acceptance: a failed or stalled request ends predictably, retry works, and catalog status is truthful in both languages.

### 3. Reliable playback

- Add failing tests for station A's delayed rejection after B is selected, stop during loading, pause during loading, resume, stream errors, prolonged waiting, and route cleanup.
- Guard asynchronous play results with a playback attempt identity and invalidate pending work on replacement, pause, stop, and unmount. Reset media cleanly when changing source and stopping.
- Add a bounded tuning deadline and localized recovery: retry this station or choose another. Set `playing` from actual media events, and never let decorative animation imply playback before that event.
- Start with browser-supported direct streams. If native HLS is unavailable, show a clear unsupported message; adding an HLS playback library is a separate decision with bundle and security implications.
- Test single-audio ownership, volume, no initial autoplay, and switching without overlapping streams. Restore keyboard focus traversal while preserving scoped playback shortcuts.

Acceptance: stale attempts cannot corrupt current playback; failures do not leave perpetual tuning; fixture audio demonstrably plays in production browser tests.

### 4. Globe and cat pins

- Add failing geometry tests for known coordinates, texture/marker alignment, antimeridian-crossing polygons, backside occlusion, marker budgeting, and preserving camera state through catalog updates.
- Extract texture construction and pin layout behind focused interfaces. Correct any orientation or seam defects demonstrated by tests, then apply the proposed atlas palette and restrained lighting.
- Create an original vector Karamel face with clear ears, warm caramel fur, a simple muzzle, and strong contrast. Use it as the source for sprite textures and matching UI icons; avoid emoji-dependent rendering.
- Use compact dots or clusters at world scale, cat pins when zoomed closer, and a recognizable selected cat at every scale. Keep the location anchor accurate even when labels or pin art are offset. Separate visual pin size from a practical pointer hit target.
- Group overlapping locations and open a station chooser when a cluster is selected. Prevent drag gestures from selecting pins and prevent selection through the globe.
- Add deterministic browser visual checks for default, selected, dense-region, mobile, and reduced-motion states. Verify a usable list when WebGL is unavailable. Check disposal and repeat route entry.

Acceptance: accurate readable geography, identifiable cats, usable dense regions, and stable camera behavior on desktop and mobile.

### 5. Place labels

- Begin with localized country names from a bundled country-ID/ISO mapping and tested interior label anchors. Show only front-facing labels with zoom thresholds and collision filtering; selected locations take priority.
- At closer zoom, show station name and verified locality. Rename directory `state` to region in the model and UI. Do not invent cities or silently present regions as cities.
- Keep true city labels optional until a licensed bundled city source or other trustworthy mapping is selected. Avoid runtime reverse geocoding and its additional network/privacy cost.
- Add failing tests for language switching, missing place data, collision priority, zoom visibility, occlusion, and accessible selected-station details. Use safe text rendering for directory names.

Acceptance: labels improve orientation without obscuring pins or misrepresenting location accuracy.

## Verification and completion

For each implementation slice, retain evidence of the red/green test cycle. Run `pnpm format` across the whole project, inspect its diff, then run `pnpm format:check`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, and relevant `pnpm test:e2e` journeys. Extend production container verification to include radio policy headers and actual browser fetching/playback under Caddy. The current POSIX container smoke script needs a suitable shell on Windows; report unavailable tooling rather than skipping silently.

Use deterministic fixtures for automated success/failure tests and real external stations only for dated manual smoke checks. Verify English/Turkish, 320px mobile layout, keyboard traversal, reduced motion, no-WebGL behavior, and no sensitive logging. Distinguish local validation, production-container validation, and live deployment evidence.

## TDD skill availability

The requested skill was initially absent locally. Before implementation, the agent found and read [obra/superpowers test-driven-development](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/SKILL.md) and its `writing-good-tests.md` guide, then used its red/green/refactor workflow. It was read for this task rather than installed as a global plugin.

## Implementation record

- Production browser regressions first demonstrated blocked directory fetches and audio under the original Caddy policy. The permitted directory origins and explicit HTTPS media rule fixed both while unrelated fetches remained blocked.
- Directory regressions demonstrated primary-host failure, malformed entries and URLs, missing deadlines, misidentified regions, lost HLS metadata, and cross-country records. The bounded mirror client and normalization changes made those tests pass.
- Component regressions demonstrated late play rejection corrupting a newer station or stopped player, indefinite tuning/buffering, continued animation after stream end, intercepted native Tab/Space, missing retry actions, and retrying an outdated stream URL. Playback ownership and recovery now cover these cases.
- Geometry and browser regressions cover date-line wrapping, horizon visibility, bounded marker selection, grouping, selected-label priority, localized names, vector pin presentation, and no-WebGL recovery. A layout regression demonstrated the canvas overlapping the station panel; the globe now has its own area. A real pointer regression demonstrated that an eight-pixel drag inside a pin started playback; selection now rejects drags.
- Zoom regression testing exposed starter stations moving offscreen. The north-facing initial camera now retains their useful close-zoom view and selection preserves their screen position.
- Live sampling found the old SomaFM starter failed in Chromium at both current endpoints. Radio Swiss Jazz's official HTTPS stream played successfully; a failing fallback browser test preceded the starter replacement.
- Country labels ship with 40 overview anchors. True city discovery and a browser HLS library remain optional follow-ups; region data is not presented as a verified city. City data was explicitly optional in the approved scope.
- The production test launcher supports native Caddy and the exact Docker image. CI includes the Docker browser suite, with cleanup limited to the uniquely named and labeled test container.

Final checks passed: 144 unit/component tests, 13 standard browser journeys, 10 production Docker browser tests, type checking, linting, formatting, production build, and container smoke checks. Dated live-service evidence and the remaining non-blocking bundle-size warning are recorded in the feature documentation. The smoke check's HTTP binding was corrected after a failing Host-header check exposed its localhost-only test configuration.

## Sources

- [Radio Browser API](https://docs.radio-browser.info/): directory fields, resolved stream URLs, health checks, and service limitations.
- [MDN connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src): permitted fetch destinations.
- [MDN media-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/media-src): audio permissions and fallback to default-src.
