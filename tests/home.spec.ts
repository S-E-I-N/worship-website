import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [880, 900],
  [820, 1180],
  [768, 1024],
  [390, 844],
  [320, 640],
]) {
  test("Homepage at " + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(process.env.TEST_URL || "http://localhost:3148");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".next-program span")).toHaveText(
      /today|tomorrow/,
    );
    await expect(page.locator("h1")).toContainText("Hindu Temple");
    await page
      .locator(".arch img")
      .evaluate((img: HTMLImageElement) => img.decode());
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({
      path: testInfo.outputPath("home.png"),
      caret: "initial",
    });
    if (width <= 960) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("navigation")).toBeHidden();
      await page.getByRole("button", { name: "Open menu" }).click();
    }
    await page.getByRole("link", { name: "Services", exact: true }).click();
    await expect(page.locator("#services")).toBeInViewport();
    await page.locator("summary").first().click();
    await expect(page.locator("details p").first()).toBeVisible();
    await page.getByText("Plan a visit", { exact: true }).first().click();
    await expect(page.locator(".location")).toHaveCount(3);
    await expect(page.locator(".location").first()).toBeInViewport();
  });
}
