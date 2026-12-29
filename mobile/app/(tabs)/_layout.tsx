import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../src/ui";
const tabs = [
  ["index", "Home", "home"],
  ["learn", "Learn", "book"],
  ["games", "Games", "game-controller"],
  ["awards", "Awards", "trophy"],
  ["profile", "Profile", "person"],
] as const;
export default function Layout() {
  const c = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.violet,
        tabBarInactiveTintColor: c.sub,
        tabBarStyle: { backgroundColor: c.panel, borderTopColor: c.line },
        tabBarLabelStyle: { fontWeight: "700", fontSize: 11 },
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => (
              <Ionicons name={icon} size={21} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
