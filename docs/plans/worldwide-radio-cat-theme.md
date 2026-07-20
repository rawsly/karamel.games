# Worldwide Radio: Cosmic Cat Theme Plan

## Goal

Make Worldwide Radio feel unmistakably at home in Karamel's arcade while preserving the globe's clarity and full-screen interaction.

## Scope

- Add Karamel as the radio host with a playful headphone treatment.
- Introduce cat-shaped celestial details, paw trails, and warmer caramel accents around the existing space scene.
- Rewrite the radio introduction and status copy in English and Turkish with a light cat-radio voice.
- Keep every decorative element pointer-transparent so globe orbit controls remain usable.
- Preserve reduced-motion behavior and accessible reading order.
- Document a recommended source and integration approach for the future station layer.

## TDD sequence

1. Add a route test for Karamel's listening-post content and cat-themed instructions.
2. Confirm the focused test fails against the existing radio page.
3. Add the themed host, decorative layer, and localized copy.
4. Run the focused test and refactor with it green.
5. Update the feature documentation with the station-data recommendation.

## Verification

- `pnpm test`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`
- `pnpm test:e2e`
- `pnpm format`
- `pnpm format:check`
- `git diff --check`
