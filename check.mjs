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
  for (const card of await p.locator("article").all()) {
    await checkMessage(card.locator("a.btn"), card);
    await card.getByText("Sesuaikan paket").click();
    await checkMessage(p.locator("header .float"), card);
  }
  await click("Lihat paket");
  await p.locator("#atur .stack > button").first().click();
  await checkMessage(p.locator("header .float"), p.locator("article").first());
  await p.locator(".hero .outline").click();
  await p.getByText("Ini kasir di HP atau tablet Anda").waitFor();
  await noOverflow();
  await p.getByRole("button", { name: "Tambah Latte", exact: true }).click();
  await click("Tunai");
  await click("Bayar simulasi");
  await p.getByText("Struk simulasi").waitFor();
  await p.getByRole("tab", { name: /Katalog/ }).click();
  await p.getByRole("button", { name: "Tambah Latte", exact: true }).click();
  await p.getByRole("button", { name: "Tambah satu Latte", exact: true }).click();
  await click("Kirim pesanan simulasi");
  await p.getByText("Pesanan masuk ke WhatsApp pemilik").waitFor();
  await p.getByRole("tab", { name: /Website Profil/ }).click();
  await p.locator(".menu-list > button").first().click();
  await click("Galeri");
  await click("Kontak");
  await p.getByText("Jl. Contoh 12").waitFor();
  await noOverflow();
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
  await p.waitForTimeout(600);
  await p.locator("article").first().getByText("Sesuaikan paket").click();
  await click("Lihat paket");
  for (let i = 0; i < 3; i++)
    await p
      .locator("#atur")
      .getByRole("button", { name: "Lanjut", exact: true })
      .click();
  await click("Lihat ringkasan");
  await noOverflow();
  assert(
    (await p.locator("#atur a.btn").getAttribute("href")).startsWith(
      "https://wa.me/6288210741644?text=",
    ),
  );
  if (width === 390) {
    await p.locator("#atur input[type=checkbox]").check();
    await click("Buat nomor permintaan");
    await p.getByText(/Permintaan belum tersimpan/).waitFor();
  }
  console.log("PASS", width);
  await p.close();
}
await b.close();
