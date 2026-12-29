import { useState } from "react";
import { View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { record, useApp } from "../../src/store";
import { T, Page, s, Card, Button, Meter, useTheme } from "../../src/ui";
import Question from "../../src/question";
import lessons from "../../lessons.json";
function Stars({ points }: { points: number }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 3 }}>
      {[3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={points >= n ? "star" : "star-outline"}
          color={points >= n ? "#EDAA18" : c.sub}
          size={20}
        />
      ))}
    </View>
  );
}
export default function Games() {
  const { scores, wins, today } = useApp(),
    c = useTheme();
  const [level, start] = useState(-1),
    [step, advance] = useState(0),
    [points, score] = useState(0),
    [locked, lock] = useState(false),
    [best, prior] = useState(0);
  function play(i: number) {
    prior(scores[i] || 0);
    start(i);
    advance(0);
    score(0);
    lock(false);
  }
  if (level < 0)
    return (
      <Page title="Games">
        <Card action={() => router.push("/daily")}>
          <T bold color={c.violet}>
            Daily challenge →
          </T>
          <T>
            {wins.includes(today)
              ? "Completed today"
              : "Answer one question for 30 XP"}
          </T>
        </Card>
        <T bold size={22}>
          Quiz Climb
        </T>
        <T color={c.sub}>
          Get 4 of 5 right to unlock the next level. Earn a star at 3, 4 and 5
          correct answers.
        </T>
        {scores.map((n, i) => {
          const closed = i > 0 && scores[i - 1] < 4;
          return (
            <Card key={i} action={closed ? undefined : () => play(i)}>
              <View style={s.split}>
                <T bold size={17}>
                  Level {i + 1}
                </T>
                {closed ? (
                  <Ionicons
                    name="lock-closed-outline"
                    color={c.sub}
                    size={20}
                  />
                ) : (
                  <Stars points={n} />
                )}
              </View>
              <T color={closed ? c.sub : c.violet}>
                {closed
                  ? "Clear level " + i + " to unlock"
                  : (n ? "Best " + n + "/5 · Replay" : "Play") + " →"}
              </T>
            </Card>
          );
        })}
      </Page>
    );
  if (step === 5)
    return (
      <Page
        key="results"
        title={points >= 4 ? "Level cleared!" : "Keep practising"}
      >
        <Card>
          <Animated.View
            entering={ZoomIn.duration(420)}
            style={{ alignItems: "center", gap: 10, padding: 16 }}
          >
            <Ionicons
              name={points >= 4 ? "trophy" : "rocket"}
              size={52}
              color="#EDAA18"
            />
            <T bold size={36}>
              {points} / 5
            </T>
            <Stars points={points} />
            <T bold color={c.green}>
              {best < 4 && points >= 4
                ? "+50 XP · First clear"
                : "Best score " + Math.max(best, points) + "/5"}
            </T>
          </Animated.View>
        </Card>
        {points >= 4 && level < 9 && (
          <Button label="Next level →" action={() => play(level + 1)} />
        )}
        <Button soft label="Play again" action={() => play(level)} />
        <Button soft label="All levels" action={() => play(-1)} />
      </Page>
    );
  const q = lessons[level * 5 + step];
  return (
    <Page key={level + "-" + step} title={"Level " + (level + 1)}>
      <T bold color={c.violet}>
        QUESTION {step + 1} / 5 · {points} CORRECT
      </T>
      <Meter value={(step + Number(locked)) / 5} />
      <Question
        q={q}
        locked={locked}
        onAnswer={(ok) => {
          if (locked) return;
          const total = points + Number(ok);
          lock(true);
          score(total);
          if (step === 4) record(level, total);
        }}
      />
      {locked && (
        <Button
          label={step === 4 ? "See results" : "Next question →"}
          action={() => {
            lock(false);
            advance(step + 1);
          }}
        />
      )}
      <Button soft label="Leave round" action={() => play(-1)} />
    </Page>
  );
}
