import { test, expect } from "@playwright/test";
import { words } from "../src/exercises/clock/questions.js";

test.use({ browserName: "webkit", hasTouch: true });
const url = new URL(
  "#/klockan",
  process.env.APP_URL || "http://127.0.0.1:5173/",
).href;

test("Shift-click previews the real final question without logging attempts", async ({
  page,
}) => {
  await page.goto(url);
  const fish = page.locator("#score svg");
  const score = page.locator("#score");
  await fish.click();
  await expect(score).toHaveText("0 / 10");
  await fish.click({ modifiers: ["Shift"] });
  await expect(score).toHaveText("9 / 10");

  const target = await page.locator(".target").innerText();
  const time = Array.from({ length: 48 }, (_, i) => i * 15).find(
    (x) => words(x, "sv") === target,
  );
  const hour = Number(
    await page.locator(".hour").getAttribute("aria-valuenow"),
  );
  await page.locator("#check").click();
  await expect(page.locator(".feedback")).toHaveText("Försök igen!");
  for (let i = 0; i < (Math.floor(time / 60) + 12 - hour) % 12; i++)
    await page.locator("#plusHour").click();
  for (let i = 0; i < (time % 60) / 15; i++)
    await page.locator("#plusMinute").click();
  await page.locator("#check").click();
  await expect(score).toHaveText("10 / 10");
  await expect(page.locator(".finish")).toBeVisible();
  await expect(page.locator(".heart-cat")).toBeVisible();
  await expect(page.locator(".fireworks")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("solskola:history")),
  ).toBeNull();
  await page.locator(".finish button").click();
  await expect(page.locator(".fireworks")).toHaveCount(0);
  await expect(page.locator(".heart-cat")).toBeHidden();
  await expect(score).toHaveText("0 / 10");
  await page.locator(".choice").first().click();
  expect(
    await page.evaluate(() => localStorage.getItem("solskola:history")),
  ).not.toBeNull();
});

test("tap shortcut respects the configured round length", async ({ page }) => {
  const preview = new URL(url);
  preview.searchParams.set("dev", "1");
  await page.goto(preview.href);
  await page.locator("#settings").tap();
  await page.locator("[name=read]").fill("3");
  await page.locator("[name=set]").fill("0");
  await page.locator("form button").tap();
  await page.locator("#score svg").tap();
  await expect(page.locator("#score")).toHaveText("2 / 3");
  await expect(page.locator(".choice")).toHaveCount(4);
});

test("kitten shortcuts force sunglasses only on taps", async ({ page }) => {
  const cat = page.locator(".pet");
  const boat = page.locator(".boat");
  await page.goto(url);
  await page.evaluate(() => (Math.random = () => 0.8));
  for (let i = 0; i < 2; i++) {
    await cat.click({ modifiers: ["Shift"] });
    await expect(boat).toHaveAttribute("data-mood", "cool");
    await cat.click();
    await expect(boat).not.toHaveAttribute("data-mood", "cool");
  }

  const preview = new URL(url);
  preview.searchParams.set("dev", "1");
  await page.goto(preview.href);
  await page.evaluate(() => (Math.random = () => 0.8));
  await cat.tap();
  await expect(boat).toHaveAttribute("data-mood", "cool");
  const { x, y, width, height } = await cat.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 4, y + height / 2, { steps: 4 });
  await expect(boat).toHaveAttribute("data-mood", "purr");
  await page.mouse.up();
  await expect(boat).not.toHaveAttribute("data-mood", /.+/);
});
