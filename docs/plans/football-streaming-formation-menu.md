# Styled formation picker and clear mode actions

Remove the streaming sidebar toggle and its unused overlay state. Keep the ordinary editor sidebar available after exiting streaming.

Replace the streaming native formation select with a focused FormationPicker component. Use a text trigger and a themed scrollable menu of radio-style choices, with selection indication, arrow/Home/End keyboard navigation, Escape dismissal and focus restoration. Outside clicks dismiss the menu. Reuse the existing formation callback.

Change the existing clickable mode indicator to action labels in English and Turkish: switch to arrow mode or player mode. Preserve A shortcut, active mode state and drawing behavior.

Add failing browser coverage for menu selection, keyboard and dismissal behavior, absence of sidebar action, and clicking the mode button without shortcuts. Update existing assertions and verify all football journeys plus formatting, unit tests, type checking, lint and build.
