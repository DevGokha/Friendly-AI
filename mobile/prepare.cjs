const fs = require("node:fs");
const dir = "../src/lessons/";
const lessons = fs
  .readdirSync(dir)
  .filter((name) => name.endsWith(".mdx"))
  .map((name) => {
    const [, head, body] = fs
      .readFileSync(dir + name, "utf8")
      .split(/^---\s*$/m);
    const item = Object.fromEntries(
      head
        .trim()
        .split(/\r?\n/)
        .map((line) => {
          const i = line.indexOf(":");
          return [line.slice(0, i), JSON.parse(line.slice(i + 1))];
        }),
    );
    if (!item.options[item.correct] || !body.trim()) throw Error(name);
    return {
      ...item,
      body: body.trim().replace(/\r/g, "").replace(/\x60/g, "'"),
    };
  })
  .sort((a, b) => a.order - b.order);
if (
  lessons.length !== 50 ||
  lessons
    .map((x) => x.id)
    .sort((a, b) => a - b)
    .some((id, i) => id !== i)
)
  throw Error("Unexpected lesson IDs");
fs.writeFileSync("lessons.json", JSON.stringify(lessons, null, 2) + "\n");
fs.copyFileSync("../public/512.png", "icon.png");
