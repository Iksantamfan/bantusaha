import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(6000);
  const id = "00000000-0000-4000-a000-000000000001";
  const r = {
    id,
    summary: "Kopi Sela",
    price: 500000,
    paid: 0,
    history: [],
    created_at: "2026-12-28",
    status: "Permintaan",
    notes: "",
    revisions: 0,
  };
  await p.route("http://127.0.0.1:54321/auth/v1/**", (route) =>
    route.fulfill({
      json: {
        access_token: "local-test",
        refresh_token: "local-only",
        token_type: "bearer",
        expires_in: 3600,
        user: { id, email: "admin@example.invalid" },
      },
    }),
  );
  await p.route("http://127.0.0.1:3000/api", (route) => {
    const req = route.request();
    if (req.method() === "GET")
      return route.fulfill({
        json: { orders: [r], metrics: [], settings: [], gatewayEnabled: false },
      });
    const body = req.postDataJSON();
    assert.equal(body.action, "paid");
    assert.equal(body.amount, 250000);
    r.paid += body.amount;
    r.history.push({ date: r.created_at, amount: body.amount, ref: "test" });
    return route.fulfill({ json: { ok: true } });
  });
  await p.goto("http://127.0.0.1:3000/admin");
  await p.getByPlaceholder("Email").fill("admin@example.invalid");
  await p.getByPlaceholder("Kata sandi").fill("local-only");
  await p.getByRole("button", { name: "Masuk" }).click();
  await p.getByLabel("Cari pesanan").fill("Kopi");
  await p.getByText(/Kopi Sela ·/).click();
  assert.equal(await p.getByText("Buat tautan Midtrans").count(), 0);
  async function pdf(name) {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText(name, { exact: true }).click(),
    ]);
    assert.equal(
      (
        await PDFDocument.load(await readFile(await file.path()))
      ).getPageCount(),
      1,
    );
  }
  await pdf("Tagihan PDF");
  p.once("dialog", (d) => d.accept());
  await p.getByText("Konfirmasi DP").click();
  await p.getByText("Konfirmasi pelunasan").waitFor();
  await pdf("Kuitansi PDF");
  await p.getByLabel("Filter pembayaran").selectOption({ label: "Sudah DP" });
  await p.getByText(/Kopi Sela ·/).waitFor();
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  console.log(
    "PASS admin simulation: login, filters, manual DP, two PDFs, mobile layout",
  );
} finally {
  await browser.close();
}
