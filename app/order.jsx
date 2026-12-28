import { useState, useRef, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { money, wa } from "./data";
import { track } from "./tracking";
export default function Order({ data, plan, setPlan }) {
  const [business, B] = useState(""),
    [extras, E] = useState([]),
    [style, S] = useState("Diskusi dulu"),
    [domain, D] = useState("Diskusi dulu"),
    [token, T] = useState(""),
    [pending, L] = useState(false),
    [err, X] = useState(""),
    [agree, A] = useState(false),
    [yearly, setYearly] = useState({ d: "", h: "" });
  const settings = useRef(null);
  const current = data[plan];
  const costs = Number(yearly.d) + 12 * Number(yearly.h);
  const summary = [
    business.trim() && "Usaha saya: " + business.trim(),
    current && extras.length > 0 && "Tambahan: " + extras.join(", "),
    current && style !== "Diskusi dulu" && "Desain: " + style,
    current && domain !== "Diskusi dulu" && "Domain dan hosting: " + domain,
    ...(current && costs > 0
      ? [
          "Estimasi tahun pertama termasuk domain dan hosting: " +
            money(costs + current[1]) +
            " (belum termasuk fitur tambahan)",
        ]
      : []),
  ]
    .filter(Boolean)
    .join("\n");
  const opening = current
    ? "saya mau tanya paket " +
      current[0] +
      " BantuUsaha (" +
      money(current[1]) +
      ")."
    : "saya ingin konsultasi dengan BantuUsaha. Bisa bantu pilihkan paket yang cocok?";
  const message = [opening, summary, token && "Nomor permintaan: " + token]
    .filter(Boolean)
    .join("\n");
  useEffect(() => {
    if (plan === 3) E((list) => list.filter((item) => item !== "Keanggotaan"));
    A(false);
    T("");
    X("");
  }, [plan, summary, current?.[1]]);
  async function save() {
    L(true);
    try {
      const r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "order",
          plan,
          summary: summary || "Konsultasi paket tanpa tambahan",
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
    <div
      className="stack quickOrder"
      tabIndex={-1}
      role="group"
      aria-labelledby="orderTitle"
    >
      <fieldset disabled={pending}>
        <label>
          Paket
          <select
            value={plan}
            onChange={(e) => setPlan(Number(e.target.value))}
          >
            <option value={-1}>Belum yakin, bantu saya pilih</option>
            {data.map(([title], i) => (
              <option key={title} value={i}>
                {title}
              </option>
            ))}
          </select>
        </label>
        {current && (
          <div aria-live="polite" className="quote">
            <strong>{money(current[1])}</strong>
            <span>DP 50% setelah sepakat · {money(current[1] / 2)}</span>
            <span>
              {current[2]} hari kalender · {plan + 2} revisi
            </span>
            <span>Domain, hosting dan kode sumber dijual terpisah.</span>
          </div>
        )}
        <label>
          Jenis usaha <span>(opsional)</span>
          <input
            type="text"
            maxLength={60}
            value={business}
            onChange={(e) => B(e.target.value)}
            placeholder="Misalnya, kedai kopi"
          />
        </label>
        {current && (
          <details ref={settings}>
            <summary>Sesuaikan detail (opsional)</summary>
            <div className="stack preferences">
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
              <button
                className="outline"
                onClick={() => {
                  settings.current.open = false;
                  settings.current
                    .querySelector("summary")
                    .focus({ preventScroll: true });
                  settings.current.scrollIntoView({ block: "center" });
                }}
              >
                Selesai
              </button>
            </div>
          </details>
        )}
      </fieldset>
      <a className="btn" onClick={() => track("Contact")} href={wa(message)}>
        Lanjut ke WhatsApp <ArrowUpRight aria-hidden="true" size={18} />
      </a>
      {current && (
        <details className="receipt">
          <summary>Lihat ringkasan</summary>
          <div className="note">{message}</div>
          <p>
            <a href="#FAQ">
              <u>Baca ketentuan</u>
            </a>
          </p>
          {!token && !err && (
            <>
              <label>
                <input
                  type="checkbox"
                  disabled={pending}
                  checked={agree}
                  onChange={(e) => A(e.target.checked)}
                />
                Simpan ringkasan di BantuUsaha untuk konsultasi. Jangan masukkan
                data pribadi.
              </label>
              <button
                className="outline"
                disabled={!agree || pending}
                onClick={save}
              >
                {pending ? "Menyimpan…" : "Buat nomor permintaan"}
              </button>
            </>
          )}
          <p role="status">
            {err ||
              (token && "Nomor permintaan sudah masuk ke pesan WhatsApp.")}
          </p>
        </details>
      )}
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
