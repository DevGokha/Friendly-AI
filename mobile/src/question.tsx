import { useState } from "react";
import { View, Pressable } from "react-native";
import { T, Card, s, useTheme } from "./ui";
import lessons from "../lessons.json";
export default function Question({
  q,
  onAnswer,
  locked = false,
  review = false,
}: {
  q: (typeof lessons)[number];
  onAnswer: (correct: boolean) => void;
  locked?: boolean;
  review?: boolean;
}) {
  const [answer, set] = useState(review ? q.correct : -1),
    c = useTheme();
  return (
    <Card>
      <T bold size={19}>
        {q.question}
      </T>
      {q.options.map((opt, i) => {
        const right = i === q.correct && (answer === q.correct || locked),
          wrong = i === answer && answer !== q.correct;
        return (
          <Pressable
            accessibilityRole="button"
            key={i}
            disabled={locked || answer === q.correct}
            onPress={() => {
              set(i);
              onAnswer(i === q.correct);
            }}
            style={[
              s.row,
              {
                padding: 14,
                borderRadius: 14,
                backgroundColor: right ? c.mint : wrong ? "#FFE7E4" : c.bg,
              },
            ]}
          >
            <T bold color={wrong ? "#A83224" : right ? c.green : c.violet}>
              {right ? "✓" : wrong ? "×" : "ABCD"[i]}
            </T>
            <T flex color={wrong ? "#842819" : c.ink}>
              {opt}
            </T>
          </Pressable>
        );
      })}
      {answer !== -1 && (
        <View accessibilityLiveRegion="polite">
          <T bold color={answer === q.correct ? c.green : c.sub}>
            {answer === q.correct
              ? "Correct!"
              : locked
                ? "Review the highlighted answer"
                : "Try another answer"}
          </T>
          {(locked || answer === q.correct) && <T>{q.why}</T>}
        </View>
      )}
    </Card>
  );
}
