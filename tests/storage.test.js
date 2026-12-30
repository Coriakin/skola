import test from "node:test";
import assert from "node:assert/strict";
import {
  defaults,
  generate,
  validConfig,
  validAttempt,
  words,
} from "../src/exercises/clock/questions.js";
import { report, record, save } from "../src/history.js";

test("invalid saved settings fall back to a normal round", () => {
  for (const bad of [
    null,
    {},
    ...[-1, 0.5, 21, "3", Infinity].map((read) => ({ ...defaults, read })),
    { ...defaults, read: 0, set: 0 },
    ...[[], [0, 0], [7], ["30"], null].map((minutes) => ({
      ...defaults,
      minutes,
    })),
  ]) {
    assert.equal(validConfig(bad), false);
    assert.equal(generate(bad).length, 10);
  }
  assert.equal(generate({ read: 0, set: 20, minutes: [15] }).length, 20);
});

// Exercise JSON persistence without relying on Node's optional Web Storage.
const store = new Map();
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  },
});
test.beforeEach(() => store.clear());

const clock = {
  id: "clock",
  name: () => "Clock",
  mode: (m) => m,
  format: words,
  validAttempt,
};
const session = { id: 1000, exercise: "clock", total: 2 };
const row = {
  index: 0,
  correct: true,
  ms: 600,
  mode: "read",
  answer: 60,
  value: 60,
};
const render = (ex = clock) => report([ex], (sv, en) => en, "en");

test("keep valid attempts and skip malformed sessions and fields", () => {
  save("history", [
    null,
    {},
    { ...session, id: 1e20, attempts: [row] },
    {
      ...session,
      attempts: [
        null,
        row,
        ...[
          { index: 2 },
          { ms: -1 },
          { mode: "other" },
          { answer: 730 },
          { value: "one" },
          { correct: false },
        ].map((change) => ({ ...row, ...change })),
      ],
    },
  ]);
  const result = render();
  assert.match(result, /one o’clock/);
  assert.equal(result.match(/<details/g).length, 1);
  assert.equal(result.match(/<tr>/g).length, 2);
  assert.match(result, /1\/2/);
});

test("future exercise names, modes and free text render as text", () => {
  save("history", [
    {
      ...session,
      attempts: [{ ...row, value: "<b>A & B</b>", correct: false }],
    },
  ]);
  const result = render({
    ...clock,
    validAttempt: () => true,
    name: () => "<name>",
    mode: () => "<mode>",
    format: String,
  });
  assert.match(result, /&lt;b&gt;A &amp; B&lt;\/b&gt;/);
  assert.match(result, /&lt;name&gt;/);
  assert.match(result, /&lt;mode&gt;/);
});

test("recording can recover from invalid history and keeps the latest 50 rounds", () => {
  save("history", {});
  assert.match(render(), /No answers yet/);
  for (let id = 1; id <= 52; id++) record({ ...session, id }, row);
  assert.equal(render().match(/<details/g).length, 50);
});
