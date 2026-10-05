# Short Pati Picasso invitations

Continue on the dedicated feature branch. Use server-generated six-character lowercase letters/digits for new room links (for example `/pati-picasso?room=k7m2pa`). Allocate against the live-room map with bounded retries so collisions never join or overwrite another studio. Keep existing 32-character hexadecimal invitations and legacy create frames valid. Reject other room IDs consistently using a shared public validator.

TDD: verify the shared validator and a real WebSocket create without a client ID, join via its six-character ID, and collision rejection/legacy compatibility. The browser waits for the server-confirmed room ID before updating the share URL; discovery lists that same ID. Update bilingual guidance: links are invitations, rooms stay temporary, and shorter IDs are not passwords. Verify complete game journeys, including production containers, then format, tests, lint, typecheck and build.
