import { useState } from "react";
import { View, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { topics } from "../../src/rewards";
import { useApp } from "../../src/store";
import { T, Page, s, Meter, Card, useTheme, LessonRow } from "../../src/ui";
export default function Learn() {
  const c = useTheme(),
    { done } = useApp((s) => s.progress);
  const [search, set] = useState(""),
    [active, expand] = useState(() =>
      topics.findIndex((t) => t.items.some((q) => !done.includes(q.id))),
    );
  const term = search.toLowerCase().trim();
  const groups = topics
    .map((t, i) => ({
      ...t,
      i,
      visible: t.items.filter((x) =>
        [t.name, x.title, x.summary].join(" ").toLowerCase().includes(term),
      ),
    }))
    .filter((t) => t.visible.length);
  return (
    <Page title="Learning path" pull>
      <T color={c.sub}>
        {done.length} of 50 lessons complete · {topics.length} topics
      </T>
      <Meter value={done.length / 50} />
      <TextInput
        style={{
          backgroundColor: c.panel,
          color: c.ink,
          borderColor: c.line,
          borderWidth: 1,
          borderRadius: 16,
          padding: 15,
          fontSize: 16,
        }}
        value={search}
        onChangeText={set}
        placeholder="Find a lesson or topic"
        placeholderTextColor={c.sub}
      />
      {!groups.length && <T>No results. Try a different topic.</T>}
      {groups.map(({ name, items, visible, i }) => {
        const n = items.filter((l) => done.includes(l.id)).length,
          open = !!term || active === i;
        return (
          <Card key={name}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => {
                set("");
                expand(open ? -1 : i);
              }}
              style={s.row}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 16,
                  backgroundColor: n === items.length ? c.mint : c.soft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T color={n === items.length ? c.green : c.violet} bold>
                  {n === items.length ? "✓" : String(i + 1).padStart(2, "0")}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <T bold size={17}>
                  {name}
                </T>
                <T size={13} color={c.sub}>
                  {n}/{items.length} lessons ·{" "}
                  {Math.round((n / items.length) * 100)}%
                </T>
              </View>
              <Ionicons
                name={open ? "chevron-up" : "chevron-down"}
                color={c.sub}
                size={18}
              />
            </Pressable>
            <Meter value={n / items.length} />
            {open && visible.map((l) => <LessonRow key={l.id} item={l} />)}
          </Card>
        );
      })}
    </Page>
  );
}
