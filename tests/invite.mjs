import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
try {
  for (const delay of [0, 400]) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(6000);
    await p.route("http://127.0.0.1:54321/auth/v1/**", async (r) => {
      await new Promise((resolve) => setTimeout(resolve, delay));
      await r.fulfill({ json: { id: "test" } });
    });
    await p.route("http://127.0.0.1:3000/api", (r) =>
      r.fulfill({ json: { orders: [], metrics: [], settings: [] } }),
    );
    const url = "http://127.0.0.1:3000/admin";
    await p.goto(url + "?aktivasi=1");
    await p.getByText("Aktivasi admin", { exact: true }).waitFor();
    assert.equal(await p.locator("input[name=pass]").count(), 0);
    await p.goto(
      url +
        "#access_token=local-simulation&refresh_token=local-only&token_type=bearer&expires_in=3600&type=invite",
    );
    await p.getByText("Buat kata sandi", { exact: true }).waitFor();
    assert.equal(p.url(), url + "?aktivasi=1");
    await p.reload();
    for (const name of ["pass", "repeat"])
      await p
        .locator("[name=" + name + "]")
        .fill("fictitious local simulation");
    await p.getByText("Simpan dan masuk").click();
    await p.getByText("Ruang admin", { exact: true }).waitFor();
    assert.equal(p.url(), url);
    console.log("PASS invite and reload", delay);
    await p.close();
  }
} finally {
  await browser.close();
}
