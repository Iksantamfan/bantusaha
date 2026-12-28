import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
for (const width of [390, 1440, 320]) {
  const p = await b.newPage({
    viewport: { width, height: width === 1440 ? 900 : 844 },
  });
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
  await p.waitForTimeout(2100);
  console.log(
    width,
    await p.title(),
    await p.evaluate(() => document.documentElement.scrollWidth),
  );
  await p.screenshot({ path: "/tmp/bu" + width + ".png" });
  const noOverflow = async () =>
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  await noOverflow();
  p.setDefaultTimeout(4500);
  const click = async (t) =>
    p.getByRole("button", { name: t, exact: true }).first().click();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator("header .small").click();
  assert.equal(new URL(p.url()).hash, "#Harga");
  const index = p.locator(".priceIndex a");
  assert.equal(await index.count(), 4);
  if (width <= 650) {
    assert(await index.last().isVisible());
    await index.last().click();
    assert.equal(new URL(p.url()).hash, "#paket-3");
  }
  const checkMessage = async (locator, card) => {
    const link = new URL(await locator.getAttribute("href"));
    assert.equal(link.origin + link.pathname, "https://wa.me/6288210741644");
    for (const part of ["h3", ".price"])
      assert(
        link.searchParams
          .get("text")
          .includes(await card.locator(part).innerText()),
      );
  };
  for (const [n, card] of (await p.locator("article").all()).entries()) {
    if (width <= 650) await index.nth(n).click();
    await checkMessage(card.locator("a.btn"), card);
    await card.getByText("Sesuaikan paket").click();
    await checkMessage(p.locator("header .float"), card);
    await checkMessage(p.locator("#atur a.btn"), card);
  }
  const picker = p.locator("#atur fieldset > label select");
  await picker.selectOption("-1");
  assert.match(
    decodeURIComponent(await p.locator("#atur a.btn").getAttribute("href")),
    /bantu pilihkan/,
  );
  await picker.selectOption("0");
  await checkMessage(p.locator("header .float"), p.locator("article").first());
  await p.locator(".hero .outline").click();
  await p.locator(".demo-kasir-frame").waitFor();
  await noOverflow();
  const kasir = p.frameLocator(".demo-kasir-frame");
  await kasir.getByText("PIN Demo:").waitFor();
  for (let i = 0; i < 4; i++)
    await kasir.locator('#login-keypad [data-key="1"]').click();
  await kasir.locator(".menu-card").first().waitFor();
  await kasir.locator(".menu-card").first().click();
  if (width <= 700)
    await kasir.locator("#mobile-cart-bar").evaluate((el) => el.click());
  await kasir.locator("#checkout-btn").evaluate((el) => el.click());
  await kasir.locator("#confirm-cash-pay").waitFor();
  const cash = kasir.locator("#cash-received-input");
  await cash.fill("500000");
  await kasir.locator("#confirm-cash-pay").evaluate((el) => el.click());
  await kasir.getByText("Struk Pelanggan").waitFor();
  await p.waitForFunction(
    () => document.querySelectorAll(".demo-steps li.done").length === 3,
    null,
    { timeout: 10000 },
  );
  await p
    .locator(".demo-picker")
    .getByRole("button", { name: /Katalog/ })
    .click();
  await p.locator(".demo-kasir-frame").scrollIntoViewIfNeeded();
  const katalog = p.frameLocator(".demo-kasir-frame");
  await katalog.locator("#startCustomerBtn").click();
  await katalog.locator(".menu-card").first().waitFor();
  await katalog.locator(".menu-card").first().click();
  await katalog.locator("#sheetAddSubmit").click();
  await katalog.locator("#openCartBarBtn").evaluate((el) => el.click());
  await katalog.locator("#cartCustomerName").fill("Budi");
  await katalog.locator("#submitOrderBtn").evaluate((el) => el.click());
  await katalog.locator("#simPaidBtn").evaluate((el) => el.click());
  await katalog.getByText("NOMOR ANTREAN", { exact: true }).waitFor();
  await p.waitForFunction(
    () => document.querySelectorAll(".demo-steps li.done").length === 3,
    null,
    { timeout: 10000 },
  );
  await p.getByRole("button", { name: /Booking dan Reservasi/ }).click();
  await p.locator(".demo-kasir-frame").scrollIntoViewIfNeeded();
  const booking = p.frameLocator(".demo-kasir-frame");
  const slot = booking.locator(".slot-btn:not([disabled])").first();
  await slot.scrollIntoViewIfNeeded();
  await slot.click();
  await booking.locator("#custName").fill("Budi");
  await booking.locator("#custPhone").fill("081234567890");
  await booking.locator("#btnSubmitBooking").evaluate((el) => el.click());
  await booking.locator("#btnPayQris").evaluate((el) => el.click());
  await booking.getByText(/KODE BOOKING LIVE/i).waitFor();
  await p.waitForFunction(
    () => document.querySelectorAll(".demo-steps li.done").length === 3,
    null,
    { timeout: 10000 },
  );
  await p
    .locator(".demo-picker")
    .getByRole("button", { name: /Website Profil/ })
    .click();
  await p.locator(".demo-kasir-frame").scrollIntoViewIfNeeded();
  const profil = p.frameLocator(".demo-kasir-frame");
  await profil.locator(".menu-card").first().scrollIntoViewIfNeeded();
  await profil.locator(".menu-card").first().click();
  await profil.locator(".modal.open").waitFor();
  await profil.locator("#modalClose").click();
  await profil.locator(".gallery button").first().scrollIntoViewIfNeeded();
  await profil.locator(".gallery button").first().click();
  await profil.locator("#modalClose").click();
  await profil.locator("#directions").scrollIntoViewIfNeeded();
  await profil.locator("#directions").click();
  await p.waitForFunction(
    () => document.querySelectorAll(".demo-steps li.done").length === 3,
    null,
    { timeout: 10000 },
  );
  await noOverflow();
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
  await p.waitForTimeout(600);
  await p.locator("article").first().getByText("Sesuaikan paket").click();
  await p.getByPlaceholder("Misalnya, kedai kopi").fill("Kafe");
  await p.getByText("Sesuaikan detail (opsional)").click();
  await p.locator("#atur .preferences select").first().selectOption("Elegan");
  await p.getByText("Hitung biaya tahun pertama").click();
  await p.locator("#atur .estimate input").first().fill("100000");
  await p.locator("#atur .estimate input").last().fill("20000");
  await p.getByText(/Estimasi tahun pertama · Rp840.000/).waitFor();
  await click("Selesai");
  await p.getByText("Lihat ringkasan").click();
  assert.match(await p.locator("#atur .note").innerText(), /Rp840.000/);
  await noOverflow();
  assert(
    (await p.locator("#atur .stack a.btn").getAttribute("href")).startsWith(
      "https://wa.me/6288210741644?text=",
    ),
  );
  const draft = new URL(
    await p.locator("#atur .stack a.btn").getAttribute("href"),
  );
  for (const term of [/Rp840[.]000/, /Kafe/, /Elegan/])
    assert.match(draft.searchParams.get("text"), term);
  if (width === 390) {
    await p.locator("#atur .receipt input[type=checkbox]").check();
    await click("Buat nomor permintaan");
    await p.getByText(/Permintaan belum tersimpan/).waitFor();
  }
  console.log("PASS", width);
  await p.close();
}
await b.close();
