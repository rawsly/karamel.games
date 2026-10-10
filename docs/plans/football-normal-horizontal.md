# Horizontal normal football board

Use the same Home-left horizontal pitch in normal and streaming modes. Keep streaming state separate from pitch orientation so sidebar, fullscreen controls, and shortcuts retain their behavior. Fit the normal pitch to available width, including mobile, without changing streaming sizing.

First add a failing browser assertion for normal landscape orientation and team order. Then update orientation and layout, verify player movement and arrows in both modes, document the behavior, format the project, and run football browser tests, unit tests, lint, and production build with type checking.
