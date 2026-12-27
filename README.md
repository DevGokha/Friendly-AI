# Friendly AI

Run with Node 24 and npm. Install dependencies with `npm ci`, run `npm start` for local development, and run `npm run build` then `npm run preview` for the optimized version. The static website can also be served directly from dist with `python -m http.server 8000 --directory dist` at http://localhost:8000.

Deploy the contents of dist at the root of an HTTPS host. Choose Install app in the header or use the browser installation menu on Android or Share and Add to Home Screen in Safari on iPhone. Offline caching starts after the service worker installs. Close all open tabs to activate an updated build.

Edit individual lessons in src/lessons. Keep IDs stable and consecutive from zero. The order field controls navigation independently of the saved ID. Update src/Practice.tsx when moving exercises and adjust check.mjs for additional lessons or topics. The correct answer is a zero-based index. Add an illustration to src/Art.tsx for each new lesson. Run npm test before release.

Search filters titles, categories, summaries and diagram labels. The cutoff exercise uses fictional scores. Progress and bookmarks live in localStorage per device and origin. Export a backup from My progress before changing browsers. No account, analytics or AI inference services are needed.

The illustrations in public/reader.svg and the app icon were created for this project. Library icons and runtime software retain their licenses in public/THIRD-PARTY-NOTICES.txt. No public reuse license has been selected for the custom code or course material.

## Games

Open #games for the arcade or #game-sprint for the ten-stage Signal Sprint campaign. Tap the lane you want, use the arrow keys, or press 1, 2 or 3. Press P to pause. Effects are off by default. Four consecutive catches charge a shield. Level records and skill-game best scores are stored locally and are separate from the tutorial progress export.

Robot Route, Guess the Class and Fact Detective each unlock Pro and Expert when the preceding difficulty has a best score of at least three out of five. The tests check maze paths, checkpoint order, Sprint wave timing and star thresholds.

The AI challenges collection adds 18 games with three levels each. Earn one star per level and replay unlocked stages. Stars stay in localStorage on this browser. No remote AI service is used. The drawing game compares normalized strokes with templates. Prompt and retrieval exercises use curated answers. Robot Learning Arena uses tabular Q-learning. The driving game replays lane choices from demonstrations in a simplified simulation.
