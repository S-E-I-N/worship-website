import { test, expect } from "@playwright/test";
import { localDay } from "../app/calendar";

// Keep calendar mutations on the disposable test server, even if TEST_URL is set.
const base = "http://localhost:3148";
const endpoint = base + "/api/staff";
const headers = { Authorization: "Bearer " + process.env.TEST_CALENDAR_KEY };

test("The draft and publish actions require staff access", async ({
  request,
}) => {
  expect((await request.get(endpoint)).status()).toBe(401);
  expect(
    (
      await request.post(endpoint, { data: { action: "publish", revision: 0 } })
    ).status(),
  ).toBe(401);
});

test("Staff can save, review, publish, then see a holiday, closure and expiring flyer", async ({
  page,
  request,
  context,
}) => {
  test.setTimeout(45_000);
  page.setDefaultTimeout(5500);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/staff");
  await page.getByLabel("Local staff key").fill(process.env.TEST_CALENDAR_KEY!);
  await page.getByRole("button", { name: "Open calendar" }).click();
  await page
    .getByRole("combobox", { name: "Location", exact: true })
    .selectOption("2");
  await page.getByLabel("Daily hours").fill("9 AM – 9 PM");
  await page.getByRole("button", { name: "Programs", exact: true }).click();
  const entry = page.locator("details").filter({ hasText: "Sani Puja" });
  await entry.locator("summary").click();
  await entry.getByLabel("Cancel one occurrence").fill("2030-12-28");
  await entry.getByRole("button", { name: "Skip date" }).click();
  await page.getByRole("button", { name: "Closures" }).click();
  await page.getByRole("button", { name: "Add closure" }).click();
  await page.locator(".entries summary").first().click();
  await page.getByLabel("Date", { exact: true }).fill("2030-12-25");
  await page.getByLabel("Also block private appointments").check();
  await page.getByRole("button", { name: "Special events" }).click();
  await page.getByRole("button", { name: "Add event" }).click();
  await page.locator(".entries summary").first().click();
  await page.getByLabel("Name", { exact: true }).fill("Year-end prayers");
  await page.getByLabel("Date", { exact: true }).fill("2030-12-31");
  await page.getByLabel("Ends", { exact: true }).fill("00:00");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.reload();
  await page.getByLabel("Local staff key").fill(process.env.TEST_CALENDAR_KEY!);
  await page.getByRole("button", { name: "Open calendar" }).click();
  await page
    .getByRole("combobox", { name: "Location", exact: true })
    .selectOption("2");
  await page.getByRole("button", { name: "Preview draft" }).click();
  await expect(page.locator("#programs")).toContainText("Year-end prayers");
  await expect(page.getByText("9 AM – 9 PM", { exact: false })).toBeVisible();
  const visitor = await context.newPage();
  visitor.setDefaultTimeout(5500);
  await visitor.clock.install({
    time: localDay("2030-12-24").set({ hour: 8 }).toJSDate(),
  });
  await visitor.goto(base + "/locations/rio-linda");
  await expect(visitor.locator("#programs")).toContainText("No special events");
  await expect(visitor.locator("#programs")).not.toContainText(
    "Year-end prayers",
  );
  await page.getByRole("button", { name: "Publish to demo" }).click();
  await expect(page.getByRole("status")).toContainText("Published");
  await visitor.reload();
  await expect(visitor.locator("h1")).toContainText("Jai Shiv");
  await expect(visitor.locator("#programs")).toContainText("Year-end prayers");
  await expect(visitor.locator("#programs")).toContainText(
    "canceled on Sat, Dec 28",
  );
  await expect(visitor.locator("#programs")).toContainText(
    "Closed for gatherings and appointments",
  );
  await visitor.getByRole("link", { name: "Private services" }).click();
  const puja = visitor.locator("details").filter({ hasText: "Personal puja" });
  // Wait for the booking calendar to pick up the visitor's simulated Pacific day.
  await expect(puja.locator('input[type="date"]')).toHaveAttribute(
    "min",
    "2030-12-24",
  );
  await puja.locator("summary").click();
  await puja.getByRole("button", { name: "Preview booking" }).click();
  const booking = visitor.getByRole("dialog");
  await expect(booking.getByLabel("Appointment date")).toHaveValue(
    "2030-12-25",
  );
  await expect(booking.getByRole("status")).toContainText("No appointments");
  await expect(booking.getByRole("radio")).toHaveCount(0);
  await booking.getByRole("button", { name: "Next day" }).click();
  await booking.getByText("1:30 PM", { exact: true }).click();
  await expect(booking.getByRole("status")).toContainText("Thu, Dec 26, 2030");
  await booking.getByRole("button", { name: "Previous day" }).click();
  await expect(booking.getByRole("radio")).toHaveCount(0);
  await expect(booking.getByRole("status")).not.toContainText("1:30 PM");
  await booking.getByRole("button", { name: "Done" }).click();
  await visitor.clock.pauseAt(
    localDay("2030-12-31").set({ hour: 23, minute: 59, second: 50 }).toJSDate(),
  );
  await visitor.getByRole("button", { name: "View flyer" }).click();
  await expect(visitor.getByRole("dialog")).toContainText("midnight");
  await visitor.clock.fastForward(30000);
  await expect(visitor.getByRole("dialog")).toHaveCount(0);
  await expect(visitor.getByRole("button", { name: "View flyer" })).toHaveCount(
    0,
  );
  await expect(visitor.locator("#programs")).toContainText("No special events");
  await expect(visitor.locator("#programs")).toContainText(
    "Regular gatherings",
  );
  const stale = await request.post(endpoint, {
    headers,
    data: { action: "publish", revision: 0 },
  });
  expect(stale.status()).toBe(409);
});
