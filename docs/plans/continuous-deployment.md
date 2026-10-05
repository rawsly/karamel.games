# Continuous production deployment

## Goal

Publish pushes to `main` to the existing Lightsail instance after all required
CI checks pass. Preserve manual deployment, production environment secrets,
serialized deployments, immutable releases, and the existing host Caddy setup.

## Implementation

1. Add a failing workflow regression test for the main-only push trigger,
   reusable CI dependency, production environment, and deployment serialization.
2. Add the main push trigger to the existing deployment workflow.
3. Document automatic deployment and manual retries in the runbook and README.

## Verification

Confirm the regression test fails before the workflow edit and passes afterward.
Format the full project, run unit tests, lint, type checking, production build,
and Playwright journeys. Inspect hosted CI and the manually dispatched current
main deployment, then verify the public health endpoint. Automatic deployment
becomes active when this workflow change reaches `main`.
