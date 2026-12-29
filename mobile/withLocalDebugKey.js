const { withAppBuildGradle } = require("expo/config-plugins");

// Use Android Studio's per-user debug certificate for Firebase OAuth.
module.exports = (config) => withAppBuildGradle(config, (result) => {
  const gradle = result.modResults;
  const local = 'storeFile new File(System.getProperty("user.home"), ".android/debug.keystore")';
  gradle.contents = gradle.contents.replace("storeFile file('debug.keystore')", local);
  if (!gradle.contents.includes(local)) throw Error("Check the Android debug signing configuration");
  return result;
});
