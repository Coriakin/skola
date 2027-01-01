import { test, expect } from "@playwright/test";
import { words } from "../src/exercises/clock/questions.js";
test.use({ browserName: "webkit", hasTouch: true, isMobile: true });
for (const [width, height] of [
  [1024, 660],
  [768, 915],
]) {
  test("tablet " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(process.env.APP_URL || "http://127.0.0.1:5173/");
    const el = (s) => page.locator(s);
    await el("#settings").tap();
    await el("[name=lang]").selectOption("en");
    await el(".close").tap();
    await page.getByRole("link", { name: "Clock" }).tap();
    await expect(el("#score")).toBeVisible();
    await expect(el(".coast")).toBeVisible();
    await expect(el(".gull").first()).toHaveCSS("animation-name", "glide");
    await expect(el(".crest").first()).toHaveCSS("animation-name", "swell");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(el(".coast")).toBeHidden();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(el(".coast")).toBeVisible();
    await el("#settings").tap();
    await expect(el("[name=lang]")).toHaveCount(0);
    await el("[name=read]").fill("1");
    await el("[name=set]").fill("1");

    await el("form button").tap();
    const angle = await el(".hour").getAttribute("transform");
    const answer = words(Number(angle.slice(7, -1)) * 2, "en");
    const right = el(".choice").filter({ hasText: answer });
    await el(".choice").filter({ hasNotText: answer }).first().tap();
    await expect(el(".retry")).toHaveText("Try again!");
    await right.tap();
    await expect(el(".target")).toBeVisible();
    await expect(el("#check")).toBeInViewport({ ratio: 1 });
    const dial = await el(".dial").boundingBox();
    const x = dial.x + dial.width / 2,
      y = dial.y + dial.height / 2,
      unit = dial.width / 332;
    async function drag(selector, toX, toY, preview) {
      const b = await el(selector + " circle").boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(toX, toY, { steps: 10 });
      if (preview !== undefined) {
        const rotation = await el(selector).getAttribute("transform");
        expect(Math.abs(Number(rotation.slice(7, -1)) - preview)).toBeLessThan(
          1,
        );
      }
      await page.mouse.up();
    }
    await drag(".hour", x, y - 100 * unit);
    await expect(el(".hour")).toHaveAttribute("aria-valuenow", "12");
    async function dragMinute(minutes) {
      const angle = (minutes * Math.PI) / 30;
      await drag(
        ".minute",
        x + 100 * unit * Math.sin(angle),
        y - 100 * unit * Math.cos(angle),
        minutes * 6,
      );
    }
    await dragMinute(7);
    await expect(el(".minute")).toHaveAttribute("aria-valuenow", "7");
    await el("#check").tap();
    await expect(el(".retry")).toHaveText("Try again!");
    await dragMinute(14);
    await expect(el(".minute")).toHaveAttribute("aria-valuenow", "15");
    const target = await el(".target").innerText();
    const minutes = Array.from({ length: 48 }, (_, i) => i * 15).find(
      (time) => words(time, "en") === target,
    );
    for (let i = 0; i < Math.floor(minutes / 60); i++)
      await el("#plusHour").tap();
    for (let i = 0; i < ((minutes % 60) / 15 + 3) % 4; i++)
      await el("#plusMinute").tap();
    await el("#check").tap();
    await expect(el(".finish")).toBeVisible();
    await page.reload();
    await el("#parents").tap();
    await expect(el("tbody tr")).toHaveCount(4);
    await expect(el("details")).toContainText("12:07");
  });
}

test("reward audio can be muted during a bite and stays off after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });

  // Audio created outside the document does not bubble media events.
  await page.addInitScript(() => {
    window.Audio = class extends Audio {
      constructor(url) {
        super(url);
        if (url === "./meal.mp3") window.meal = this;
      }
    };
  });
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  const sound = page.locator("#sound");
  const answer = async () => {
    const angle = await page.locator(".hour").getAttribute("transform");
    await page
      .locator(".choice")
      .filter({
        hasText: new RegExp(
          "^[ABCD]" + words(Number(angle.slice(7, -1)) * 2, "sv") + "$",
        ),
      })
      .tap();
  };
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await answer();
  await expect
    .poll(() => page.evaluate(() => window.meal.currentTime))
    .toBeGreaterThan(0);
  await sound.tap();
  expect(await page.evaluate(() => window.meal.paused)).toBe(true);
  await page.reload();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await answer();
  await expect(page.locator(".target")).toBeVisible();
  expect(await page.evaluate(() => window.meal.currentTime)).toBe(0);
  await sound.tap();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
});

test("the final cheer follows the meal and stops on mute or replay", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "solskola:clock",
      JSON.stringify({ read: 1, set: 0, minutes: [0] }),
    );
    window.Audio = class extends Audio {
      constructor(url) {
        super(url);
        if (url === "./final-meal.mp3") window.finale = this;
      }
    };
  });
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  for (const action of ["#sound", ".finish button"]) {
    const rotation = await page.locator(".hour").getAttribute("transform");
    const correct = words(Number(rotation.slice(7, -1)) * 2, "sv");
    await page.locator(".choice").filter({ hasText: correct }).tap();
    await expect(page.locator(".fireworks")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => window.finale.currentTime))
      .toBeGreaterThan(1.8);
    expect(await page.evaluate(() => window.finale.paused)).toBe(false);
    await page.locator(action).tap();
    expect(await page.evaluate(() => window.finale.paused)).toBe(true);
    if (action === "#sound") {
      await page.locator("#sound").tap();
      await page.locator(".finish button").tap();
    }
  }
});

test("turning the minute hand through multiple laps carries the hour in both directions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 660 });
  await page.addInitScript(() =>
    localStorage.setItem(
      "solskola:clock",
      JSON.stringify({ read: 0, set: 1, minutes: [0] }),
    ),
  );
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  const dial = await page.locator(".dial").boundingBox();
  const hour = page.locator(".hour");
  const start = Number(await hour.getAttribute("aria-valuenow")) % 12;
  async function turn(from, to) {
    const at = (m) =>
      page.mouse.move(
        dial.x + dial.width * (0.5 + (85 / 332) * Math.sin((m * Math.PI) / 30)),
        dial.y +
          dial.height * (0.5 - (85 / 332) * Math.cos((m * Math.PI) / 30)),
      );
    await at(from);
    await page.mouse.down();
    const step = Math.sign(to - from) * 5;
    for (let m = from + step; step > 0 ? m <= to : m >= to; m += step)
      await at(m);
    await page.mouse.up();
  }
  await turn(0, 135);
  await expect(hour).toHaveAttribute(
    "aria-valuenow",
    String((start + 2) % 12 || 12),
  );
  await expect(page.locator(".minute")).toHaveAttribute("aria-valuenow", "15");
  await turn(15, -120);
  await expect(hour).toHaveAttribute("aria-valuenow", String(start || 12));
  await expect(page.locator(".minute")).toHaveAttribute("aria-valuenow", "0");
});
