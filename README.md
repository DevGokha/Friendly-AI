# Friendly AI

Run with Node 24 and npm. Install dependencies with `npm ci`, run `npm start` for local development, and run `npm run build` then `npm run preview` for the optimized version. The static website can also be served directly from dist with `python -m http.server 8000 --directory dist` at http://localhost:8000.

Deploy the contents of dist at the root of an HTTPS host. Choose Install app in the header or use the browser installation menu on Android or Share and Add to Home Screen in Safari on iPhone. Offline caching starts after the service worker installs. Close all open tabs to activate an updated build.

Edit individual lessons in src/lessons. Keep IDs stable and consecutive from zero. The order field controls navigation independently of the saved ID. Update src/Practice.tsx when moving exercises and adjust check.mjs for additional lessons or topics. The correct answer is a zero-based index. Add an illustration to src/Art.tsx for each new lesson. Run npm test before release.

Search filters titles, categories, summaries and diagram labels. The cutoff exercise uses fictional scores. Progress and bookmarks live in localStorage per device and origin. Export a backup from My progress before changing browsers. No account, analytics or AI inference services are needed.

The illustrations in public/reader.svg and the app icon were created for this project. Library icons and runtime software retain their licenses in public/THIRD-PARTY-NOTICES.txt. No public reuse license has been selected for the custom code or course material.
