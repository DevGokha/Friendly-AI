import { router } from "expo-router";
import { useApp, winDaily } from "../src/store";
import lessons from "../lessons.json";
import { Page, T, Button, useTheme } from "../src/ui";
import Question from "../src/question";
export default function Daily() {
  const { today, wins } = useApp(),
    c = useTheme(),
    won = wins.includes(today),
    q = lessons[today % lessons.length];
  return (
    <Page title="Daily challenge" back>
      <T bold color={c.violet}>
        {q.category} · {won ? "30 XP earned" : "+30 XP"}
      </T>
      <Question
        key={today}
        q={q}
        review={won}
        onAnswer={(ok) => {
          if (ok) winDaily(today);
        }}
      />
      {won && (
        <>
          <T>Come back tomorrow for a new question.</T>
          <Button
            label="View achievements"
            action={() => router.replace("/awards")}
          />
        </>
      )}
    </Page>
  );
}
