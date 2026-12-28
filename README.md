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

## No-billing sign-in

Passkeys work without Firebase. Google sign-in is optional. Keep Firebase on Spark, enable Google only, authorize friendly-ai.pinkwombat32.chatgpt.site, and configure FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID and FIREBASE_APP_ID on the Worker. Never enable phone authentication or attach billing for this setup.

For optional email codes, copy GmailSender.gs into a private Google Apps Script project on a dedicated free Gmail account. Run initializeSender once and authorize email delivery. Deploy as a web app executing as the owner, with access set to Anyone. Store its /exec URL as MAIL_SCRIPT_URL. Copy MAIL_SECRET from Script Properties directly into the Worker's private secret store. Keep it out of Git and chat. Keep that secret stable, as it also identifies email profiles. A change requires migrating profiles. Redeploy after configuration. The recipient sees the sender address.

The Worker caps delivery at 80 requests per rolling day, 16 per network address, six per Gmail address and one per minute per address. MailApp also checks the available Google quota. Codes expire after five minutes, allow five attempts and can be used once in the requesting browser. Google, Gmail code and passkey credentials create separate profiles. Use the same method to retain progress.
