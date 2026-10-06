# Visible arrowheads

Arrow lines currently render below players to preserve player dragging, which also
hides arrowheads at attached endpoints. Render the arrowheads in a separate visual
layer above the markers, with pointer events disabled. Keep line selection and
endpoint editing in the existing interactive layer. Resolve attached endpoints
for the head layer too, including live edits and drawing previews.

First add a failing browser assertion for visible head layering and pointer-event
pass-through. Verify player dragging still moves the attached arrow and its head.
Update EN/TR feature documentation, format the whole project and run unit tests,
football browser tests, type checking, lint and production build.
