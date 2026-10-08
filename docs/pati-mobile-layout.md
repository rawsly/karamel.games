# Mobile Pati Picasso

On screens up to 640px, studio settings start collapsed. Tap the Studio settings / Atölye ayarları disclosure (or use Enter or Space on the keyboard) to show shared room settings. Desktop settings start expanded. Changing between mobile and desktop restores the corresponding default.

Public studio filters have 20px of space below the heading and refresh controls.

During another player's drawing turn, the guessing corner stays at the bottom with a short, scrollable message history and the guess input beside its submit button. Scroll to the canvas to see it and the guessing controls together. Disabled drawing tools are hidden on mobile; they remain available during your own drawing turn. The scoreboard follows the drawing and guessing areas, and page padding lets the final content scroll above the dock. The dock includes device safe-area padding; guess inputs use 16px text to avoid automatic input zoom on iPhones.

Solved players and spectators can still follow the drawing and messages, but their guess input stays disabled according to the existing game rules. Guessing becomes enabled only for eligible, unsolved players in an active drawing round. These layout changes add no storage or network data.

Browser coverage checks 320px filter spacing, keyboard expansion, shared canvas/input visibility at 375×667 and 320×568, mobile guess submission, horizontal overflow, drawer tools and desktop layout. Real device keyboard behavior should also be checked on iOS and Android before release.
