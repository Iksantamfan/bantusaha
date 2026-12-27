"use client";
import { createClient } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
import { money, plans } from "../data";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const client = url && key ? createClient(url, key) : null;
async function documentPdf(r, receipt) {
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica);
  const title = receipt ? "Kuitansi" : "Tagihan";
  const amount = r.paid ? r.price - r.paid : Math.ceil(r.price / 2);
  const lines = [
    "BantuUsaha",
    title,
    r.id,
    new Date().toLocaleDateString("id-ID"),
    ...r.summary.split("\n").flatMap((x) => x.match(/.{1,72}/g) || []),
    "Total proyek " + money(r.price),
    "Diterima " + money(r.paid),
    "Sisa " + money(r.price - r.paid),
    ...r.history.map((h) => h.date.slice(0, 10) + "  " + money(h.amount)),
    receipt
      ? "Bukti penerimaan pembayaran"
      : (r.paid ? "Pelunasan " : "DP 50% ") + money(amount),
    "WhatsApp 0857-7609-5147",
  ];
  let page,
    y = 0;
  for (const [i, l] of lines.entries()) {
    if (y < 60) {
      page = doc.addPage();
      y = 775;
    }
    page.drawText(l.replace(/[^ -~]/g, " "), {
      font,
      size: i < 2 ? 25 : 11,
      x: 44,
      y,
    });
    y -= i < 2 ? 42 : 21;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([await doc.save()], { type: "application/pdf" }),
  );
  a.download = title + "-" + r.id + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export default function Dashboard() {
  const [activate, activateMode] = useState(false),
    [setup, setupMode] = useState(false),
    [busy, wait] = useState(false);
  const [result, R] = useState(null),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("Semua"),
    [msg, M] = useState(""),
    [pricing, P] = useState(plans),
    [promo, C] = useState(""),
    [link, L] = useState(null);
  async function run(body, path = "/api") {
    M("");
    try {
      const { data } = await client.auth.getSession();
      if (!data.session) {
        R(null);
        return;
      }
      const res = await fetch(path, {
        method: body ? "POST" : "GET",
        headers: {
          authorization: "Bearer " + data.session.access_token,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.status === 403) R(null);
      if (res.status === 409) {
        await run();
        M(
          "Data pembayaran berubah atau proyek dibatalkan. Periksa kembali riwayatnya.",
        );
        return;
      }
      if (!res.ok) throw Error();
      const x = await res.json();
      if (x.url) {
        L({ id: body.id, url: x.url });
        return;
      }
      if (body) {
        L(null);
        await run();
        return;
      }
      R(x);
      P(x.settings.find((s) => s.id === "plans")?.value || plans);
      C(x.settings.find((s) => s.id === "promos")?.value || "");
    } catch {
      M(
        "Akses ditolak atau konfigurasi belum lengkap. Periksa sesi, data dan koneksi.",
      );
    }
  }
  useEffect(() => {
    if (!client) return;
    const invited =
      location.hash.includes("type=invite") ||
      location.hash.includes("type=recovery");
    if (invited) setupMode(true);
    else if (new URLSearchParams(location.search).has("aktivasi"))
      activateMode(true);
    else run();
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        R(null);
        L(null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  if (!client)
    return (
      <main className="wrap admin">
        <h2>Admin BantuUsaha</h2>Supabase belum dikonfigurasi. Akses data
        dinonaktifkan.
      </main>
    );
  if (setup)
    return (
      <form
        className="wrap stack admin"
        onSubmit={async (e) => {
          e.preventDefault();
          const input = new FormData(e.currentTarget);
          const password = String(input.get("pass"));
          if (password !== input.get("repeat")) {
            M("Kedua kata sandi belum sama.");
            return;
          }
          wait(true);
          try {
            const { error } = await client.auth.updateUser({ password });
            if (error) {
              M(
                "Kata sandi belum tersimpan. Periksa sesi aktivasi dan coba kembali.",
              );
              return;
            }
            setupMode(false);
            activateMode(false);
            history.replaceState(null, "", "/admin");
            await run();
          } finally {
            wait(false);
          }
        }}
      >
        <h2>Buat kata sandi</h2>
        <label>
          Kata sandi baru, minimal 12 karakter
          <input
            required
            minLength={12}
            name="pass"
            type="password"
            autoComplete="new-password"
          />
        </label>
        <label>
          Ulangi kata sandi
          <input
            required
            minLength={12}
            name="repeat"
            type="password"
            autoComplete="new-password"
          />
        </label>
        <button disabled={busy}>Simpan dan masuk</button>
        <div role="status">{msg}</div>
      </form>
    );
  if (activate)
    return (
      <form
        className="wrap stack admin"
        onSubmit={async (e) => {
          e.preventDefault();
          const input = new FormData(e.currentTarget);
          wait(true);
          try {
            const { error } = await client.auth.verifyOtp({
              type: "invite",
              email: String(input.get("email")).trim(),
              token: String(input.get("otp")).trim(),
            });
            if (error) {
              M(
                "Periksa email dan kode. Kode yang kedaluwarsa tidak bisa dipakai.",
              );
              return;
            }
            M("");
            setupMode(true);
          } finally {
            wait(false);
          }
        }}
      >
        <h2>Aktivasi admin</h2>
        <p>Masukkan kode dari undangan BantuUsaha.</p>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Kode aktivasi
          <input
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />
        </label>
        <button disabled={busy}>Verifikasi kode</button>
        <a href="/admin">Kembali ke halaman masuk</a>
        <div role="status">{msg}</div>
      </form>
    );
  if (!result)
    return (
      <form
        className="wrap stack admin"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await client.auth.signInWithPassword(
            Object.fromEntries(new FormData(e.target)),
          );
          if (error) M("Gagal masuk.");
          else run();
        }}
      >
        <h2>Masuk sebagai admin</h2>
        <input required type="email" placeholder="Email" name="email" />
        <input
          required
          type="password"
          name="password"
          placeholder="Kata sandi"
        />
        <button>Masuk</button>
        <a href="/admin?aktivasi=1">Aktifkan akun dari undangan</a>
        {msg}
      </form>
    );
  const { orders, metrics } = result;
  const group = (event, field) =>
    Object.entries(
      metrics
        .filter((m) => !event || event === m.event)
        .reduce((a, m) => {
          let key = m[field] || "Tanpa kampanye";
          a[key] = (a[key] || 0) + 1;
          return a;
        }, Object.create(null)),
    )
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => (
        <p key={k}>
          {k} · {n}
        </p>
      ));
  return (
    <main className="wrap admin">
      <div className="row">
        <h2>Ruang admin</h2>
        <button onClick={() => run()}>Muat ulang</button>
        <button
          onClick={async () => {
            await client.auth.signOut();
            location.reload();
          }}
        >
          Keluar
        </button>
      </div>
      {msg && (
        <div role="alert" className="bill" style={{ color: "white" }}>
          {msg}
        </div>
      )}
      <div className="cols">
        <div className="panel">
          Dana diterima <h3>{money(orders.reduce((s, r) => s + r.paid, 0))}</h3>
          {orders.length} permintaan
        </div>
        <div className="panel">
          Aktivitas dengan izin pengunjung{group("", "event")}
        </div>
      </div>
      <small>Maksimal 1.000 data terbaru per tabel</small>
      <details>
        <summary>Paket dilihat, demo dan kunjungan dari kampanye</summary>
        {group("ViewContent", "item")}
        <h3>Demo</h3>
        {group("Demo", "item")}
        <h3>Kunjungan per kampanye</h3>
        {group("PageView", "source")}
      </details>
      <details>
        <summary>Atur paket dan harga</summary>
        {pricing.map((p, i) => (
          <div className="stack panel" key={i}>
            {p.map((v, j) => (
              <label key={j}>
                {
                  [
                    "Nama",
                    "Harga",
                    "Hari",
                    "Ringkasan",
                    "Fitur, pisahkan dengan |",
                  ][j]
                }{" "}
                <textarea
                  value={v}
                  onChange={(e) =>
                    P(
                      pricing.map((r, k) =>
                        i !== k
                          ? r
                          : r.map((w, l) =>
                              l !== j
                                ? w
                                : j === 1
                                  ? Number(e.target.value)
                                  : e.target.value,
                            ),
                      ),
                    )
                  }
                />
              </label>
            ))}
          </div>
        ))}
        <button
          onClick={() =>
            run({ action: "settings", id: "plans", value: pricing })
          }
        >
          Simpan paket
        </button>
      </details>
      <details>
        <summary>Kode promo untuk konsultasi manual</summary>
        <textarea
          placeholder="Kode dan syarat per baris"
          value={promo}
          onChange={(e) => C(e.target.value)}
        />
        <button
          onClick={() =>
            run({ action: "settings", id: "promos", value: promo })
          }
        >
          Simpan daftar
        </button>
      </details>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          run({
            action: "add",
            summary: e.target.summary.value,
            price: +e.target.price.value,
          });
        }}
      >
        <h3>Catat calon klien atau pesanan</h3>
        <textarea
          required
          placeholder="Referensi dan kebutuhan"
          name="summary"
        />
        <input
          required
          type="number"
          name="price"
          placeholder="Harga"
          min="500000"
        />
        <button>Tambah</button>
      </form>
      <h3>Pesanan</h3>
      <div className="row">
        <input
          type="search"
          placeholder="Cari nomor atau usaha"
          aria-label="Cari pesanan"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter pembayaran"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {["Semua", "Belum bayar", "Sudah DP", "Lunas", "Batal"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {orders
        .filter(
          (r) =>
            (r.id + " " + r.summary)
              .toLowerCase()
              .includes(search.trim().toLowerCase()) &&
            (filter === "Semua" ||
              filter ===
                (r.status === "Batal"
                  ? "Batal"
                  : r.paid === 0
                    ? "Belum bayar"
                    : r.paid === r.price
                      ? "Lunas"
                      : "Sudah DP")),
        )
        .map((r) => (
          <details key={r.id}>
            <summary>
              {r.summary.split("\n")[0]} · {r.status} · {money(r.paid)}
            </summary>
            <div className="note">
              {r.id} · {r.created_at.slice(0, 10)}
              <br />
              {r.summary}
            </div>
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                run({
                  action: "update",
                  id: r.id,
                  status: e.target.status.value,
                  notes: e.target.notes.value,
                  revisions: +e.target.revisions.value,
                });
              }}
            >
              <select name="status" defaultValue={r.status}>
                {[
                  "Permintaan",
                  "Konsultasi",
                  "Contoh",
                  "Kesepakatan",
                  "Pengerjaan",
                  "Pratinjau",
                  "Revisi",
                  "Disetujui",
                  "Serah terima",
                  "Batal",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <textarea
                name="notes"
                defaultValue={r.notes}
                placeholder="Progres dan permintaan revisi"
              />
              <label>
                Putaran revisi{" "}
                <input
                  type="number"
                  name="revisions"
                  min="0"
                  defaultValue={r.revisions}
                />
              </label>
              <button>Simpan progres</button>
            </form>
            <p>
              Harga {money(r.price)} · Sisa {money(r.price - r.paid)}
            </p>
            {r.history.map((h) => (
              <p key={h.ref}>
                {h.date} · {money(h.amount)}
              </p>
            ))}
            <div className="row">
              {r.status !== "Batal" && r.paid < r.price && (
                <>
                  <button onClick={() => documentPdf(r, false)}>
                    Tagihan PDF
                  </button>
                  <button
                    onClick={() => {
                      const amount = r.paid
                        ? r.price - r.paid
                        : Math.ceil(r.price / 2);
                      if (
                        confirm(
                          "Sudah menerima " + money(amount) + " secara manual?",
                        )
                      )
                        run({
                          action: "paid",
                          id: r.id,
                          expected: r.paid,
                          amount,
                        });
                    }}
                  >
                    Konfirmasi {r.paid ? "pelunasan" : "DP"}
                  </button>
                  {result.gatewayEnabled && (
                    <button onClick={() => run({ id: r.id }, "/api/payment")}>
                      Buat tautan Midtrans
                    </button>
                  )}
                  {link?.id === r.id && <input readOnly value={link.url} />}
                </>
              )}
              {r.paid > 0 && (
                <button onClick={() => documentPdf(r, true)}>
                  Kuitansi PDF
                </button>
              )}
            </div>
          </details>
        ))}
    </main>
  );
}
