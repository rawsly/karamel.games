# Player picker polish and player search

Keep the dialog header and search controls outside a scrolling results area. Filter the loaded squad immediately without provider requests. Add an explicit wider player search using API-Football, through the existing server cache and shared quota guard; never expose the key or fetch every page automatically.

Allow a searched player to occupy the selected slot without selecting a team. Preserve that custom selection and the slot coordinates when a squad is loaded, and prevent duplicate provider players within one side. Keep manual names available.

Verification follows red/green/refactor: server normalization/cache/quota and invalid input tests, custom assignment preservation tests, and browser coverage for squad filtering, scrolling header, wider search and keyboard/mobile behavior. Update English and Turkish feature guidance, format the entire project, then run tests, type checking, lint and production build.
