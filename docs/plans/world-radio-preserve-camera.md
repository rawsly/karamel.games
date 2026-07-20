# World radio camera preservation plan

## Goal

Keep the listener's globe zoom and viewing angle unchanged when selecting a station or when the selected country's station catalogue loads. Add comfortable volume control and verify the globe stands still during playback.

## Plan

1. Add regression tests for capturing and restoring the camera position and orbit target used by the globe.
2. Persist the current view outside the station-dependent Three.js scene lifecycle.
3. Restore that view whenever a station catalogue change rebuilds the scene.
4. Add an accessible volume slider, start streams at a comfortable default level, and test live volume changes.
5. Retain and verify the existing playback-state rotation lock.
6. Update the worldwide radio feature documentation and run the full project quality checks.

## Acceptance criteria

- Selecting a station does not reset the globe zoom.
- Selecting a station does not reset the globe viewing angle.
- Loading additional stations for the selected country also preserves the current view.
- The initial visit still uses the configured default camera position.
- Radio starts at a reduced volume and listeners can adjust it from the player.
- Automatic globe rotation remains disabled while a stream is tuning or playing.
