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
    await expect(page.locator(".hero .nonprofit")).toHaveText(
      "A tax-exempt 501(c)(3) nonprofit",
    );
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

test("The banner shares one glass panel and the event mandala stays sharp", async ({
  page,
}) => {
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  for (const selector of [
    ".hero",
    ".offerings",
    "#programs",
    "#about",
    "#visit .wrap",
    "#giving .wrap",
  ]) {
    const frost = await page.locator(selector).evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return [style.backdropFilter, style.pointerEvents];
    });
    expect(frost, selector).toEqual([expect.stringContaining("blur("), "none"]);
  }
  const arch = page.locator(".hero.glass .arch");
  await expect(page.locator(".hero.glass .intro")).toBeVisible();
  await expect(arch).toHaveCSS("backdrop-filter", "none");
  await expect(arch).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  const event = page.locator(".special").first();
  await expect(event).toBeVisible();
  expect(
    await event.evaluate(
      (el) => getComputedStyle(el, "::after").backdropFilter,
    ),
  ).toBe("none");
});

test("The footer identifies the template on the homepage and location pages", async ({
  page,
}) => {
  const base = process.env.TEST_URL || "http://localhost:3148";
  for (const path of ["/", "/locations/la-mancha"]) {
    await page.goto(new URL(path, base).href);
    await expect(page.locator("footer")).toContainText(
      "This site is a design template only and does not represent Hari Om Hindu Temple.",
    );
  }
});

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
  await expect(giving).toContainText(
    "Hari Om Hindu Temple is a tax-exempt 501(c)(3) nonprofit.",
  );
  await expect(giving.getByRole("link", { name: /Donate/ })).toHaveAttribute(
    "href",
    "https://hariomhindutemple.org/donation/",
  );
});

test("Mandala rotation and glass shine follow scroll and respect reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  const patterns = page.locator(".hero-patterns");
  await expect(patterns).toHaveCSS("mask-image", "none");
  const wheels = await patterns.evaluate((el) =>
    ["::before", "::after"].map((side) => {
      const style = getComputedStyle(el, side);
      return {
        opacity: Number(style.opacity),
        mask: style.maskImage,
        width: parseFloat(style.width),
      };
    }),
  );
  for (const wheel of wheels) {
    expect(wheel.opacity).toBeGreaterThan(0);
    expect(wheel.opacity).toBeLessThan(1);
    expect(wheel.opacity).toBe(wheels[0].opacity);
    expect(wheel.mask).toBe("none");
    expect(wheel.width).toBeGreaterThan(400);
  }
  const rotation = () =>
    patterns.evaluate((el) => getComputedStyle(el, "::before").transform);
  const shine = () =>
    page
      .locator(".hero")
      .evaluate((el) => getComputedStyle(el, "::after").backgroundPosition);
  await expect.poll(rotation).not.toBe("none");
  const start = await rotation();
  const initialShine = await shine();
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(rotation).not.toBe(start);
  await expect.poll(shine).not.toBe(initialShine);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(rotation).toBe(start);
  await expect.poll(shine).toBe(initialShine);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(rotation).toBe("none");
  expect(
    await page
      .locator(".hero")
      .evaluate((el) => getComputedStyle(el, "::after").animationName),
  ).toBe("none");
});
