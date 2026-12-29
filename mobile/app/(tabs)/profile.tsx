import { View, Switch } from "react-native";
import { router } from "expo-router";
import {
  T,
  Page,
  s,
  Card,
  Button,
  useTheme,
  useStats,
  theme,
} from "../../src/ui";
import { useApp, refresh, logout } from "../../src/store";
export default function Profile() {
  const c = useTheme(),
    a = useStats(),
    { user, progress, busy } = useApp();
  return (
    <Page title="My profile">
      <Card>
        <View style={s.row}>
          <View
            style={{ backgroundColor: c.soft, padding: 18, borderRadius: 22 }}
          >
            <T color={c.violet} bold size={26}>
              {user?.name?.slice(0, 1).toUpperCase()}
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T bold size={21}>
              {user?.name}
            </T>
            <T color={c.sub}>
              {a.title} · {a.xp} XP
            </T>
          </View>
        </View>
      </Card>
      <Button
        icon="bookmark"
        label={"Saved lessons · " + progress.saved.length}
        action={() => router.push("/saved")}
      />
      <Button
        soft
        icon="stats-chart"
        label="My progress and awards"
        action={() => router.navigate("/awards")}
      />
      <Card>
        <View style={s.split}>
          <T bold>Dark mode</T>
          <Switch
            accessibilityLabel="Dark mode"
            value={c.dark}
            onValueChange={theme}
          />
        </View>
      </Card>
      <Card>
        <T bold>Google account</T>
        <T color={c.sub}>
          Saved lessons and completions sync with Friendly AI on the web. Pull
          down on Home to refresh.
        </T>
        <Button
          soft
          label="Refresh progress"
          action={refresh}
          disabled={busy}
        />
      </Card>
      <Button label="Sign out" action={logout} disabled={busy} />
    </Page>
  );
}
