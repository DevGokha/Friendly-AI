import { View, Pressable } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../../src/store";
import lessons from "../../lessons.json";
import {
  T,
  Page,
  s,
  Button,
  Bot,
  Meter,
  Card,
  useTheme,
  useStats,
  openLesson,
} from "../../src/ui";
export default function Home() {
  const { user, progress: p, days, wins, today } = useApp(),
    c = useTheme(),
    a = useStats();
  const next =
    lessons.find((l) => l.id === p.last && !p.done.includes(l.id)) ??
    lessons.find((l) => !p.done.includes(l.id));
  const won = wins.includes(today);
  return (
    <Page
      pull
      title={"Hi, " + (user?.name?.split(" ")[0] || "learner") + "!"}
      right={
        <Pressable
          accessibilityLabel="Saved lessons"
          onPress={() => router.push("/saved")}
          style={[
            s.row,
            { backgroundColor: c.soft, borderRadius: 15, padding: 12 },
          ]}
        >
          <Ionicons name="bookmark" color={c.violet} size={18} />
          <T bold color={c.violet}>
            {p.saved.length}
          </T>
        </Pressable>
      }
    >
      <View style={s.hero}>
        <View
          style={{
            width: 180,
            height: 180,
            position: "absolute",
            right: -28,
            top: -45,
            borderWidth: 23,
            borderRadius: 100,
            borderColor: "#48348D",
          }}
        />
        <View style={s.split}>
          <View style={{ flex: 1, gap: 6 }}>
            <T size={12} bold color="#A1F7DF">
              LEVEL {a.level} / {a.xp} XP
            </T>
            <T size={23} bold color="white">
              {a.title}
            </T>
            <T size={13} color="#DFD7FF">
              {a.goal
                ? a.goal - a.xp + " XP to level " + (a.level + 1)
                : "Top level reached"}
            </T>
          </View>
          <Bot />
        </View>
        <Meter value={a.ratio} hero />
      </View>
      <Card>
        <View style={s.split}>
          <View style={s.row}>
            <Ionicons name="flame" size={21} color="#F28338" />
            <T bold>{a.streak} day streak</T>
          </View>
          <T color={c.sub} size={13}>
            Last 7 days
          </T>
        </View>
        <View style={s.split}>
          {Array.from({ length: 7 }, (_, i) => {
            const d = today - 6 + i,
              ok = days.includes(d);
            return (
              <View key={d} style={{ alignItems: "center", flex: 1, gap: 6 }}>
                <T size={12} color={c.sub}>
                  {"SMTWTFS"[new Date(d * 86400000).getUTCDay()]}
                </T>
                <View
                  style={{
                    backgroundColor: ok ? c.mint : c.bg,
                    borderRadius: 20,
                    padding: 5,
                  }}
                >
                  <Ionicons
                    name={ok ? "checkmark" : "remove"}
                    size={16}
                    color={ok ? c.green : c.sub}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </Card>
      <View style={s.split}>
        <T bold size={19}>
          {p.last < 0 ? "Start learning" : "Continue learning"}
        </T>
        <T color={c.sub} size={13}>
          {p.done.length}/50 done
        </T>
      </View>
      {next ? (
        <Card>
          <T bold color={c.violet} size={13}>
            {next.category.toUpperCase()}
          </T>
          <T size={20} bold>
            {next.title}
          </T>
          <T color={c.sub}>{next.summary}</T>
          <Button
            label="Open lesson"
            icon="play"
            action={() => openLesson(next.id)}
          />
        </Card>
      ) : (
        <Button
          label="All lessons complete · Review"
          action={() => router.navigate("/learn")}
        />
      )}
      <Card action={() => router.push("/daily")}>
        <View style={s.row}>
          <Ionicons name="flash" size={26} color="#F6A51C" />
          <View style={{ flex: 1 }}>
            <T bold size={17}>
              Daily challenge
            </T>
            <T color={c.sub}>
              {won ? "Completed · Review answer" : "One question · +30 XP"}
            </T>
          </View>
          <Ionicons name="chevron-forward" color={c.sub} size={20} />
        </View>
      </Card>
      <Card action={() => router.navigate("/games")}>
        <View style={s.row}>
          <Ionicons name="game-controller" color={c.violet} size={29} />
          <T bold flex>
            Quiz Climb
          </T>
          <T color={c.sub}>{a.cleared}/10 cleared →</T>
        </View>
      </Card>
    </Page>
  );
}
