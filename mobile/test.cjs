const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");
const db = new DatabaseSync(":memory:");
const lessons = require("./lessons.json");
assert.equal(lessons.length, 50);
assert.equal(new Set(lessons.map((l) => l.id)).size, 50);
for (const [i, l] of lessons.entries()) {
  assert.equal(l.order, i);
  assert.ok(
    l.options[l.correct] && l.question && l.why && l.flow.length && l.body,
  );
}
const code = ts.transpileModule(
  require("fs").readFileSync("src/store.ts", "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const rewardModule = {};
new Function(
  "require",
  "exports",
  ts.transpileModule(require("fs").readFileSync("src/rewards.ts", "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
)(() => lessons, rewardModule);
const { rewards, topics } = rewardModule;
assert.equal(topics.length, 11);
const week = [1, 2, 3, 4, 5, 6, 7];
assert.equal(rewards([], [], week, [], 7).streak, 7);
assert.equal(rewards([], [], week, [], 9).streak, 0);
assert.equal(rewards([], [], [...week, 10], [], 10).xp, 330);
assert.equal(rewards([0, 0], [4], [7, 7], [7, 7], 7).xp, 140);
assert.equal(rewards([0], [5], [7], [7], 7).xp, 140);
assert.equal(
  rewards(
    lessons.map((l) => l.id),
    Array(10).fill(5),
    week,
    week,
    7,
  ).completed,
  11,
);
assert.equal(
  rewards(
    lessons.map((l) => l.id),
    Array(10).fill(5),
    week,
    week,
    7,
  ).badges.filter((b) => b[3]).length,
  7,
);
const google = {
  configure() {},
  async hasPlayServices() {},
  async signIn() {
    return { type: "success", data: { idToken: "google-test" } };
  },
  async signOut() {},
};
const replacements = {
  "react-native": { Platform: { OS: "android" } },
  "@react-native-google-signin/google-signin": { GoogleSignin: google },
  "expo-sqlite": {
    openDatabaseSync: () => ({
      execSync: (s) => db.exec(s),
      getAllSync: (s, ...args) => db.prepare(s).all(...args),
      runSync: (s, ...args) => db.prepare(s).run(...args),
    }),
  },
};
let account = null;
async function mock(url, opts) {
  const body = JSON.parse(opts.body);
  if (url.startsWith("https://identitytoolkit.googleapis.com/")) {
    assert.match(body.postBody, /google-test/);
    return Response.json({ idToken: "firebase-test" });
  }
  assert.equal(opts.credentials, "include");
  assert.equal(opts.headers.Origin, new URL(url).origin);
  switch (url.split("/").pop()) {
    case "providers":
      return Response.json({
        config: { projectId: "friendly-ai-de156", apiKey: "test" },
      });
    case "firebase":
      assert.equal(body.idToken, "firebase-test");
      account = { id: "a", values: {} };
      return Response.json({ id: "a" });
    case "logout":
      account = null;
      return Response.json({});
    case "me":
      return Response.json(account);
    case "save":
      assert.equal(body.id, account.id);
      account.values = body.values;
      return Response.json({});
    default:
      throw Error("Unexpected request");
  }
}
const store = {};
new Function("require", "exports", "fetch", "process", code)(
  (k) => replacements[k] || require(k),
  store,
  mock,
  { env: { EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: "test" } },
);
async function test() {
  const state = store.useApp.getState;
  await store.restore();
  assert.equal(state().user, null);
  await store.login();
  assert.equal(state().user.id, "a");
  store.winDaily(state().today);
  store.winDaily(state().today);
  await store.refresh();
  assert.equal(state().days.length, 1);
  assert.equal(state().wins.length, 1);
  store.savePref("night", 1);
  assert.equal(store.pref("night"), 1);
  await store.update(9, "saved");
  await store.update(0, "done");
  await store.update(9, "last");
  store.record(1, 5);
  store.record(1, 2);
  await store.refresh();
  assert.deepEqual(state().progress, {
    saved: [9],
    done: [0],
    last: 9,
    dark: false,
  });
  assert.equal(state().scores[1], 5);
  await store.update(9, "saved");
  assert.deepEqual(state().progress.saved, []);
  account = { id: "b", values: {} };
  await store.update(4, "done");
  assert.equal(state().user, null);
  await store.restore();
  assert.equal(state().wins.length, 0);
  assert.equal(state().scores[1], 0);
  assert.deepEqual(state().progress.done, []);
  await store.logout();
  assert.equal(state().user, null);
  console.log(
    "XP, streaks, 7 badges, daily deduplication, 50 lessons, mocked auth and sync, SQLite best scores and account isolation passed",
  );
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
