import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { T, Page, s, Meter, Card, useTheme, useStats } from "../../src/ui";
import { useApp } from "../../src/store";
export default function Awards() {
  const c = useTheme(),
    a = useStats(),
    p = useApp((s) => s.progress);
  return (
    <Page title="My achievements" pull>
      <View style={s.hero}>
        <T color="#8FF4D4" bold>
          LEVEL {a.level} · {a.xp} XP
        </T>
        <T color="white" size={25} bold>
          {a.title}
        </T>
        <Meter hero value={a.ratio} />
        <T color="#E2DCFF">
          {a.goal
            ? a.goal - a.xp + " XP to the next level"
            : "All levels unlocked"}
        </T>
      </View>
      <Card>
        <T bold size={18}>
          My progress
        </T>
        <T>
          {p.done.length}/50 lessons · {a.completed}/11 topics
        </T>
        <Meter value={p.done.length / 50} />
        <T>{a.cleared}/10 quiz levels cleared</T>
        <Meter value={a.cleared / 10} />
      </Card>
      <T size={20} bold>
        Badges · {a.badges.filter((b) => b[3]).length}/{a.badges.length}
      </T>
      {a.badges.map(([label, detail, icon, ok]) => (
        <Card key={label}>
          <View style={s.row}>
            <View
              style={{
                padding: 11,
                backgroundColor: ok ? c.mint : c.bg,
                borderRadius: 16,
              }}
            >
              <Ionicons name={icon} size={24} color={ok ? c.green : c.sub} />
            </View>
            <View style={{ flex: 1 }}>
              <T bold>{label}</T>
              <T color={c.sub} size={13}>
                {detail}
              </T>
            </View>
            <Ionicons
              name={ok ? "checkmark-circle" : "lock-closed-outline"}
              size={19}
              color={ok ? c.green : c.sub}
            />
          </View>
        </Card>
      ))}
      <Card>
        <T bold>How to earn XP</T>
        <T color={c.sub}>
          Daily visit +10 · Daily challenge +30{"\n"}Lesson with quiz +50 ·
          Topic +200{"\n"}Quiz level +50 · First 7-day streak +250{"\n"}All
          lessons +1,000
        </T>
        <T color={c.sub} size={13}>
          Each milestone counts once. Streaks, daily challenges and game scores
          stay on this device.
        </T>
      </Card>
    </Page>
  );
}
