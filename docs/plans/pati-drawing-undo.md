# Drawing undo

Continue on the dedicated Pati Picasso feature branch. Add an icon-only Undo button with localized accessible name and Ctrl+Z / Cmd+Z shortcut, active only for the drawer during drawing. Leave native text-editing undo and unrelated modified keys alone. Undo removes the last bucket fill or an entire brush gesture, including all streamed batches. Clear and new rounds reset undo history; no redo in this slice.

Keep optional bounded gesture IDs on strokes for grouping contiguous batches. Server-authoritative undo validates drawer, phase and round, returns a complete bounded board snapshot to everyone, and restores board point/fill capacity. Late joiners receive the resulting board. Finish any current pointer gesture before requesting undo and stop its streaming timer so later batches cannot reappear.

TDD: failing game tests for whole-gesture undo, fills, permissions, empty history and restored capacity; shortcut tests for Ctrl/Cmd-Z and native inputs. Browser coverage for button and shortcuts across host/guest/late join, continued drawing after undo, and existing bucket behavior. Update bilingual guidance, format the entire project, and run unit/server tests, lint/typecheck/build and relevant development/production browser checks.
