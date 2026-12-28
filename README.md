# Friendly AI

Run with Node 24 and npm. Install dependencies with `npm ci`. Run `npm start` to preview the sign-in page. Use `npm test`, `npm run build` and `node test-accounts.mjs` to check the games and exercise the bundled Worker with an isolated SQLite database.

Deploy dist/server/index.js as an ES module Worker with the D1 binding DB. Apply migrations under drizzle in order. The build includes the public assets in dist/client. Only the sign-in screen works without the Worker. Use HTTPS for passkeys and app installation. The installed app caches the sign-in page. Lesson HTML and the game bundle require an active session.

Edit individual lessons in src/lessons. Keep IDs stable and consecutive from zero. The order field controls navigation independently of the saved ID. Update src/Practice.tsx when moving exercises and adjust check.mjs for additional lessons or topics. The correct answer is a zero-based index. Add an illustration to src/Art.tsx for each new lesson. Run npm test before release.

Sign-in is required. Existing browser activity may be imported during registration. Signed-in profiles use discoverable passkeys and a server session. Sign in on the original site domain using the same passkey. There is no email recovery. Display names are editable and need not be unique. Account data includes the display name, public credential, bookmarks, progress, theme and game scores. Sign out before sharing a device. Account sync requires connectivity. Offline launches stay on the sign-in screen. Export a lesson backup from My progress before switching browsers.

The illustrations in public/reader.svg and the app icon were created for this project. Library icons and runtime software retain their licenses in public/THIRD-PARTY-NOTICES.txt. No public reuse license has been selected for the custom code or course material.

## Games

Open #games for the arcade or #game-sprint for the ten-stage Signal Sprint campaign. Tap the lane you want, use the arrow keys, or press 1, 2 or 3. Press P to pause. Effects are off by default. Four consecutive catches charge a shield. Level records and skill-game best scores are stored locally and are separate from the tutorial progress export.

Robot Route, Guess the Class and Fact Detective each unlock Pro and Expert when the preceding difficulty has a best score of at least three out of five. The tests check maze paths, checkpoint order, Sprint wave timing and star thresholds.

The AI challenges collection adds 18 games with three levels each. Earn one star per level and replay unlocked stages. Stars sync when signed in. No remote AI service is used. The drawing game compares normalized strokes with templates. Prompt and retrieval exercises use curated answers. Robot Learning Arena uses tabular Q-learning. The driving game replays lane choices from demonstrations in a simplified simulation.

## Google and SMS sign-in

Create a Firebase Web app and enable Google in Authentication. Authorize friendly-ai.pinkwombat32.chatgpt.site in Firebase Authentication settings. Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID and FIREBASE_APP_ID on the Worker from the public web app configuration, then redeploy. With no configuration the app keeps passkey sign-in. Each Firebase UID has a distinct profile. Existing passkey profiles remain separate.

Real SMS requires explicit billing approval. Before enabling it, configure the Firebase phone provider, spending alerts and allowed SMS regions. Use fictional Firebase test numbers first. Set FIREBASE_SMS_ENABLED to true only after approval and redeploy. This flag controls the app UI and token exchange. Disable SMS at the provider to prevent charges outside the app. No service account private key is used.
