import { test, expect } from "@playwright/test";
test.use({ browserName: "webkit", hasTouch: true, isMobile: true });
const url = process.env.APP_URL || "http://127.0.0.1:5173/";

test("pick a subject, return home and use browser history", async ({
  page,
}) => {
  await page.goto(url);
  const clock = page.getByRole("link", { name: "Klockan" });
  await expect(clock).toBeVisible();
  await expect(page.locator(".subject:disabled")).toHaveCount(5);
  for (const [width, height] of [
    [768, 915],
    [390, 740],
    [1024, 660],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".subject").last()).toBeInViewport({ ratio: 1 });
  }
  await clock.tap();
  await expect(page.locator(".choice").first()).toBeVisible();
  await page.getByRole("link", { name: "Startsida" }).tap();
  await expect(clock).toBeVisible();
  await page.goBack();
  await expect(page.locator("#score")).toBeVisible();
});
test("save settings on the homepage before opening the clock", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator("#settings").tap();
  await page.locator("[name=lang]").selectOption("en");
  await expect(page.locator("[name=read]")).toHaveCount(0);
  const entry = page.locator(".exercise-settings");
  await expect(entry).toContainText("10 questions");
  await entry.tap();
  await page.locator("[name=read]").fill("0");
  await page.getByRole("button", { name: "Back" }).tap();
  await expect(entry).toContainText("10 questions");
  await entry.tap();
  await page.locator("[name=read]").fill("0");
  await page.locator("[name=set]").fill("0");
  await page.getByRole("button", { name: "Save" }).tap();
  await expect(page.getByRole("alert")).toContainText("Choose at least");

  await page.locator("[name=set]").fill("2");
  await page.getByRole("button", { name: "Save" }).tap();
  await expect(entry).toContainText("2 questions");
  await page.locator(".close").tap();
  await page.getByRole("link", { name: "Clock" }).tap();
  await expect(page.locator("#score")).toHaveAttribute("aria-label", "0 of 2");
  await expect(page.locator("#check")).toBeVisible();
});
test("general preferences persist and follow the header sound control", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto(url);
  await page.locator("#settings").tap();
  await expect(page.locator(".exercise-settings")).toContainText("10 frågor");
  await page.getByRole("switch", { name: "Ljudeffekter" }).tap();
  await page.getByRole("switch", { name: "Animationer" }).tap();
  await page.locator(".close").tap();
  await page.reload();
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".cloud").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.locator("#sound").tap();
  await page.locator("#settings").tap();
  await expect(
    page.getByRole("switch", { name: "Ljudeffekter" }),
  ).toBeChecked();
  await expect(
    page.getByRole("switch", { name: "Animationer" }),
  ).not.toBeChecked();
  await page.locator(".close").tap();
  await page.getByRole("link", { name: "Klockan" }).tap();
  await expect(page.locator(".coast")).toBeHidden();
  await expect(page.locator(".boat-art")).toHaveCSS("animation-name", "none");
});

test("damaged local settings recover on the homepage and in a new round", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "solskola:clock",
      JSON.stringify({ read: -1, set: 2, minutes: null }),
    );
    localStorage.setItem("solskola:lang", JSON.stringify("unknown"));
    localStorage.setItem("solskola:history", "broken JSON");
  });
  await page.goto(url);
  await page.locator("#settings").tap();
  await expect(page.locator(".exercise-settings")).toContainText("10 frågor");
  await page.locator(".exercise-settings").tap();
  await expect(page.locator("[name=read]")).toHaveValue("5");
  await page.locator(".close").tap();
  await page.getByRole("link", { name: "Klockan" }).tap();
  await expect(page.locator("#score")).toHaveText("0 / 10");
  await page.locator("#parents").tap();
  await expect(page.locator("dialog")).toContainText("Inga svar ännu");
});
