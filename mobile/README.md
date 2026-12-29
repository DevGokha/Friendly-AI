# Friendly AI mobile

Standalone Expo SDK 54 app for Android and iOS. This folder can be built independently. Keep the web app deployed at friendly-ai.pinkwombat32.chatgpt.site for the account API.

## Local build

1. Install Node 22.13+ or Node 24 LTS, then run `npm ci`. For Android install Android Studio, Android SDK 36 and JDK 17. For iOS use macOS with Xcode and CocoaPods.
2. In Firebase project friendly-ai-de156, open Authentication → Sign-in method → Google → Web SDK configuration. Copy the public web OAuth client ID ending in apps.googleusercontent.com. Create a local .env file with `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id`. Never include OAuth secrets or service account keys.
3. For Android register com.devgokha.friendlyai with the signing certificate SHA-1 in the same Firebase project. To create the local native project use `npx expo prebuild -p android`, then from android run `gradlew.bat signingReport` on Windows or `./gradlew signingReport` on macOS/Linux. Add the release certificate separately before distributing a signed build. Use a device with Google Play services and run `npm run android` in the mobile directory.
4. For iOS register the bundle ID com.devgokha.friendlyai in that project and add `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your-ios-client-id` to .env. Use the iOS OAuth client ID for this bundle. Run `npm run ios` on macOS. Rebuild native projects after client or scheme changes.
5. Use a development build. Expo Go lacks the native Google Sign-In module. No paid cloud build service is required.

## Checks

Run `npm run check`, `node test.cjs` and `npx expo export --platform all`. The test uses mock network and Google responses plus real in-memory SQLite. Exports contain JavaScript and assets only.

On a device, verify the login gate, cancel Google login, then sign in using the same account as the website. Save a lesson and complete a quiz, refresh the web app and confirm the same lesson IDs. Pull down on Learn to retrieve web changes. Check sign-out and restart with a second account. Native HTTP cookie persistence across restarts depends on platform behavior.

## Scope

The app exchanges a native Google credential through Firebase Authentication REST and uses the existing Worker session cookie. Internet is required for account restoration and progress writes. Concurrent edits on two devices may overwrite one another. Lesson content ships with the app. The sign-in gate controls UI access but cannot keep bundled text confidential. Run `npm run lessons` from the repository mobile folder to regenerate lessons.json and icon.png from sibling web sources. The included snapshot works standalone.

Quiz Climb has 10 levels. Four correct answers out of five unlock the next level. Best scores live in per-learner SQLite on this device. The website's other games and passkeys remain web-only.

## Version 1.1.0

Home shows the next unfinished lesson, weekly check-ins and a rotating daily question. Learn groups all 50 lessons into 11 expandable topics. Games contains Quiz Climb. Awards shows levels, XP and seven badges. Profile controls dark mode and links to saved lessons. The ten-second introduction shortens to about two seconds on repeat launches.

Local SQLite stores visits, daily challenge wins and best quiz scores by account. Day boundaries follow the local calendar. Theme and intro settings are device preferences. Synced completions contribute 50 XP per lesson plus milestone bonuses. See src/rewards.ts for the formula. Reinstalling can erase local progress.

The Android debug build uses the developer's own ~/.android/debug.keystore via withLocalDebugKey.js. Verify the correct local fingerprint before testing OAuth. Build a separate signing configuration for public releases. Do not include credentials, .env.local or signing keys in the source archive.

## Version 1.2.0
The launch scene now uses measured safe-area dimensions, a landscape layout and a frame-driven animation. It fades after account restoration. The full intro runs on first open of 1.2, with a shorter repeat sequence. Reduced Motion bypasses the sequence. The sign-in form scrolls on small displays. Run node launch.test.cjs to check geometry in 60 configurations. To verify on hardware, cold-start after installation, rotate during startup, try Skip, then close and reopen. Repeat after enabling reduced motion.
