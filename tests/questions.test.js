import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { generate, words } from "../src/exercises/clock/questions.js";
test("Swedish and English use different reference hours", () => {
  for (const [time, sv, en] of [
    [150, "halv tre", "half past two"],
    [705, "kvart i tolv", "quarter to twelve"],
    [675, "kvart över elva", "quarter past eleven"],
    [0, "tolv", "twelve o’clock"],
    [45, "kvart i ett", "quarter to one"],
  ]) {
    assert.equal(words(time, "sv"), sv);
    assert.equal(words(time, "en"), en);
  }
});
test("all time filters, including single categories, yield distinct valid choices", () => {
  for (let mask = 1; mask < 16; mask++) {
    const minutes = [0, 15, 30, 45].filter((_, i) => mask & (1 << i));
    const qs = generate({ read: 18, set: 14, minutes });
    assert.equal(qs.filter((q) => q.mode === "read").length, 18);
    assert.equal(qs.filter((q) => q.mode === "set").length, 14);
    assert.equal(new Set(qs.slice(0, 12).map((q) => q.answer)).size, 12);
    qs.forEach(({ choices, answer, start }, i) => {
      assert.notEqual(answer, qs[i - 1]?.answer);
      assert.notEqual(answer, start);
      assert(choices.includes(answer));
      assert(choices.every((x) => minutes.includes(x % 60)));
      for (const lang of ["sv", "en"])
        assert.equal(new Set(choices.map((x) => words(x, lang))).size, 4);
    });
  }
});

import { releasedMinute } from "../src/exercises/clock/dial.js";
test("release assists within two minute ticks on either side of every quarter", () => {
  for (const q of [0, 15, 30, 45]) {
    for (let d = -7; d <= 7; d++) {
      const m = (q + d + 60) % 60;
      assert.equal(releasedMinute(m), Math.abs(d) <= 2 ? q : m);
    }
  }
  assert.equal(releasedMinute(59.9), 0);
  assert.equal(releasedMinute(7.7), 8);
  assert.equal(words(7, "sv"), "12:07");
  assert.equal(words(187, "en"), "3:07");
});

import { followMinute, releaseTime } from "../src/exercises/clock/dial.js";
import { crewOrder } from "../src/themes/crew.js";
test("minute turns carry hours in either direction and snap across midnight", () => {
  for (const sign of [-1, 1]) {
    let time = 660;
    for (let i = 1; i <= 800; i++) {
      const angle = ((((sign * i) % 60) + 60) % 60) * 6;
      time = followMinute(time, angle);
      assert.equal(time, 660 + sign * i);
    }
  }
  assert.equal(releaseTime(718), 0);
  assert.equal(releaseTime(-1), 0);
  assert.equal(releaseTime(-3), 717);
  assert.equal(releaseTime(121), 120);
});
test("even a full 40-question round alternates distinct kittens and cats", () => {
  const crew = crewOrder().slice(0, 40);
  assert.equal(new Set(crew.map((x) => x.src)).size, 40);
  crew.forEach(({ kind }, i) => assert.equal(kind, i % 2 ? "cat" : "kitten"));
});

test("all 48 visitors have their own celebration artwork", () => {
  const artwork = new Set();
  const crew = crewOrder();
  assert.equal(crew.length, 48);
  const read = (path) =>
    readFileSync(new URL("../public/" + path, import.meta.url), "base64");
  for (const { src, victory } of crew) {
    const pose = read(victory);
    assert.notEqual(pose, read(src));
    artwork.add(pose);
  }
  assert.equal(artwork.size, 48);
});
