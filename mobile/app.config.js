const iosClient = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
module.exports = {
  name: "Friendly AI",
  slug: "friendly-ai",
  scheme: "friendlyai",
  version: "1.2.0",
  platforms: ["android", "ios"],
  icon: "./icon.png",
  userInterfaceStyle: "light",
  android: { versionCode: 3, package: "com.devgokha.friendlyai" },
  ios: { bundleIdentifier: "com.devgokha.friendlyai", supportsTablet: true },
  plugins: [
    "./withLocalDebugKey",
    "./withLaunchColors",
    "expo-router",
    "expo-sqlite",
    ...(iosClient
      ? [
          [
            "@react-native-google-signin/google-signin",
            { iosUrlScheme: iosClient.split(".").reverse().join(".") },
          ],
        ]
      : []),
  ],
};
