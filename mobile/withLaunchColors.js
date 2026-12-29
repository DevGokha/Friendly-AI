const { withAndroidColors, withAndroidStyles } = require("expo/config-plugins");
module.exports = (config) =>
  withAndroidStyles(
    withAndroidColors(config, (mod) => {
      for (const color of mod.modResults.resources.color || []) {
        if (color.$.name === "splashscreen_background") color._ = "#100E2B";
      }
      return mod;
    }),
    (mod) => {
      const splash = mod.modResults.resources.style.find(
        (s) => s.$.name === "Theme.App.SplashScreen",
      );
      if (splash)
        for (const item of splash.item || [])
          if (item.$.name === "android:windowBackground")
            item._ = "@color/splashscreen_background";
      const app = mod.modResults.resources.style.find(
        (s) => s.$.name === "AppTheme",
      );
      if (app) {
        app.item = (app.item || []).filter(
          (i) =>
            !["android:windowBackground", "android:statusBarColor"].includes(
              i.$.name,
            ),
        );
        for (const name of [
          "android:windowBackground",
          "android:statusBarColor",
        ])
          app.item.push({ $: { name }, _: "#100E2B" });
      }
      return mod;
    },
  );
