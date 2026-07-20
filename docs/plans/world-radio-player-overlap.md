# World radio player overlap fix plan

## Goal

Restore clear separation between the bottom-right player, Karamel host, and shortcut/volume content after the player grew taller.

## Plan

1. Reproduce and measure the overlap at desktop and narrow viewports.
2. Extend the end-to-end layout regression to cover every player row and the nearby host.
3. Reflow the desktop bottom-right composition so the player and host reserve independent space.
4. Keep the narrow player compact without allowing details, actions, volume, or shortcut guidance to collide.
5. Update feature documentation and validate visually plus the full automated suite.

## Acceptance criteria

- Player details and action buttons never overlap.
- Volume and shortcut rows remain inside the player bounds.
- The desktop Karamel host does not overlap the player.
- The player stays within a 320px-wide viewport.
