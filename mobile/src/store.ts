import { create } from "zustand";
import { openDatabaseSync } from "expo-sqlite";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";

const origin = "https://friendly-ai.pinkwombat32.chatgpt.site";
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const db = openDatabaseSync("practice.db");
db.execSync(
  "CREATE TABLE IF NOT EXISTS stars (learner TEXT,level INTEGER,best INTEGER, PRIMARY KEY(learner,level))",
);
db.execSync(
  "CREATE TABLE IF NOT EXISTS visits (learner TEXT, day INTEGER, won INTEGER DEFAULT 0, PRIMARY KEY(learner,day)); CREATE TABLE IF NOT EXISTS preferences (name TEXT PRIMARY KEY, value INTEGER)",
);
function dateKey() {
  const d = new Date();
  return Math.floor(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
  );
}
function visits(id: string) {
  const today = dateKey();
  db.runSync(
    "INSERT OR IGNORE INTO visits(learner,day) VALUES (?,?)",
    id,
    today,
  );
  const rows = db.getAllSync<{ day: number; won: number }>(
    "SELECT day,won FROM visits WHERE learner=? ORDER BY day",
    id,
  );
  return {
    days: rows.map((r) => r.day),
    wins: rows.filter((r) => r.won).map((r) => r.day),
    today,
  };
}
export function checkDay() {
  const { user, today } = useApp.getState();
  if (user && today !== dateKey()) set(visits(user.id));
}
export function winDaily(key: number) {
  const { user } = useApp.getState();
  if (!user || key !== dateKey()) return checkDay();
  db.runSync("UPDATE visits SET won=1 WHERE learner=? AND day=?", user.id, key);
  set(visits(user.id));
}
export function pref(name: string) {
  return (
    db.getAllSync<{ value: number }>(
      "SELECT value FROM preferences WHERE name=?",
      name,
    )[0]?.value ?? 0
  );
}
export function savePref(name: string, value: number) {
  db.runSync("INSERT OR REPLACE INTO preferences VALUES(?,?)", name, value);
}
type Progress = {
  saved: number[];
  done: number[];
  last: number;
  dark: boolean;
};
type Account = { id: string; name: string; values: Record<string, string> };
type State = {
  days: number[];
  wins: number[];
  today: number;
  user: Account | null;
  progress: Progress;
  scores: number[];
  busy: boolean;
  error: string;
};
const empty = {
  days: [],
  wins: [],
  today: dateKey(),
  user: null,
  progress: { saved: [], done: [], last: -1, dark: false },
  scores: [],
  error: "",
  busy: false,
};
export const useApp = create<State>(() => ({ ...empty, busy: true }));
const set = useApp.setState;
async function api(path: string, body: object = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const r = await fetch(origin + "/api/" + path, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
      signal: controller.signal,
    });
    if (r.status === 401) set(empty);
    if (!r.ok) throw Error("Account request failed. Please sign in again.");
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
function progress(user: Account): Progress {
  return user.values.friendlyAI
    ? JSON.parse(user.values.friendlyAI)
    : empty.progress;
}
async function run(task: () => Promise<void>) {
  if (useApp.getState().busy) return;
  set({ busy: true, error: "" });
  try {
    await task();
  } catch (e) {
    set({
      error:
        e instanceof Error ? e.message : "Check your connection and try again.",
    });
  } finally {
    set({ busy: false });
  }
}
async function load(id?: string) {
  const user: Account | null = await api("me");
  if (!user || (id && id !== user.id)) {
    set(empty);
    if (id) throw Error("Session unavailable. Please sign in again.");
    return;
  }
  const scores = Array(10).fill(0);
  for (const row of db.getAllSync<{ level: number; best: number }>(
    "SELECT level,best FROM stars WHERE learner=?",
    user.id,
  ))
    scores[row.level] = row.best;
  set({ user, progress: progress(user), scores, ...visits(user.id) });
}
export async function restore() {
  try {
    await load();
  } catch {
    set({
      ...empty,
      error: "Connect to the internet to restore your account.",
    });
  } finally {
    set({ busy: false });
  }
}
export function login() {
  return run(async () => {
    if (!webClientId || (Platform.OS === "ios" && !iosClientId))
      throw Error("Google sign-in needs the OAuth client ID for this build.");
    GoogleSignin.configure({ webClientId, iosClientId });
    if (Platform.OS === "android") await GoogleSignin.hasPlayServices();
    const google = await GoogleSignin.signIn();
    if (google.type === "cancelled") return;
    const token = google.data.idToken;
    if (!token) throw Error("Google could not confirm your identity.");
    const { config } = await api("providers");
    if (config.projectId !== "friendly-ai-de156")
      throw Error("Unexpected Firebase project.");
    const response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=" +
        encodeURIComponent(config.apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestUri: origin + "/",
          postBody:
            "id_token=" + encodeURIComponent(token) + "&providerId=google.com",
          returnSecureToken: true,
        }),
      },
    );
    const result = await response.json();
    if (!response.ok || !result.idToken)
      throw Error("Firebase could not verify this Google account.");
    const { id } = await api("firebase", { idToken: result.idToken });
    await load(id);
  });
}
export function logout() {
  return run(async () => {
    await api("logout");
    set(empty);
    if (webClientId) {
      GoogleSignin.configure({ webClientId, iosClientId });
      await GoogleSignin.signOut().catch(() => {});
    }
  });
}
export function refresh() {
  return run(() => load());
}
export function update(id: number, action: "done" | "saved" | "last") {
  return run(async () => {
    const account = useApp.getState().user;
    if (!account) return;
    const user: Account | null = await api("me");
    if (user?.id !== account.id) {
      set(empty);
      throw Error("Please sign in again.");
    }
    const next = { ...progress(user) };
    if (action === "saved") {
      const desired = !useApp.getState().progress.saved.includes(id);
      next.saved = next.saved.filter((n) => n !== id);
      if (desired) next.saved.push(id);
    }
    if (action === "done" && !next.done.includes(id))
      next.done = [...next.done, id];
    if (action !== "saved") next.last = id;
    await api("save", {
      id: user.id,
      values: { friendlyAI: JSON.stringify(next) },
    });
    set({ progress: next });
  });
}
export function record(level: number, points: number) {
  const { user, scores } = useApp.getState();
  if (!user || scores[level] >= points) return;
  db.runSync(
    "INSERT INTO stars VALUES (?,?,?) ON CONFLICT(learner,level) DO UPDATE SET best=max(best,excluded.best)",
    user.id,
    level,
    points,
  );
  set({ scores: scores.map((old, i) => (i === level ? points : old)) });
}
