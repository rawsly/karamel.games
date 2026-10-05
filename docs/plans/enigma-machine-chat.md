# Machine-operated Enigma rooms implementation plan

## Authorized scope

Remove the settings form and message textareas. Operate all settings on the drawn machine: cycle rotor cartridges (swap duplicates to retain distinct rotors), turn initial windows, turn ring collars, and connect/disconnect plugboard sockets with two clicks. Keep reflector B fixed. Use machine keys or physical typing while the machine is focused; add space, backspace, clear, and a paper strip for input/output. Include bilingual guidance and keyboard/touch accessibility.

A connection switch joins the room for the completed setup. Lock settings while connecting/connected; leave before reconfiguring. Canonicalize plugboard pair direction/order and hash the full configuration (rotor order, rings, initial positions, fixed reflector, protocol version) in the browser. Send the hash in the WebSocket join frame, never in a URL. Use anonymous server-assigned participant IDs. Encrypt each message locally from the initial positions, relay ciphertext, decrypt locally with the locked settings. Treat disconnect explicitly and retain unsent drafts; do not silently resend or move users to another room.

## Architecture and limits

Add a focused pure settings module, client transport, UI room state, and Node `ws` relay. Attach the relay to the Vite HTTP server for dev/preview; add a private Docker Compose chat service behind Caddy `/ws/enigma`. No live production deployment is part of this request. Server holds only active memberships in memory, with no message history/logging or raw settings/plaintext. Enforce origin allowlist, payload/schema validation, room/member/global bounds, per-connection message rate, per-IP connection limits, join timeout, ping/pong cleanup, and slow-client disconnect. Client transcript is bounded and cleared on leave/reload. SHA-256 room hashes are rendezvous identifiers, not secure credentials. Enigma and guessable configurations do not provide secure private chat.

## TDD and verification

Fail first on settings canonicalization, rotor swap/wrap, plugboard pairing/removal/max ten; machine controls without fields; actual WebSocket matching-room delivery, room isolation, invalid frames/origins, leave cleanup and capacity. Implement minimal modules then refactor. Replace obsolete form-based unit/browser journeys with independent browser users configuring machines, joining identical/equivalent rooms, communicating both ways, and checking changed settings, disconnect and narrow-screen behavior. Verify network frames contain ciphertext and no raw settings/plaintext. Run formatter across project, all unit/server integration tests, typecheck, lint, build and E2E. Verify Docker integration if Docker is available; otherwise report the environmental blocker. Document EN/TR operation, privacy/availability and deployment requirements.
