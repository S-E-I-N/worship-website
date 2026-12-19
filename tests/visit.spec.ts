import { test, expect } from "@playwright/test";

const url = process.env.TEST_URL || "http://localhost:3148";

for (const width of [390, 1440]) {
  test("Plan a visit and preview a service at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.keyboard.press("Tab");
    await expect(page.getByText("Skip to content")).toBeFocused();
    const bar = page.locator(".temple-bar");
    const picker = bar.getByRole("combobox");
    await page.keyboard.press("Tab");
    await expect(picker).toBeFocused();
    await expect(picker).toHaveCSS("outline-style", "solid");
    await picker.selectOption("williams");
    await expect(page.locator(".daily-hours")).toContainText("9 AM – 7 PM");
    await expect(bar.getByRole("link", { name: /Directions/ })).toHaveAttribute(
      "href",
      /169%207th%20Street/,
    );
    await expect(bar.getByRole("link", { name: /Call/ })).toHaveAttribute(
      "href",
      "tel:+19166895000",
    );
    await page.locator(".next-program").click();
    await expect(page.locator("#programs")).toBeInViewport();
    await expect(page.locator("#programs")).toContainText("9:30 AM & 6 PM");
    await page.getByRole("link", { name: "Plan a visit" }).click();
    await expect(page.getByRole("radio", { name: /Atul Bal/ })).toBeChecked();
    await page.getByRole("radio", { name: /Jai Shiv/ }).check();
    await expect(picker).toHaveValue("rio-linda");
    await expect(page.locator("#programs select")).toHaveValue("rio-linda");
    await expect(page.locator("#services select")).toHaveValue("rio-linda");
    await expect(page.locator("#services")).not.toContainText(
      "Wedding ceremony",
    );
    await page.getByRole("link", { name: "Book a service" }).click();
    const service = page
      .locator("details")
      .filter({ hasText: "Personal puja" });
    await expect(service.locator("summary")).toBeInViewport();
    await service.locator("summary").click();
    const trigger = service.getByRole("button", { name: "Preview booking" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Jai Shiv Shakti Temple");
    await expect(dialog).toContainText("$75");
    await dialog.getByText("1:30 PM", { exact: true }).click();
    await expect(dialog.getByRole("status")).toContainText(
      "would confirm instantly",
    );
    await expect(dialog.getByRole("status")).toContainText(
      "No appointment will be made",
    );
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Contact" })).toHaveCount(0);
    await expect(footer.locator(".brand + .template-note + a")).toHaveText(
      "Back to top",
    );
    await expect(page.locator("nav a", { hasText: "Donate" })).toHaveAttribute(
      "href",
      "https://hariomhindutemple.org/donation/",
    );
  });
}

test("Special request preview never places a booking", async ({ page }) => {
  await page.goto(url);
  const updates: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") updates.push(request.url());
  });
  const service = page
    .locator("details")
    .filter({ hasText: "Wedding ceremony" });
  await service.locator("summary").click();
  await service.getByText("Preview booking").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("10:00 AM", { exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText(
    "would need provider approval",
  );
  await dialog.getByText("Done").click();
  expect(updates).toEqual([]);
});

test.describe("Upcoming programs", () => {
  test.use({ timezoneId: "Asia/Tokyo" });
  for (const [time, expected] of [
    ["2026-12-05T01:00:00Z", "Mata Jagran"],
    ["2026-12-12T01:00:00Z", "Arti · 6:30 PM today"],
    ["2026-12-12T04:00:00Z", "Arti · 8:30 AM tomorrow"],
    ["2026-07-12T16:00:00Z", "Maha Kasht Nivaaran Yagna"],
  ]) {
    test("Uses Pacific time on " + time, async ({ page }) => {
      await page.clock.setFixedTime(new Date(time));
      await page.goto(url);
      await expect(page.locator(".next-program")).toContainText(expected);
    });
  }
});
