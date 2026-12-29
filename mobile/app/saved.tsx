import { Page, T, LessonRow } from "../src/ui";
import { useApp } from "../src/store";
import lessons from "../lessons.json";
export default function Saved() {
  const p = useApp((s) => s.progress);
  return (
    <Page title="Saved lessons" pull back>
      {!p.saved.length && <T>Tap the bookmark in a lesson to keep it here.</T>}
      {lessons
        .filter((l) => p.saved.includes(l.id))
        .map((l) => (
          <LessonRow key={l.id} item={l} />
        ))}
    </Page>
  );
}
