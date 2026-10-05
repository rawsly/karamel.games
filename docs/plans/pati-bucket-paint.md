# Bucket painting

Continue on the dedicated Pati Picasso feature branch. Add brush/bucket tool selectors and B/F shortcuts, keeping E eraser and existing ink/size shortcuts. Clicking with the bucket fills the connected region in the chosen color; a closed outline contains the fill, while an open outline lets it spread. White can refill a region to erase it.

Keep an ordered, bounded board operation history (strokes and fill seeds), replayed on the fixed 900x600 canvas for everyone and late joiners. Use an iterative, bounded four-connected pixel flood fill with a small color tolerance to cover antialiased edges without crossing solid outlines. Treat transparent canvas as white. The server validates finite normalized seed/color, drawer/phase/round permissions, and operation caps; add a per-client fill rate limit to bound expensive redraws. No image uploads or raster payloads.

TDD: failing pixel-region tests (closed shape/background/same color/bounds), game authority/history tests and shared browser journeys (closed triangle green, outside unchanged, full background, late join, clear, mouse/touch). Add bilingual labels and help. Run formatter, unit/server tests, lint/typecheck/build and development/production browser checks.
