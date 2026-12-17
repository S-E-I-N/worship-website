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

test("About and giving retain the temple's words and original links", async ({
  page,
}) => {
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  await page.getByRole("link", { name: "About", exact: true }).click();
  const about = page.locator("#about");
  await expect(about).toBeInViewport();
  await expect(about.locator("blockquote")).toContainText("Dream all you can");
  await expect(about.getByRole("link")).toHaveAttribute(
    "href",
    "https://hariomhindutemple.org/about-3/",
  );
  const giving = page.locator(".giving");
  await expect(giving.locator("blockquote")).toContainText("We make a living");
  await expect(giving).toContainText("tax-exempt 501(c)(3) nonprofit");
  await expect(giving.getByRole("link", { name: /Donate/ })).toHaveAttribute(
    "href",
    "https://hariomhindutemple.org/donation/",
  );
});

test("Mandala rotation follows scroll in both directions and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  const rotation = () =>
    page
      .locator(".hero-patterns")
      .evaluate((el) => getComputedStyle(el, "::before").transform);
  await expect.poll(rotation).not.toBe("none");
  const start = await rotation();
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(rotation).not.toBe(start);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(rotation).toBe(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(rotation).toBe("none");
});
