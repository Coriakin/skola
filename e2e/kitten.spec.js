import { test, expect } from "@playwright/test";
test.use({
  browserName: "webkit",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 1024, height: 660 },
});
test("taps, sunglasses and continuous strokes leave the round alone", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.clips = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.clips.push(this);
      return start.apply(this, args);
    };
  });
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  const pet = page.getByRole("button", { name: "Klappa katten" });
  const boat = page.locator(".boat");
  await expect(pet).toBeVisible();
  const answers = await page.locator(".choice").allTextContents();
  await page.evaluate(() => (Math.random = () => 0.049));
  await pet.tap();
  await expect(boat).toHaveAttribute("data-mood", "cool");
  await expect.poll(() => page.evaluate(() => window.clips.length)).toBe(1);
  await page.evaluate(() => (Math.random = () => 0.05));
  await pet.tap();
  await expect(boat).toHaveAttribute("data-mood", /^(wink|lick|smile)$/);
  await expect.poll(() => page.evaluate(() => window.clips.length)).toBe(2);
  const { x, y, width, height } = await pet.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 4, y + height / 3, { steps: 5 });
  await expect(boat).toHaveAttribute("data-mood", "purr");
  await expect
    .poll(() => page.evaluate(() => window.clips.at(-1)?.loop))
    .toBe(true);
  await page.mouse.move(x + width * 0.7, y + height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(boat).not.toHaveAttribute("data-mood", /.+/);
  await page.locator("#sound").tap();
  await pet.tap();
  await expect(boat).toHaveAttribute("data-mood", /^(wink|lick|smile)$/);
  expect(await page.evaluate(() => window.clips.length)).toBe(3);
  expect(await page.locator(".choice").allTextContents()).toEqual(answers);
  await expect(page.locator("#score")).toHaveText("0 / 10");
  await page.locator("#parents").tap();
  await expect(page.locator("dialog")).toContainText("Inga svar ännu");
});

test("each new arrival gets the following fish and has an age-specific call", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "solskola:clock",
      JSON.stringify({ read: 3, set: 0, minutes: [0] }),
    );
    window.calls = [];
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.calls.push([this.loop, this.playbackRate.value]);
      return original.apply(this, args);
    };
  });
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  const { words } = await import("../src/exercises/clock/questions.js");
  async function solve() {
    const angle = await page.locator(".hour").getAttribute("transform");
    const answer = words(Number(angle.slice(7, -1)) * 2, "sv");
    await page
      .locator(".choice")
      .filter({ hasText: new RegExp("^[ABCD]" + answer + "$") })
      .tap();
  }
  await solve();
  await expect(page.locator(".boat")).toHaveClass(/happy/);
  const boats = page.locator(".dock .sailor");
  const firstBoat = () =>
    boats.first().evaluate((btn) => ({
      src: btn.querySelector("img").src,
      width: btn.offsetWidth,
      left: btn.offsetLeft,
      scale: getComputedStyle(btn.querySelector(".skiff")).scale,
    }));
  let original;
  for (const [index, kind] of ["kitten", "cat"].entries()) {
    const active = boats.last();
    await expect(active).toHaveAttribute("data-kind", kind);
    await active.tap();
    if (index === 0) {
      original = await firstBoat();
      const tabby = await page.locator(".boat").boundingBox();
      expect(Math.abs(original.left + original.width - tabby.x)).toBeLessThan(
        6,
      );
    } else {
      expect(await firstBoat()).toEqual(original);
      expect((await active.boundingBox()).x).toBeLessThan(original.left);
    }
    await expect
      .poll(() => page.evaluate(() => window.calls.length))
      .toBe(index + 1);
    const [loop, rate] = await page.evaluate(() => window.calls.at(-1));
    expect(loop).toBe(kind === "cat");
    if (!loop) expect(rate).toBeGreaterThan(1);
    await solve();
    await expect(active).toHaveClass(/happy/);
  }
  await expect(page.locator(".finished")).toBeVisible();
  await expect(page.locator(".heart-stream svg").first()).toHaveCSS(
    "animation-name",
    "float-heart",
  );
  await expect(boats).toHaveCount(3);
  for (const btn of await boats.all()) {
    await expect(btn.locator(".victory")).toHaveCSS("opacity", "1");
    await expect(btn.locator("img").first()).toHaveCSS("opacity", "0");
    await expect(btn.locator(".affection svg").first()).toHaveCSS(
      "animation-name",
      "float-heart",
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(boats.first().locator(".affection svg").first()).toHaveCSS(
    "opacity",
    "1",
  );
  await page.locator(".finish button").tap();
  await expect(page.locator(".sailor")).toHaveCount(0);
});

test("visitors respond to strokes and kittens have different calls", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.clips = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.clips.push(this);
      return start.apply(this, args);
    };
  });
  await page.goto(
    new URL("#/klockan", process.env.APP_URL || "http://127.0.0.1:5173/").href,
  );
  await page.locator("#score").click({ modifiers: ["Shift"] });
  const kittens = page.locator('[data-kind="kitten"]');
  const adult = page.locator('[data-kind="cat"]').first();
  for (const [i, btn] of [
    kittens.first(),
    kittens.nth(1),
    kittens.first(),
  ].entries()) {
    await btn.tap();
    await expect
      .poll(() => page.evaluate(() => window.clips.length))
      .toBe(i + 1);
  }
  expect(
    await page.evaluate(
      () =>
        window.clips[0].buffer !== window.clips[1].buffer &&
        window.clips[0].buffer !== window.clips[2].buffer,
    ),
  ).toBe(true);
  for (const [i, btn] of [adult, kittens.first()].entries()) {
    const { x, y, width, height } = await btn.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width + 10, y + height / 2, { steps: 5 });
    await expect(btn).toHaveAttribute("data-mood", "purr");
    await expect(btn.locator(".affection svg").first()).toHaveCSS(
      "animation-name",
      "float-heart",
    );
    await expect
      .poll(() => page.evaluate(() => window.clips.at(-1).loop))
      .toBe(true);
    expect(
      await page.evaluate(() => window.clips.at(-1).playbackRate.value > 1),
    ).toBe(i === 1);
    await page.mouse.up();
    await expect(btn).not.toHaveAttribute("data-mood", /.+/);
  }
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.clips.length)).toBe(5);
  await expect(page.locator("#score")).toHaveText("9 / 10");
});
