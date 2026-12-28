import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { money, wa } from "./data";
import { track } from "./tracking";
export default function Order({ data, plan, setPlan }) {
  const [page, G] = useState(0),
    [business, B] = useState(""),
    [extras, E] = useState([]),
    [style, S] = useState("Diskusi dulu"),
    [domain, D] = useState("Diskusi dulu"),
    [token, T] = useState(""),
    [pending, L] = useState(false),
    [err, X] = useState(""),
    [agree, A] = useState(false);
  const box = useRef(null);
  const current = data[plan];
  const summary = [
    "Jenis usaha: " + (business || "Belum ditentukan"),
    current?.[0] + " · " + money(current?.[1] || 0),
    "Tambahan: " + (extras.join(", ") || "Tidak ada"),
    "Desain: " + style,
    "Domain dan hosting: " + domain,
  ].join("\n");
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      gsap.fromTo(
        box.current,
        { opacity: 0.5, x: 10 },
        { opacity: 1, x: 0, duration: 0.35 },
      );
  }, [page]);
  function choose(i) {
    setPlan(i);
    if (i === 3) E(extras.filter((s) => s !== "Keanggotaan"));
  }
  function go(n) {
    G(n);
    T("");
    X("");
    requestAnimationFrame(() => {
      box.current?.focus({ preventScroll: true });
      box.current?.closest(".cols")?.scrollIntoView({ block: "start" });
    });
  }
  async function save() {
    L(true);
    try {
      const r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "order",
          plan,
          summary,
          price: current[1],
        }),
      });
      if (!r.ok) throw Error();
      T((await r.json()).id);
      track("Lead", current[0]);
    } catch {
      X(
        "Permintaan belum tersimpan. Anda tetap bisa mengirim ringkasan langsung ke WhatsApp.",
      );
    } finally {
      L(false);
    }
  }
  return (
    <div className="cols">
      <div className="panel bill">
        {current ? (
          <>
            <strong>{current[0]}</strong>
            <div className="price">{money(current[1])}</div>
            <p>
              DP 50% · {money(current[1] / 2)} / {current[2]} hari kalender /{" "}
              {plan + 2} revisi
            </p>
          </>
        ) : (
          "Pilih paket untuk melihat harga dan DP."
        )}
        <p>Tambahan, domain dan hosting di luar harga paket.</p>
      </div>
      <div
        ref={box}
        className="stack"
        tabIndex={-1}
        role="group"
        aria-labelledby="orderTitle"
      >
        <small>Langkah {page + 1} / 6</small>
        <progress max="6" value={page + 1} />
        <h3 id="orderTitle">
          {
            [
              "Apa jenis usaha Anda?",
              "Pilih paket",
              "Fitur tambahan",
              "Gaya desain",
              "Domain dan hosting",
              "Periksa ringkasan",
            ][page]
          }
        </h3>
        {page === 0 && (
          <>
            <input
              aria-label="Jenis usaha (opsional)"
              maxLength={60}
              value={business}
              onChange={(e) => B(e.target.value)}
              placeholder="Misalnya, kedai kopi (opsional)"
            />
            <p>
              Belum tahu paket yang cocok? Pilih kebutuhan utama Anda untuk
              melihat rekomendasi.
            </p>
            {[
              "Menampilkan profil dan lokasi",
              "Menerima pesanan dan reservasi",
              "Mengelola kasir dan shift",
              "Menghubungkan dapur atau dua cabang",
            ].map((s, i) => (
              <button
                aria-pressed={plan === i}
                className={plan === i ? "" : "outline"}
                key={s}
                onClick={() => {
                  choose(i);
                  go(1);
                }}
              >
                {s}
              </button>
            ))}
          </>
        )}
        {page === 1 &&
          data.map(([k, v], i) => (
            <button
              aria-pressed={plan === i}
              className={plan === i ? "" : "outline"}
              key={k}
              onClick={() => choose(i)}
            >
              {k} · {money(v)}
            </button>
          ))}
        {page === 2 && (
          <>
            <p>
              Opsional. Biaya melalui konsultasi. Fitur bawaan paket tidak
              dikenai biaya lagi.
            </p>
            {[
              "Halaman tambahan",
              "Integrasi pembayaran otomatis",
              "Beberapa bahasa",
              ...(plan === 3 ? [] : ["Keanggotaan"]),
              "Asisten AI",
              "Integrasi API WhatsApp",
              "Desain logo",
              "SEO lanjutan",
              "Fitur khusus",
            ].map((s) => (
              <label key={s}>
                <input
                  type="checkbox"
                  checked={extras.includes(s)}
                  onChange={() =>
                    E(
                      extras.includes(s)
                        ? extras.filter((t) => t !== s)
                        : [...extras, s],
                    )
                  }
                />
                {s}
              </label>
            ))}
          </>
        )}
        {page === 3 &&
          ["Minimalis", "Hangat", "Elegan", "Ekspresif", "Diskusi dulu"].map(
            (s) => (
              <button
                key={s}
                aria-pressed={style === s}
                className={style === s ? "" : "outline"}
                onClick={() => S(s)}
              >
                {s}
              </button>
            ),
          )}
        {page === 4 && (
          <>
            {[
              "Sudah punya",
              "Beli sendiri, dibantu konfigurasi",
              "Dibantu sesuai tagihan penyedia",
              "Diskusi dulu",
            ].map((s) => (
              <button
                key={s}
                aria-pressed={domain === s}
                className={domain === s ? "" : "outline"}
                onClick={() => D(s)}
              >
                {s}
              </button>
            ))}
            <details>
              <summary>Hitung anggaran tahunan</summary>
              <Annual />
            </details>
          </>
        )}
        {page === 5 && (
          <>
            <div className="note">{summary}</div>
            <p>
              Kode sumber dijual terpisah. Belum ada kewajiban bayar.{" "}
              <a href="#FAQ">
                <u>Baca ketentuan</u>
              </a>
            </p>
            {!token && !err ? (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={() => A(!agree)}
                  />
                  Simpan pilihan ini di BantuUsaha untuk konsultasi. Jangan
                  masukkan data pribadi.
                </label>
                <button disabled={!agree || pending} onClick={save}>
                  {pending ? "Menyimpan…" : "Buat nomor permintaan"}
                </button>
              </>
            ) : (
              <p>
                {err ||
                  "Nomor permintaan " +
                    token +
                    ". Kirim ringkasan agar kami dapat membalas."}
              </p>
            )}
            <a
              className="btn"
              onClick={() => track("Contact")}
              href={wa(
                "saya mau tanya paket " +
                  current[0] +
                  " BantuUsaha. " +
                  (token ? "Ref " + token : "") +
                  "\n" +
                  summary,
              )}
            >
              {token || err ? "Kirim ke WhatsApp" : "WhatsApp tanpa menyimpan"}
            </a>
          </>
        )}
        <div className="row">
          {page > 0 && (
            <button
              disabled={pending}
              className="outline"
              onClick={() => go(page - 1)}
            >
              Kembali
            </button>
          )}
          {page < 5 && (
            <button
              disabled={page === 1 && !current}
              onClick={() => go(page + 1)}
            >
              {page === 0
                ? "Lihat paket"
                : page === 4
                  ? "Lihat ringkasan"
                  : "Lanjut"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export function Annual() {
  const [d, D] = useState(0),
    [h, H] = useState(0);
  return (
    <div className="stack">
      <p>
        Masukkan estimasi dari penyedia. Harga sebenarnya mengikuti tagihan dan
        kapasitas yang dipilih.
      </p>
      <label>
        Domain per tahun (Rp)
        <input
          type="number"
          min="0"
          onChange={(e) => D(Math.max(0, +e.target.value))}
        />
      </label>
      <label>
        Hosting per bulan (Rp)
        <input
          type="number"
          min="0"
          onChange={(e) => H(Math.max(0, +e.target.value))}
        />
      </label>
      {d + h > 0 && <strong>Estimasi setahun {money(d + h * 12)}</strong>}
    </div>
  );
}
