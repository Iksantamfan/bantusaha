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
    [agree, A] = useState(false),
    [yearly, setYearly] = useState({ d: "", h: "" });
  const box = useRef(null);
  const current = data[plan];
  const costs = Number(yearly.d) + 12 * Number(yearly.h);
  const summary = [
    "Jenis usaha: " + (business || "Belum ditentukan"),
    current?.[0] + " · " + money(current?.[1] || 0),
    "Tambahan: " + (extras.join(", ") || "Tidak ada"),
    "Desain: " + style,
    "Domain dan hosting: " + domain,
    ...(current && costs > 0
      ? [
          "Estimasi tahun pertama termasuk domain dan hosting: " +
            money(costs + current[1]) +
            " (belum termasuk fitur tambahan)",
        ]
      : []),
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
    A(false);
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
        <small>Langkah {page + 1} / 3</small>
        <progress aria-label="Tahap pesanan" max="3" value={page + 1} />
        <h3 id="orderTitle">
          {
            [
              "Apa yang Anda butuhkan?",
              "Sesuaikan pilihan",
              "Periksa ringkasan",
            ][page]
          }
        </h3>
        {page === 0 && (
          <>
            {data.map(([title, price], i) => (
              <button
                className={"choice " + (plan === i ? "" : "outline")}
                key={title}
                aria-pressed={plan === i}
                onClick={() => choose(i)}
              >
                <span>
                  <strong>
                    {
                      [
                        "Memperkenalkan usaha",
                        "Menerima pesanan atau reservasi",
                        "Mencatat transaksi dan shift",
                        "Menghubungkan dapur atau dua cabang",
                      ][i]
                    }
                  </strong>
                  <span>
                    {title} · {money(price)}
                  </span>
                </span>
                <span className="radioDot" aria-hidden="true" />
              </button>
            ))}
            <input
              aria-label="Jenis usaha (opsional)"
              maxLength={60}
              value={business}
              onChange={(e) => B(e.target.value)}
              placeholder="Jenis usaha, misalnya kafe (opsional)"
            />
          </>
        )}
        {page === 1 && (
          <>
            <label>
              Gaya desain
              <select value={style} onChange={(e) => S(e.target.value)}>
                {[
                  "Diskusi dulu",
                  "Minimalis",
                  "Hangat",
                  "Elegan",
                  "Ekspresif",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Domain dan hosting
              <select value={domain} onChange={(e) => D(e.target.value)}>
                {[
                  "Diskusi dulu",
                  "Sudah punya",
                  "Beli sendiri, dibantu konfigurasi",
                  "Dibantu sesuai tagihan penyedia",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <details>
              <summary>Fitur tambahan ({extras.length})</summary>
              <p>
                Biaya tambahan disepakati saat konsultasi. Fitur bawaan paket
                tidak dikenai biaya lagi.
              </p>
              <div className="options">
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
              </div>
            </details>
            <details>
              <summary>Hitung biaya tahun pertama</summary>
              <Annual
                estimate={yearly}
                onEstimate={setYearly}
                base={current[1]}
              />
            </details>
          </>
        )}
        {page === 2 && (
          <>
            <div className="note">{summary}</div>
            <p>
              Kode sumber dijual terpisah. Belum ada kewajiban bayar.{" "}
              <a href="#FAQ">
                <u>Baca ketentuan</u>
              </a>
            </p>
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
              {token || err
                ? "Kirim ke WhatsApp"
                : "Kirim ringkasan ke WhatsApp"}
            </a>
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
          {page < 2 && (
            <button
              disabled={page === 0 && !current}
              onClick={() => go(page + 1)}
            >
              {page === 0 ? "Lanjut" : "Lihat ringkasan"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export function Annual({ estimate, onEstimate, base = 0 }) {
  const [local, setLocal] = useState({ d: "", h: "" });
  const values = estimate ?? local;
  const update = onEstimate ?? setLocal;
  const cost = Number(values.d) + Number(values.h) * 12;
  return (
    <div className="stack estimate">
      <p>Masukkan perkiraan dari penyedia. Kolom kosong dihitung Rp0.</p>
      {[
        ["d", "Domain per tahun (Rp)"],
        ["h", "Hosting per bulan (Rp)"],
      ].map(([k, title]) => (
        <label key={k}>
          {title}
          <input
            type="text"
            inputMode="numeric"
            value={values[k]}
            placeholder="0"
            onChange={(e) =>
              update({
                ...values,
                [k]: e.target.value.replace(/[^0-9]/g, "").slice(0, 10),
              })
            }
          />
        </label>
      ))}
      {cost > 0 && (
        <div aria-live="polite">
          Domain dan hosting per tahun · {money(cost)}
          {base > 0 && (
            <>
              <strong>Estimasi tahun pertama · {money(base + cost)}</strong>
              Termasuk paket. Belum termasuk fitur tambahan dan kode sumber.
            </>
          )}
        </div>
      )}
    </div>
  );
}
