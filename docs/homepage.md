# Homepage discovery

The homepage presents seven experiences in a masonry layout with two columns at
768px and wider, and one column on smaller screens. Cards keep their natural
heights. Resizing, loaded fonts, and language changes recalculate their placement.
All feature illustrations align with the left edge of the card text in a shared
200px-high area. SVGs preserve their proportions. Pati Picasso uses an easel with
a cat sketch, paint palette, and brush to convey the drawing experience.
The seasonal spotlight puts Tombala first. The other cards follow in DOM and keyboard order, starting with Hangman, then Enigma, Record Room, World Radio, Pati Picasso, Sudoku and the Password Game. Turning off newYearTheme returns Tombala to the end of the grid.

Hovering or focusing a card lifts it and gently tilts its decorative illustration.
Keyboard focus retains a visible ring. Reduced-motion preferences disable these
transforms and transitions, while shadow and focus feedback remain available.
There is no autoplay animation or new dependency. Browsers without ResizeObserver
display an ordinary responsive grid.

Verification: `pnpm exec playwright test e2e/homepage.spec.ts` covers desktop
placement, mobile overflow, bilingual actions, keyboard order, navigation, and
motion preferences. The full repository checks also apply.
