import "../global.css";
import { Stack } from "expo-router";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  AppState,
} from "react-native";
import {
  SafeAreaView,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp, login, restore, pref, savePref, checkDay } from "../src/store";
import { Bot, T, Button, useTheme } from "../src/ui";
import Launch, { Sky, midnight } from "../src/Launch";
export default function Root() {
  const { user, busy, error } = useApp(),
    c = useTheme();
  const [intro, show] = useState(true),
    [first] = useState(() => !pref("intro12")),
    [ready, setReady] = useState(false);
  useEffect(() => {
    void restore().finally(() => setReady(true));
    const tick = setInterval(checkDay, 30000);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") checkDay();
    });
    return () => {
      clearInterval(tick);
      sub.remove();
    };
  }, []);
  return (
    <SafeAreaProvider
      initialMetrics={initialWindowMetrics}
      style={{ backgroundColor: midnight }}
    >
      <StatusBar style={intro || !user || c.dark ? "light" : "dark"} />
      <View
        style={{ flex: 1 }}
        pointerEvents={intro ? "none" : "auto"}
        importantForAccessibility={intro ? "no-hide-descendants" : "auto"}
        accessibilityElementsHidden={intro}
      >
        {!user ? (
          <View style={{ flex: 1 }}>
            <Sky />
            <SafeAreaView style={{ flex: 1 }}>
              <ScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  padding: 24,
                  width: "100%",
                  alignSelf: "center",
                  maxWidth: 510,
                }}
              >
                <View
                  style={{
                    flexGrow: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                    paddingVertical: 26,
                  }}
                >
                  <Bot />
                  <Text
                    style={{
                      color: "white",
                      fontSize: 39,
                      fontWeight: "800",
                      textAlign: "center",
                    }}
                  >
                    Friendly <Text style={{ color: "#86FFE0" }}>AI</Text>
                  </Text>
                  <Text
                    style={{
                      color: "#DFD7FF",
                      fontSize: 17,
                      textAlign: "center",
                    }}
                  >
                    Learn a concept. Play a round.
                  </Text>
                </View>
                <View style={{ gap: 14, paddingBottom: 20 }}>
                  {!!error && <T color="#FFCEBA">{error}</T>}
                  {busy ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Button
                      label="Continue with Google"
                      icon="logo-google"
                      bright
                      action={login}
                    />
                  )}
                  <Text style={{ color: "#DFD7FF", textAlign: "center" }}>
                    Sign in or create your learner profile.
                  </Text>
                </View>
              </ScrollView>
            </SafeAreaView>
          </View>
        ) : (
          <SafeAreaView
            edges={["top"]}
            style={{ flex: 1, backgroundColor: c.bg }}
          >
            {!!error && (
              <View style={{ padding: 10, backgroundColor: "#FFE3D7" }}>
                <T color="#82240D">{error}</T>
              </View>
            )}
            <Stack
              key={user.id}
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: c.bg },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="lesson" />
              <Stack.Screen name="saved" />
              <Stack.Screen name="daily" />
            </Stack>
          </SafeAreaView>
        )}
      </View>
      {intro && (
        <Launch
          first={first}
          ready={ready}
          finish={() => {
            show(false);
            savePref("intro12", 1);
          }}
        />
      )}
    </SafeAreaProvider>
  );
}
