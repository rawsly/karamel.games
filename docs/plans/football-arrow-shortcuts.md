# Arrow undo and drawing shortcut

Keep up to 100 snapshots of completed arrow edits. Ctrl+Z (Cmd+Z on Mac)
undoes additions, deletions and clear-all without changing players or formations.
Provide an Undo button for touch and keyboard discoverability. Undo first cancels
an unfinished stroke, and an empty history does nothing.

Use A as a drawing-mode toggle and make the drawing button toggle too. Switching
mode cancels a draft. Ignore shortcuts in inputs, selects, textareas, editable
content and open dialogs, and ignore repeated keydown events. Add EN/TR hints.
Verify failing tests first, then history order and input isolation, browser
shortcut journeys, formatting, unit tests, typecheck, lint and build.
