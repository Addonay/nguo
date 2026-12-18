import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROME }),
  p = await b.newPage();
p.setDefaultTimeout(4000);
for (const w of [1670, 390, 320, 768, 1024]) {
  await p.setViewportSize({ width: w, height: w === 1670 ? 1028 : 840 });
  await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.screenshot({ path: "/tmp/footer" + w + ".png" });
  console.log(w, await p.locator("footer").boundingBox());
  assert.equal(await p.evaluate(() => document.body.scrollWidth), w);
  for (let btn of await p.locator("footer button").all()) {
    await btn.click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape");
  }
}
for (let href of new Set(
  await p.locator("footer a").evaluateAll((as) => as.map((a) => a.href)),
))
  assert.equal((await p.request.get(href)).status(), 200);
await b.close();
