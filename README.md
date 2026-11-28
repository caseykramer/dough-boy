# dough-boy

An app for building recipes from bakers percentages.

A single-page app for saving pizza dough recipes and rescaling them.

- Enter ingredients as grams or baker's percentages; the other updates.
- Scale by number of servings or by total dough weight.
- Link recipes together (for example a biga or poolish). Tap a pre-ferment to see its quantities scaled to match.
- Shows total hydration, including water and flour inside pre-ferments.
- Recipes are stored in the browser (`localStorage`). Use "Move recipes between devices" on the home page to copy them between phone and computer.

Everything is in `index.html`, with no build step. Open it in a browser, or host it anywhere that serves static files.

Run the calculation tests with `node tests/logic.js`.
