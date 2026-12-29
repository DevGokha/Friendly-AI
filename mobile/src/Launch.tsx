import { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, Pressable, AppState } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  useFrameCallback,
  useReducedMotion,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { launchLayout } from "./launchLayout";

export const midnight = "#100E2B";
const mint = "#86FFE0";
const center = { alignItems: "center", justifyContent: "center" } as const;
const circle = (d: number) => ({ width: d, height: d, borderRadius: d / 2 });
const ease = (t: number, a: number, b: number) => {
  "worklet";
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
type Clock = SharedValue<number>;

export function Sky() {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: midnight, overflow: "hidden" },
      ]}
    >
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            top: i === 0 ? "-30%" : i === 1 ? "52%" : "20%",
            left: i === 0 ? "-58%" : i === 1 ? "48%" : "-20%",
            width: "145%",
            aspectRatio: 1,
            ...center,
          }}
        >
          {Array.from({ length: 16 }, (_, j) => (
            <View
              key={j}
              style={{
                position: "absolute",
                width: (100 - j * 5 + "%") as `${number}%`,
                aspectRatio: 1,
                borderRadius: 2000,
                backgroundColor:
                  i === 1 ? "rgba(26,199,206,0.013)" : "rgba(116,70,255,0.024)",
              }}
            />
          ))}
        </View>
      ))}
      {Array.from({ length: 42 }, (_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            top: (((i * 37 + 7) % 99) + "%") as `${number}%`,
            left: (((i * i * 19 + i * 47 + 2) % 99) + "%") as `${number}%`,
            ...circle(i % 6 === 0 ? 3 : 1.6),
            backgroundColor: i % 3 ? "#CFCDFF" : mint,
            opacity: 0.18 + (i % 5) * 0.1,
          }}
        />
      ))}
    </View>
  );
}
function Orbit({ d, t, index }: { d: number; t: Clock; index: number }) {
  const track = useAnimatedStyle(() => ({
    opacity: ease(t.value, 0.04 + index * 0.035, 0.29 + index * 0.03),
    transform: [
      {
        rotate:
          index * 112 +
          t.value * (index === 1 ? -420 : 300 + index * 50) +
          "deg",
      },
      { scale: 0.66 + 0.34 * ease(t.value, 0, 0.35) },
    ],
  }));
  const color = [mint, "#CAB6FF", "#FFCF83"][index];
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          ...circle(d),
          borderWidth: 1,
          borderColor: "#DCCFFF36",
          alignItems: "center",
        },
        track,
      ]}
    >
      <View
        style={{
          position: "absolute",
          top: -d * 0.052,
          ...circle(d * 0.104),
          backgroundColor: color + "26",
          ...center,
        }}
      >
        <View style={{ ...circle(d * 0.046), backgroundColor: color }} />
      </View>
      <View
        style={{
          position: "absolute",
          bottom: -2,
          ...circle(4),
          backgroundColor: color,
        }}
      />
    </Animated.View>
  );
}
function Mascot({ d, t }: { d: number; t: Clock }) {
  const bob = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: ease(p, 0, 0.14),
      transform: [
        {
          translateY:
            d * (0.05 * Math.sin(p * 14) + 0.2 * (1 - ease(p, 0, 0.19))),
        },
        { scale: 0.72 + 0.28 * ease(p, 0, 0.19) },
        { rotate: Math.sin(13 * p) * 6 + "deg" },
      ],
    };
  });
  const eyes = useAnimatedStyle(() => {
    const p = t.value;
    return {
      transform: [
        { translateX: d * 0.018 * Math.sin(14 * p) },
        {
          scaleY: interpolate(
            p,
            [0, 0.16, 0.24, 0.38, 0.393, 0.41, 0.72, 0.733, 0.75, 1],
            [0.12, 0.12, 1, 1, 0.1, 1, 1, 0.1, 1, 1],
          ),
        },
      ],
    };
  });
  return (
    <Animated.View
      style={[{ position: "absolute", width: d, height: d, ...center }, bob]}
    >
      <View
        style={{
          ...circle(d * 0.095),
          backgroundColor: "#FFCB79",
          borderWidth: d * 0.018,
          borderColor: "#FFE5B6",
        }}
      />
      <View
        style={{
          width: d * 0.026,
          height: d * 0.077,
          backgroundColor: "#B7AEFA",
        }}
      />
      <View
        style={{
          width: d,
          height: d * 0.35,
          borderRadius: d * 0.14,
          backgroundColor: "#8B78F9",
          position: "absolute",
        }}
      />
      <View
        style={{
          width: d * 0.87,
          height: d * 0.61,
          borderRadius: d * 0.25,
          backgroundColor: "#F4F2FF",
          borderBottomWidth: d * 0.045,
          borderBottomColor: "#B4AAFD",
          ...center,
        }}
      >
        <View
          style={{
            width: d * 0.73,
            height: d * 0.424,
            borderRadius: d * 0.18,
            backgroundColor: "#191842",
            ...center,
          }}
        >
          <Animated.View
            style={[{ flexDirection: "row", gap: d * 0.19 }, eyes]}
          >
            {[0, 1].map((i) => (
              <View
                key={i}
                style={{
                  width: d * 0.072,
                  height: d * 0.128,
                  borderRadius: d * 0.04,
                  backgroundColor: mint,
                }}
              />
            ))}
          </Animated.View>
          <View
            style={{
              width: d * 0.13,
              height: d * 0.063,
              borderBottomLeftRadius: d * 0.07,
              borderBottomRightRadius: d * 0.07,
              borderWidth: d * 0.018,
              borderTopWidth: 0,
              borderColor: mint,
              marginTop: d * 0.028,
            }}
          />
        </View>
      </View>
      <View
        style={{
          width: d * 0.43,
          height: d * 0.15,
          marginTop: d * 0.038,
          borderRadius: d * 0.08,
          backgroundColor: "#A69AFF",
          ...center,
        }}
      >
        <View
          style={{
            height: d * 0.036,
            width: d * 0.19,
            backgroundColor: mint,
            borderRadius: 20,
          }}
        />
      </View>
    </Animated.View>
  );
}
function Phrase({
  t,
  i,
  label,
  font,
}: {
  t: Clock;
  i: number;
  label: string;
  font: number;
}) {
  const fade = useAnimatedStyle(() => {
    const p = t.value;
    const start = [0.18, 0.43, 0.68][i],
      end = start + 0.24;
    return {
      opacity:
        ease(p, start, start + 0.06) *
        (i === 2 ? 1 : 1 - ease(p, end - 0.055, end)),
      transform: [{ translateY: 8 * (1 - ease(p, start, start + 0.065)) }],
    };
  });
  return (
    <Animated.Text
      numberOfLines={1}
      adjustsFontSizeToFit
      maxFontSizeMultiplier={1.12}
      style={[
        {
          position: "absolute",
          width: "100%",
          textAlign: "center",
          color: "#E1DBFF",
          fontSize: font,
          fontWeight: "500",
        },
        fade,
      ]}
    >
      {label}
    </Animated.Text>
  );
}

export default function Launch({
  ready,
  first,
  finish,
}: {
  ready: boolean;
  first: boolean;
  finish: () => void;
}) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [complete, setComplete] = useState(false);
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? 1 : 0),
    opacity = useSharedValue(1),
    active = useSharedValue(AppState.currentState !== "background");
  const duration = first ? 9450 : 2900;
  const measured = box.height > 0 && box.width > 0;
  const onFinish = useRef(finish);
  const end = () => onFinish.current();
  useEffect(() => {
    const sub = AppState.addEventListener(
      "change",
      (state) => (active.value = state === "active"),
    );
    return () => sub.remove();
  }, []);
  const done = () => setComplete(true);
  useFrameCallback((frame) => {
    if (!active.value || !measured || p.value >= 1 || complete) return;
    p.value = Math.min(
      1,
      p.value + Math.min(50, frame.timeSincePreviousFrame ?? 0) / duration,
    );
    if (p.value === 1) runOnJS(done)();
  });
  useEffect(() => {
    if (ready && (complete || reduced))
      opacity.value = withTiming(
        0,
        { duration: reduced ? 0 : 550, easing: Easing.inOut(Easing.quad) },
        (ok) => {
          if (ok) runOnJS(end)();
        },
      );
  }, [ready, complete, reduced]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const reveal = useAnimatedStyle(() => ({
    opacity: ease(p.value, 0.055, 0.21),
    transform: [{ translateY: 12 * (1 - ease(p.value, 0.055, 0.21)) }],
  }));
  const bar = useAnimatedStyle(() => ({
    width: (p.value * 100 + "%") as `${number}%`,
  }));
  const { size, title, caption, wide, textWidth } = launchLayout(
    box.width,
    box.height,
  );
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: midnight, zIndex: 10 },
        fade,
      ]}
    >
      <Sky />
      <SafeAreaView style={{ flex: 1 }}>
        <View
          style={{ flex: 1 }}
          onLayout={(e) => setBox(e.nativeEvent.layout)}
        >
          {measured && (
            <View
              style={{
                flex: 1,
                flexDirection: wide ? "row" : "column",
                ...center,
              }}
            >
              <View
                accessible={false}
                style={{ width: size, height: size, ...center }}
              >
                {[0.84, 0.68, 0.52].map((v, i) => (
                  <Orbit key={i} d={size * v} t={p} index={i} />
                ))}
                <Mascot d={size * 0.41} t={p} />
              </View>
              <Animated.View style={[{ width: textWidth, ...center }, reveal]}>
                <Text
                  maxFontSizeMultiplier={1.08}
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  style={{
                    color: "white",
                    fontSize: title,
                    fontWeight: "800",
                    letterSpacing: -title * 0.035,
                    textAlign: "center",
                  }}
                >
                  Friendly <Text style={{ color: mint }}>AI</Text>
                </Text>
                <View
                  style={{ height: caption * 2.5, width: "100%", ...center }}
                >
                  {(first
                    ? [
                        "Explore how AI works",
                        "Practice with real examples",
                        "Learn a concept. Play a round.",
                      ]
                    : ["Learn a concept. Play a round."]
                  ).map((l, i) => (
                    <Phrase
                      key={i}
                      t={p}
                      i={first ? i : 2}
                      label={l}
                      font={caption}
                    />
                  ))}
                </View>
              </Animated.View>
            </View>
          )}
          <View style={{ height: 60, ...center }}>
            <View
              style={{
                width: "34%",
                maxWidth: 172,
                height: 3,
                borderRadius: 3,
                backgroundColor: "#FFFFFF2D",
              }}
            >
              <Animated.View
                style={[
                  { height: 3, borderRadius: 3, backgroundColor: mint },
                  bar,
                ]}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={complete}
              onPress={done}
              style={{ height: 50, paddingHorizontal: 22, ...center }}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={{ color: "#DAD4FF", fontSize: 14 }}
              >
                {complete ? "Opening…" : "Skip intro"}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}
