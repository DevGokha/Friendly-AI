import {
  Text,
  View,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useEffect, type ReactNode, type ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import { create } from "zustand";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { router } from "expo-router";
import lessons from "../lessons.json";
import { useApp, refresh, pref, savePref, update } from "./store";
import { rewards } from "./rewards";
const palette = (dark: boolean) =>
  dark
    ? {
        bg: "#101329",
        panel: "#1d2140",
        ink: "#F5F4FF",
        sub: "#B7BCD7",
        line: "#333956",
        soft: "#352D60",
        violet: "#BCABFF",
        green: "#6FEAC4",
        mint: "#154640",
      }
    : {
        bg: "#F6F6FD",
        panel: "#FFFFFF",
        ink: "#171932",
        sub: "#5D627B",
        line: "#E6E5F3",
        soft: "#EEE9FF",
        violet: "#6240D5",
        green: "#08745D",
        mint: "#DBF8EF",
      };
export const useTheme = create(() => ({
  dark: !!pref("night"),
  ...palette(!!pref("night")),
}));
export function theme(dark: boolean) {
  savePref("night", +dark);
  useTheme.setState({ dark, ...palette(dark) });
}
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  split: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  hero: {
    backgroundColor: "#352477",
    padding: 20,
    borderRadius: 26,
    overflow: "hidden",
    gap: 12,
  },
  card: { padding: 17, borderRadius: 22, borderWidth: 1, gap: 10 },
  button: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 8,
  },
});
export type Icon = ComponentProps<typeof Ionicons>["name"];
export function T({
  children,
  size = 15,
  color,
  bold = false,
  flex = false,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  bold?: boolean;
  flex?: boolean;
}) {
  const c = useTheme();
  return (
    <Text
      style={{
        fontSize: size,
        lineHeight: Math.ceil(size * 1.38),
        fontWeight: bold ? "800" : "400",
        color: color || c.ink,
        flexShrink: 1,
        ...(flex ? { flex: 1 } : {}),
      }}
    >
      {children}
    </Text>
  );
}
export function Page({
  children,
  title,
  pull = false,
  back = false,
  right,
}: {
  children: ReactNode;
  title: string;
  pull?: boolean;
  back?: boolean;
  right?: ReactNode;
}) {
  const c = useTheme(),
    busy = useApp((s) => s.busy);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{
        width: "100%",
        maxWidth: 720,
        alignSelf: "center",
        padding: 18,
        paddingBottom: 68,
      }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        pull ? (
          <RefreshControl
            refreshing={busy}
            onRefresh={refresh}
            tintColor={c.violet}
          />
        ) : undefined
      }
    >
      <Animated.View entering={FadeInDown.duration(280)} style={{ gap: 15 }}>
        <View style={s.split}>
          {back && (
            <Pressable
              accessibilityLabel="Back"
              hitSlop={10}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
            >
              <Ionicons name="arrow-back" size={26} color={c.ink} />
            </Pressable>
          )}
          <T flex size={back ? 20 : 26} bold>
            {title}
          </T>
          {right}
        </View>
        {children}
      </Animated.View>
    </ScrollView>
  );
}
export function Card({
  children,
  action,
}: {
  children: ReactNode;
  action?: () => void;
}) {
  const c = useTheme();
  const style = [s.card, { backgroundColor: c.panel, borderColor: c.line }];
  return action ? (
    <Pressable
      accessibilityRole="button"
      onPress={action}
      style={({ pressed }) => [style, { opacity: pressed ? 0.78 : 1 }]}
    >
      {children}
    </Pressable>
  ) : (
    <View style={style}>{children}</View>
  );
}
export function Button({
  label,
  action,
  disabled = false,
  soft = false,
  icon,
  bright = false,
}: {
  label: string;
  action: () => void;
  disabled?: boolean;
  soft?: boolean;
  icon?: Icon;
  bright?: boolean;
}) {
  const c = useTheme(),
    fg = bright ? "#132A36" : soft ? c.violet : "#fff";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={action}
      style={({ pressed }) => [
        s.button,
        {
          opacity: disabled ? 0.56 : pressed ? 0.76 : 1,
          backgroundColor: bright ? "#8FF4D4" : soft ? c.soft : "#6442DA",
        },
      ]}
    >
      {icon && <Ionicons name={icon} color={fg} size={19} />}
      <T color={fg} bold>
        {label}
      </T>
    </Pressable>
  );
}
export function Meter({
  value,
  hero = false,
}: {
  value: number;
  hero?: boolean;
}) {
  const c = useTheme(),
    v = useSharedValue(0);
  useEffect(() => {
    v.value = withTiming(Math.min(1, Math.max(0, value)), { duration: 600 });
  }, [value]);
  const fill = useAnimatedStyle(() => ({
    width: (v.value * 100 + "%") as `${number}%`,
  }));
  return (
    <View
      style={{
        backgroundColor: hero ? "#59479D" : c.line,
        height: 8,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={[
          {
            backgroundColor: hero ? "#8FF4D4" : c.violet,
            height: 8,
            borderRadius: 8,
          },
          fill,
        ]}
      />
    </View>
  );
}
export function Bot() {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(-7, { duration: 1400 }), -1, true);
  }, []);
  const a = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: "8deg" }],
  }));
  return (
    <Animated.View style={[{ alignItems: "center", width: 86 }, a]}>
      <View
        style={{
          backgroundColor: "#FFCB66",
          width: 10,
          height: 10,
          borderRadius: 6,
        }}
      />
      <View style={{ backgroundColor: "#C6BBFF", width: 4, height: 9 }} />
      <View
        style={{
          backgroundColor: "#EBE9FF",
          borderRadius: 23,
          padding: 8,
          borderBottomWidth: 5,
          borderBottomColor: "#B9ADFF",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 16,
            paddingHorizontal: 14,
            paddingVertical: 10,
            backgroundColor: "#1E1747",
            borderRadius: 18,
          }}
        >
          {[0, 1].map((n) => (
            <View
              key={n}
              style={{
                backgroundColor: "#77FCD6",
                width: 8,
                height: 14,
                borderRadius: 5,
              }}
            />
          ))}
        </View>
      </View>
      <View
        style={{
          backgroundColor: "#C0B5FF",
          borderRadius: 12,
          width: 45,
          marginTop: 4,
          alignItems: "center",
        }}
      >
        <Ionicons name="flash" size={20} color="#462483" />
      </View>
    </Animated.View>
  );
}
export function useStats() {
  const { progress, scores, days, wins, today } = useApp();
  return rewards(progress.done, scores, days, wins, today);
}
export function openLesson(id: number) {
  router.push({ pathname: "/lesson", params: { id } });
  void update(id, "last");
}
export function LessonRow({ item }: { item: (typeof lessons)[number] }) {
  const c = useTheme(),
    p = useApp((s) => s.progress),
    done = p.done.includes(item.id);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => openLesson(item.id)}
      style={[
        s.row,
        { paddingVertical: 12, borderTopWidth: 1, borderColor: c.line },
      ]}
    >
      <Ionicons
        name={done ? "checkmark-circle" : "ellipse-outline"}
        size={22}
        color={done ? c.green : c.sub}
      />
      <T flex bold>
        {item.title}
      </T>
      {p.saved.includes(item.id) && (
        <Ionicons name="bookmark" color={c.violet} size={18} />
      )}
      <Ionicons name="chevron-forward" color={c.sub} size={17} />
    </Pressable>
  );
}
