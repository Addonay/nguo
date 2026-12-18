import { chromium } from "playwright";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const p = await browser.newPage();
const studio=await browser.newPage()
const name="Demo "+Date.now()
await studio.goto("http://localhost:5174/")
await studio.getByText(/Live · Local Convex/).waitFor()
await studio.getByText("Inventory ↗").click()
const field=studio.getByLabel("Drape maxi dress M",{exact:true})
const before=Number(await field.inputValue())
if(before===0)throw Error("Dress M is sold out")
await studio.getByText("Orders ↗").click()
p.setDefaultTimeout(15000);
p.on("pageerror", console.error);
await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
console.log((await p.locator("body").innerText()).slice(0, 300));
for (const width of [1280, 390]) {
  await p.setViewportSize({ width, height: 850 });
  await p.screenshot({ path: "/tmp/ng" + width + ".png" });
}
await p.getByRole("link", { name: "Trending collection" }).click();
await p.getByText("Drape maxi dress", { exact: true }).click();
await p.getByText("M", { exact: true }).click();
await p.getByText("Add to bag").click();
await p.getByRole("link", { name: "Checkout →" }).click();
await p.getByPlaceholder("Full name").fill(name);
await p.getByPlaceholder("Phone").fill("0700000000");
await p.getByPlaceholder("Delivery address").fill("Test street");
await p.getByText("Place demo order").click();
await p.getByText("Track order →").click()
await p.getByText("To pack",{exact:true}).waitFor()
await studio.getByText(name,{exact:true}).waitFor()
await studio.getByLabel("Status for "+name).selectOption({label:"Packed"})
await p.getByText("Packed",{exact:true}).waitFor()
await p.reload({waitUntil:'networkidle'})
await p.getByText("Packed",{exact:true}).waitFor()
await studio.getByText("Inventory ↗").click()
await studio.waitForFunction(n=>document.querySelector('input[aria-label="Drape maxi dress M"]')?.value===String(n),before-1)
console.log("Order, live status and stock passed")
await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await p.getByRole("link", { name: "Trending collection" }).click();
await p.getByText("Safi utility jacket", { exact: true }).click();
await p.getByLabel("Product view").click();
await p.getByText("Save piece", { exact: false }).click();
await p.getByLabel("Saved pieces", { exact: true }).click();
await p.getByLabel("Quick add Safi utility jacket").click();
await p.getByRole("button", { name: "L", exact: true }).click();
await p.getByText("Added · View bag →").click();
await p.getByLabel("Increase Safi utility jacket").click();
await p.getByText("KSh 25,000").first().waitFor();
await p.getByLabel("Decrease Safi utility jacket").click();
await p.getByText("KSh 25,000").first().waitFor({state:"hidden"});
await p.getByText("Remove", { exact: true }).click();
await p.getByText("Your bag is empty.").waitFor();
await browser.close();
