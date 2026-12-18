import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) =>
    route.request().resourceType() === "image"
      ? route.abort()
      : route.continue(),
  );
  for (const width of [320, 390, 768, 1280, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    assert.equal(await page.locator(".groups strong").count(), 4);
    assert.equal(await page.locator(".groups svg").count(), 8);
    assert.equal(await page.locator(".audience b").textContent(), "+10K");
    assert.equal(
      await page.locator(".portrait span").textContent(),
      "Trending",
    );
    assert.equal(await page.locator(".products article button").count(), 8);
    assert.equal(
      await page
        .locator("img")
        .evaluateAll((imgs) => imgs.some((i) => i.naturalWidth)),
      false,
    );
    if (width === 1600)
      await page.screenshot({ path: "/tmp/no-images.jpg", fullPage: true });
    await page.getByRole("button", { name: "Next product" }).click();
    assert.equal(
      await page.locator(".best .products a").first().getAttribute("href"),
      "/product/22",
    );
    await page.getByRole("button", { name: "Add Checked Tote to bag" }).click();
    await page.getByRole("button", { name: "One size" }).click();
    await page.getByText("Added · View bag →").click();
    await page.waitForURL("**/bag");
    await page.getByText("Checked Tote", { exact: true }).waitFor();
    await page.getByText("Remove", { exact: true }).click();
    await page.getByText("Your bag is empty.").waitFor();
    await page.goBack();
    await page.getByRole("link", { name: "Children", exact: true }).click();
    await page.getByText("Bear Playsuit", { exact: true }).waitFor();
    console.log(width, "passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
