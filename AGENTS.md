# Repository engineering rules

These rules apply to every contributor and coding agent working in this repository.

## Feature workflow

- Create a dedicated Git branch before implementing any new feature. Never implement a feature directly on the default branch.
- Create an implementation plan before writing feature code.
- Save every implementation plan as a Markdown document in `docs/` so the reasoning and intended verification remain part of the repository.
- Use test-driven development for every feature: add or update a test that fails for the missing behavior, confirm the failure, implement the smallest correct change, and then refactor with the tests passing.
- Add or update feature documentation in `docs/` as part of the same change.

## Quality requirements

- Follow the project's established architecture, accessibility standards, naming conventions, and security practices.
- Keep implementation details behind focused module interfaces and avoid unnecessary coupling or duplication.
- Do not log user input, secrets, or other sensitive data.
- Format the entire project with the configured formatter before considering work complete.
- Run the relevant automated tests, type checking, linting, and production build. Add end-to-end coverage for user journeys when appropriate.
- Do not declare a feature complete while validation is failing. Clearly report any environmental blocker that prevents a required check.
