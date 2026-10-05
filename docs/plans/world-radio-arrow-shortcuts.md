# World Radio arrow shortcuts

Replace `[` and `]` station cycling with Left and Right arrows. Retain Up/Down volume, slash search, native focus navigation, and editable/control arrow behavior. Update English/Turkish hints and feature guidance. First change the keyboard regression to fail on the missing arrow behavior, then implement and verify. Format the project and run automated tests, type checking, lint, build, and browser checks.

Implemented on `codex/world-radio-arrow-shortcuts`. The updated keyboard regression failed before implementation, then passed with Right/Left switching, retired bracket shortcuts, and native slider arrow behavior. Validation passed 146 unit/component tests, 14 browser journeys, type checking, lint, production build, formatting, and diff checks. The existing non-blocking bundle-size warning remains. No deployment performed.
