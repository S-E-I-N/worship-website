import { test, expect } from "@playwright/test";

test.use({ timezoneId: "Asia/Tokyo" });

test("Service preview distinguishes required extras, free visits and unknown fees", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  const services = page.locator("#services");
  await expect(services).toContainText("prices are placeholders");
  const puja = services.locator("details").filter({ hasText: "Personal puja" });
  await expect(puja.locator("summary")).toContainText("$75");
  await puja.locator("summary").click();
  await expect(puja).toContainText("$60 service + $15 supplies");
  await expect(puja).toContainText("Donations are optional");
  await expect(
    services.locator("summary").filter({ hasText: "Spiritual counseling" }),
  ).toContainText("Free");
  await services.getByRole("combobox").selectOption("williams");
  await expect(services.locator("details[open]")).toHaveCount(0);
  await expect(services).not.toContainText("Astrology consultation");
  const vastu = services
    .locator("details")
    .filter({ hasText: "Vastu consultation" });
  await expect(vastu.locator("summary")).toContainText("Ask for fee");
  await vastu.locator("summary").click();
  await expect(vastu).toContainText("Call the office");
  await expect(vastu.getByRole("button")).toHaveCount(0);
  await expect(
    services.getByRole("link", { name: "Call the temple" }),
  ).toHaveAttribute("href", "tel:+19166895000");
});

test("Booking dates and remaining times follow the temple's Pacific day", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.clock.setFixedTime(new Date("2030-01-02T23:00:00Z"));
  await page.goto(process.env.TEST_URL || "http://localhost:3148");
  await expect(page.locator(".next-program span")).toHaveText(/today|tomorrow/);
  const puja = page.locator("details").filter({ hasText: "Personal puja" });
  await puja.locator("summary").click();
  await puja.getByText("Preview booking").click();
  const dialog = page.getByRole("dialog");
  const date = dialog.getByLabel("Appointment date");
  const status = dialog.getByRole("status");
  await expect(date).toHaveAttribute("min", "2030-01-02");
  await expect(date).toHaveValue("2030-01-03");
  await date.fill("2030-02-15");
  await dialog.getByText("10:00 AM", { exact: true }).click();
  await expect(status).toContainText("Fri, Feb 15, 2030 · 10:00 AM PT");
  await date.fill("2030-01-02");
  await expect(
    dialog.getByRole("button", { name: "Previous day" }),
  ).toBeDisabled();
  await expect(dialog.getByRole("radio")).toHaveCount(1);
  await expect(
    dialog.getByRole("radio", { name: "4:00 PM" }),
  ).not.toBeChecked();
  await expect(status).not.toContainText("10:00 AM");
  await date.fill("2030-01-01");
  await expect(dialog.getByRole("radio")).toHaveCount(0);
  await expect(status).toContainText("Choose today or a future date");
  await date.fill("");
  await expect(dialog.getByRole("radio")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Next day" }).click();
  await expect(date).toHaveValue("2030-01-02");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});
