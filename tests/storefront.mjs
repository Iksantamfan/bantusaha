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
    assert(
      await p.locator("header img").evaluate((img) => img.naturalWidth > 0),
    );
    const frame = p.locator(".demo-kasir-frame");
    const expectDemo = async (name) => {
      await p.locator(`.demo-kasir-frame[src="/demo-${name}.html"]`).waitFor();
      await frame.contentFrame().locator("body").waitFor();
      assert.equal(new URL(p.url()).pathname, "/");
    };
    await p.locator(".playDemo").click();
    await expectDemo("kasir");
    for (const [i, name] of ["profil", "katalog", "kasir", "kasir"].entries()) {
      if (width <= 650) await p.locator(".priceIndex a").nth(i).click();
      await p
        .locator("article")
        .nth(i)
        .getByText("Coba demo", { exact: true })
        .click();
      await expectDemo(name);
      if (name === "kasir") {
        assert.match(
          await p.locator(".tier-row .active").innerText(),
          i === 3 ? /Lengkap/ : /Profesional/,
        );
      }
    }
    await p.locator(".demo-picker").getByRole("button", { name: /Katalog/ }).click();
    await p.getByRole("button", { name: /Booking dan Reservasi/ }).click();
    await expectDemo("booking");
    await p.locator(".expandDemo").click();
    await p.waitForURL((url) => url.pathname === "/demo");
    await p.locator('.demo-kasir-frame[src="/demo-booking.html"]').waitFor();
    assert.equal(
      await p
        .getByRole("button", { name: /Booking dan Reservasi/ })
        .getAttribute("aria-pressed"),
      "true",
    );
    await p.getByRole("button", { name: /Katalog Produk/ }).click();
    await p.locator('.demo-kasir-frame[src="/demo-katalog.html"]').waitFor();
    await p.locator(".demo-back").click();
    await p.waitForURL((url) => url.pathname === "/");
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
