import { test, expect } from "@playwright/test";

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
