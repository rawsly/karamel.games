# Interactive Enigma machine plan

Extend the existing local prototype with a responsive, dimensional CSS/HTML machine illustration rather than a static image. Keep real controls accessible to keyboard and touch without requiring WebGL. Draw an open wooden lid, metal chassis, ribbed rotor wheels and windows, historical QWERTZ key/lamp rows, and an illustrated plugboard whose cables reflect configured pairs.

Extract a focused EnigmaMachine component. Keys append letters through the existing message callback; active input key and output lamp reflect the current transform. Rotor arrows change the initial positions and clear the current message, with explicit bilingual guidance; displayed wheels show current positions after encryption. Provide a view toggle between overhead and perspective. Use short rotor/key motion and respect reduced motion. Leave existing message exchange and settings controls available below the machine.

TDD: fail on machine-key encryption, rotor adjustment/reset, and view toggling before implementing. Add browser checks for the controls, matching settings, narrow-screen overflow, reduced motion, and desktop/mobile screenshots. Run the project formatter, full unit tests, lint, type checking, build, and browser journeys. Document the new controls and visual limits (stylized drawing, not an exact museum replica or a freely orbiting 3D model).
