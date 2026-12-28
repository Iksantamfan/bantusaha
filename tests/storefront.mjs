import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
try {
  for (const width of [320, 390, 1440]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    assert(await p.locator(".machine").evaluate((img) => img.naturalWidth > 0));
    if (width < 600) {
      await p.locator(".toggle").click();
      await p.keyboard.press("Escape");
      await p.locator("nav").waitFor({ state: "hidden" });
    }
    await p.locator(".personalize summary").click();
    await p.locator(".personalize input").fill("Kedai Senja");
    await p.getByRole("heading", { name: "Kedai Senja" }).waitFor();
    await p.locator(".playDemo").click();
    await p.getByRole("heading", { name: "Kedai Senja / Kasir" }).waitFor();
    await p.locator(".tiles button").first().click();
    await p.locator(".cartLink").click();
    await p.getByRole("button", { name: "Tambah Latte", exact: true }).click();
    await p.getByText("Total Rp64.000", { exact: true }).waitFor();
    await p.getByRole("button", { name: "Bayar simulasi" }).click();
    assert.match(await p.locator(".receipt").innerText(), /Kedai Senja/);
    await p.locator(".compare summary").click();
    assert.equal(await p.locator(".compare tbody tr").count(), 4);
    assert(
      await p
        .locator(".tableScroll")
        .evaluate((e) => e.clientWidth >= e.scrollWidth),
    );
    await p.locator(".search input").fill("tidakada");
    await p.getByText(/Layanan belum ditemukan/).waitFor();
    await p.locator(".search input").fill("laundry");
    assert.equal(await p.locator(".catalog details").count(), 1);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.deepEqual(errors, []);
    console.log("Storefront OK", width);
    await p.close();
  }
} finally {
  await browser.close();
}
