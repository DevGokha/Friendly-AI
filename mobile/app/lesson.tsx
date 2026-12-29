import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, update } from "../src/store";
import { Page, s, Card, T, Button, Meter, useTheme } from "../src/ui";
import Question from "../src/question";
import lessons from "../lessons.json";
export default function Lesson() {
  const { id } = useLocalSearchParams(),
    l = lessons.find((l) => String(l.id) === id);
  return l ? (
    <Reader key={l.id} l={l} />
  ) : (
    <Page back title="Lesson unavailable">
      <T>Return to your learning path.</T>
    </Page>
  );
}
function Reader({ l }: { l: (typeof lessons)[number] }) {
  const { progress: p, busy } = useApp(),
    c = useTheme();
  const [show, toggle] = useState(false),
    [correct, check] = useState(false),
    [large, resize] = useState(false);
  const saved = p.saved.includes(l.id),
    done = p.done.includes(l.id);
  const go = (n: number) => {
    const id = lessons[n].id;
    router.replace({ pathname: "/lesson", params: { id } });
    void update(id, "last");
  };
  return (
    <Page
      back
      title={"Lesson " + (l.order + 1) + " of 50"}
      right={
        <View style={s.row}>
          <Pressable
            hitSlop={7}
            accessibilityLabel="Toggle larger text"
            onPress={() => resize(!large)}
          >
            <T bold color={c.violet} size={18}>
              Aa
            </T>
          </Pressable>
          <Pressable
            hitSlop={7}
            accessibilityLabel={saved ? "Unsave lesson" : "Save lesson"}
            disabled={busy}
            onPress={() => update(l.id, "saved")}
          >
            <Ionicons
              name={saved ? "bookmark" : "bookmark-outline"}
              color={c.violet}
              size={26}
            />
          </Pressable>
        </View>
      }
    >
      <Meter value={(l.order + 1) / 50} />
      <T bold color={c.violet}>
        {l.category}
      </T>
      <T bold size={26}>
        {l.title}
      </T>
      <View style={{ padding: 18, borderRadius: 16, backgroundColor: c.mint }}>
        <T color={c.green} bold>
          {l.flow.join("  →  ")}
        </T>
      </View>
      {l.body.split(/\n\n/).map((part, i) => (
        <T key={i} size={large ? 22 : 17}>
          {part}
        </T>
      ))}
      <Card>
        <T bold size={19}>
          Try it yourself
        </T>
        <T size={large ? 22 : 16}>{l.task}</T>
        <Button
          soft
          label={show ? "Hide solution" : "Reveal solution"}
          action={() => toggle(!show)}
        />
        {show && <T size={large ? 22 : 16}>{l.solution}</T>}
      </Card>
      <T bold size={19}>
        Knowledge check
      </T>
      <Question q={l} onAnswer={check} />
      {done ? (
        <T bold color={c.green}>
          ✓ Lesson complete · 50 XP earned
        </T>
      ) : (
        <Button
          label={
            correct
              ? "Complete lesson · +50 XP"
              : "Answer correctly to complete"
          }
          disabled={busy || !correct}
          action={() => update(l.id, "done")}
        />
      )}
      {l.order < 49 && (
        <Button
          disabled={busy}
          label="Next lesson →"
          action={() => go(l.order + 1)}
        />
      )}
      {l.order > 0 && (
        <Button
          disabled={busy}
          soft
          label="← Previous lesson"
          action={() => go(l.order - 1)}
        />
      )}
    </Page>
  );
}
