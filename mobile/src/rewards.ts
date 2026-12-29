import lessons from "../lessons.json";
export const topics = Array.from(new Set(lessons.map((l) => l.category))).map(
  (name) => ({ name, items: lessons.filter((l) => l.category === name) }),
);
export function day(d = new Date()) {
  return Math.floor(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
  );
}
export const ranks = [
  "AI Beginner",
  "AI Explorer",
  "Data Detective",
  "ML Practitioner",
  "Neural Architect",
  "AI Engineer",
  "AI Researcher",
  "AI Master",
  "AI Expert",
  "AI Legend",
];
export const thresholds = [
  0, 250, 500, 1000, 2000, 3000, 4000, 5000, 6000, 7500,
];
export function rewards(
  done: number[],
  scores: number[],
  days: number[],
  wins: number[],
  today = day(),
) {
  const seen = new Set(days);
  let streak = 0,
    cursor = today - (seen.has(today) ? 0 : 1);
  while (seen.has(cursor--)) streak++;
  const completed = topics.filter((t) =>
    t.items.every((l) => done.includes(l.id)),
  ).length;
  const cleared = scores.filter((n) => n >= 4).length;
  const week = days.some((n) =>
    Array.from({ length: 7 }, (_, i) => seen.has(n - i)).every(Boolean),
  );
  const xp =
    new Set(done).size * 50 +
    completed * 200 +
    cleared * 50 +
    seen.size * 10 +
    new Set(wins).size * 30 +
    (week ? 250 : 0) +
    (done.length === 50 ? 1000 : 0);
  const level = thresholds.filter((n) => xp >= n).length;
  const goal = thresholds[level];
  const current = thresholds[level - 1];
  const badges = [
    ["First step", "Complete a lesson", "book", done.length > 0],
    ["Deep dive", "Finish one topic", "layers", completed > 0],
    ["On a roll", "Visit on 7 consecutive days", "flame", week],
    ["Sharp eye", "Ace a daily question", "flash", wins.length > 0],
    ["Flawless", "Score 5/5 in Quiz Climb", "diamond", scores.includes(5)],
    ["Summit", "Clear all 10 levels", "trophy", cleared === 10],
    ["Graduate", "Complete all 50 lessons", "school", done.length === 50],
  ] as const;
  return {
    xp,
    level,
    goal,
    ratio: goal ? (xp - current) / (goal - current) : 1,
    title: ranks[level - 1],
    streak,
    completed,
    cleared,
    badges,
  };
}
