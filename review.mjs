import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(12000);
for (const width of [1440, 390, 768, 320]) {
  await page.setViewportSize({ width, height: 900 });
  for (const [name, path] of Object.entries({
    home: "",
    shop: "shop",
    product: "product/17",
    dashboard: "dashboard",
    inventory: "dashboard?inventory",
    collections: "shop?collections",
    bag: "bag",
    checkout: "checkout",
  })) {

    await page.goto((path.startsWith("dashboard")?"http://localhost:5174/":"http://localhost:5173/") + path, {
      waitUntil: "networkidle",
    });
    if (name === "home") {
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: "networkidle" });
    }
    if(name==="bag"){
 await page.goto('http://localhost:5173/product/17')
 await page.getByText('M',{exact:true}).click()
 await page.getByText('Add to bag').click()
 await page.waitForURL('**/bag')
 }
 await page.locator('.sync').waitFor({state:'detached'})
    await page.evaluate(() => document.fonts.ready);
    if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
      errors.push(name + " overflow " + width);
    if (width === 1440 || width === 390)
      await page.screenshot({
        path: "/tmp/" + name + width + ".jpg",
        fullPage: true,
        quality: 90,
      });
    console.log(name, width);
  }
}
await browser.close();
assert.deepEqual(errors, []);
