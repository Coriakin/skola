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
