"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ReceiptText,
  RotateCcw,
  Store,
} from "lucide-react";
import { money, wa } from "../data";

const drinks = [
  { name: "Latte", price: 32000, desc: "Espresso lembut dengan susu hangat.", color: "#b07a45", top: "#f3dfc2", bg: "#f7ead9" },
  { name: "Es Latte", price: 34000, desc: "Kopi susu dingin, manisnya pas.", color: "#8a5a33", top: "#fff4df", bg: "#e8f0e9" },
  { name: "Cappuccino", price: 32000, desc: "Busa susu tebal, taburan cokelat.", color: "#9c6a3f", top: "#f8ead2", bg: "#f3e4d3" },
  { name: "Americano", price: 28000, desc: "Kopi hitam pekat tanpa susu.", color: "#3b2417", top: "#6b4429", bg: "#e9ded2" },
  { name: "Kopi Dingin", price: 26000, desc: "Diseduh dingin, segar dan ringan.", color: "#5b3a22", top: "#cfe3ef", bg: "#dfeaf2" },
  { name: "Moka", price: 38000, desc: "Kopi, cokelat, dan susu jadi satu.", color: "#6e4630", top: "#e9c9a8", bg: "#f0dfd2" },
];

const modes = [
  {
    id: "profil",
    label: "Website Profil",
    price: "Rp500.000",
    result: "Pelanggan lihat menu, foto, lokasi, dan jam buka, lalu chat WhatsApp Anda.",
    head: "Ini contoh website usaha Anda. Pelanggan lihat menu, foto, lokasi, dan jam buka, lalu chat WhatsApp Anda.",
    steps: ["Ketuk satu menu", "Buka Galeri", "Lihat Kontak dan jam buka"],
  },
  {
    id: "katalog",
    label: "Katalog & Booking",
    price: "Rp1.000.000",
    result: "Pelanggan pilih menu sendiri, atur jumlah, lalu pesanan masuk ke WhatsApp Anda.",
    head: "Pelanggan pilih menu dan kirim pesanan ke WhatsApp Anda. Coba sendiri seperti pelanggan Anda.",
    steps: ["Ketuk tombol tambah pada satu minuman", "Atur jumlahnya", "Kirim pesanan simulasi"],
  },
  {
    id: "kasir",
    label: "Kasir",
    price: "Rp1.750.000",
    result: "Catat penjualan di HP atau tablet, total dan kembalian terhitung sendiri.",
    head: "Ini ContohPosKasir, kasir di HP atau tablet Anda. Masuk PIN Kasir 1111, ketuk menu, lalu bayar. Tidak ada uang beneran yang berpindah.",
    steps: ["Masuk PIN Kasir 1111", "Ketuk satu menu, masuk keranjang", "Bayar, lihat struknya"],
  },
];

function DrinkArt({ d, big = false }) {
  return (
    <svg className={"drink-art" + (big ? " big" : "")} viewBox="0 0 120 90" role="img" aria-label={d.name}>
      <rect width="120" height="90" rx="14" fill={d.bg} />
      <circle cx="96" cy="18" r="14" fill="#ffffff" opacity="0.55" />
      <path d="M38 28h44l-5 46a8 8 0 0 1-8 7H51a8 8 0 0 1-8-7L38 28Z" fill="#ffffff" />
      <path d="M41 38h38l-3.6 35a6 6 0 0 1-6 5.4H50.6a6 6 0 0 1-6-5.4L41 38Z" fill={d.color} />
      <path d="M41 38h38l-.8 8H41.8L41 38Z" fill={d.top} />
      <path d="M66 12 58 36" stroke="#2f7d5b" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="60" cy="84" rx="30" ry="4" fill="#000000" opacity="0.12" />
    </svg>
  );
}

function Checklist({ steps, done }) {
  return (
    <ol className="demo-steps" aria-label="Panduan demo">
      {steps.map((s, i) => (
        <li key={s} className={done[i] ? "done" : ""}>
          <span>{done[i] ? <Check /> : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export default function DemoPage() {
  const [mode, setMode] = useState("kasir");
  const [full, setFull] = useState(false);
  const [tab, setTab] = useState("menu");
  const [picked, setPicked] = useState(null);
  const [seen, setSeen] = useState({ menu: false, galeri: false, kontak: false });
  const [cart, setCart] = useState({});
  const [adjusted, setAdjusted] = useState(false);
  const [method, setMethod] = useState("");
  const [cash, setCash] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [slot, setSlot] = useState("");
  const [booked, setBooked] = useState("");
  const [kasirDone, setKasirDone] = useState([false, false, false]);
  const kasirFrame = useRef(null);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const m = q.get("mode");
    if (modes.some((x) => x.id === m)) setMode(m);
    if (q.get("paket") === "lengkap") setFull(true);
  }, []);

  useEffect(() => {
    function onMessage(e) {
      if (e.origin !== location.origin) return;
      if (e.data?.type !== "bantusaha-demo-kasir") return;
      if (Array.isArray(e.data.done) && e.data.done.length === 3)
        setKasirDone(e.data.done.map(Boolean));
    }
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);

  const current = modes.find((m) => m.id === mode);
  const items = Object.keys(cart).filter((i) => cart[i] > 0);
  const count = items.reduce((s, i) => s + cart[i], 0);
  const total = items.reduce((s, i) => s + drinks[i].price * cart[i], 0);
  const done = useMemo(() => {
    if (mode === "profil") return [seen.menu, seen.galeri, seen.kontak];
    if (mode === "katalog") return [count > 0 || !!receipt, adjusted, !!receipt];
    return kasirDone;
  }, [mode, seen, count, adjusted, receipt, kasirDone]);

  function reset(nextMode) {
    setCart({});
    setAdjusted(false);
    setMethod("");
    setCash("");
    setReceipt(null);
    setSlot("");
    setBooked("");
    setTab("menu");
    setPicked(null);
    setSeen({ menu: false, galeri: false, kontak: false });
    if (nextMode) {
      if (nextMode === "kasir") setKasirDone([false, false, false]);
      setMode(nextMode);
    } else if (mode === "kasir") {
      setKasirDone([false, false, false]);
      kasirFrame.current?.contentWindow?.postMessage(
        { type: "bantusaha-demo-kasir-reset" },
        location.origin,
      );
    }
  }
  function change(i, n) {
    if ((cart[i] || 0) > 0) setAdjusted(true);
    setCart({ ...cart, [i]: Math.max(0, (cart[i] || 0) + n) });
    setReceipt(null);
  }
  function finish() {
    setReceipt({
      lines: items.map((i) => ({ name: drinks[i].name, qty: cart[i], sub: drinks[i].price * cart[i] })),
      total,
      method: mode === "katalog" ? "Pesanan masuk ke WhatsApp pemilik" : method,
      change: method === "Tunai" && cash ? Math.max(0, Number(cash) - total) : null,
    });
    setCart({});
    setTimeout(() => document.getElementById("struk")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  }

  return (
    <div className="demo-page">
      <header className="demo-top">
        <a href="/" className="demo-back"><ArrowLeft /> BantuUsaha</a>
        <strong>Demo</strong>
        <a className="demo-wa" href={wa("saya mau tanya demo BantuUsaha.")}><MessageCircle /> WhatsApp</a>
      </header>

      <main className="demo-wrap">
        <p className="demo-kicker">Website khusus demo</p>
        <h1>Coba dulu, baru putuskan.</h1>
        <p className="demo-lead">
          Ini contoh untuk kafe fiktif Kopi Sela. Semua pesanan dan pembayaran hanya simulasi, tidak ada uang yang berpindah.
        </p>

        <div className="demo-picker" role="tablist" aria-label="Pilih demo">
          {modes.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={mode === m.id}
              className={mode === m.id ? "active" : ""}
              onClick={() => reset(m.id)}
            >
              <span>{m.label}</span>
              <b>{m.price}</b>
              <small>{m.result}</small>
            </button>
          ))}
        </div>

        <section className="demo-panel" aria-live="polite">
          <div className="demo-head">
            <div>
              <p className="demo-kicker">{current.label} · {mode === "kasir" && full ? "Rp2.500.000" : current.price}</p>
              <h2>{current.head}</h2>
            </div>
            <button className="demo-reset" onClick={() => reset()}><RotateCcw /> Ulangi</button>
          </div>
          <Checklist steps={current.steps} done={done} />

          {mode === "profil" && (
            <div className="shop">
              <div className="shop-hero">
                <div>
                  <small>Jakarta · Kafe</small>
                  <h3>Kopi Sela</h3>
                  <p>Untuk jeda di tengah kota. Buka setiap hari 08.00 sampai 20.00.</p>
                  <a className="shop-cta" href={wa("saya mau tanya contoh website profil BantuUsaha.")}>
                    <MessageCircle /> Chat WhatsApp
                  </a>
                </div>
                <DrinkArt d={drinks[1]} big />
              </div>
              <div className="shop-tabs">
                {[["menu", "Menu"], ["galeri", "Galeri"], ["kontak", "Kontak"]].map(([id, label]) => (
                  <button
                    key={id}
                    className={tab === id ? "active" : ""}
                    onClick={() => { setTab(id); setSeen({ ...seen, [id]: true }); }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tab === "menu" && (
                <>
                  <p className="demo-hint">Ketuk menu untuk lihat keterangannya.</p>
                  <div className="menu-list">
                    {drinks.map((d, i) => (
                      <button key={d.name} className={picked === i ? "active" : ""} onClick={() => { setPicked(i); setSeen({ ...seen, menu: true }); }}>
                        <DrinkArt d={d} />
                        <span><b>{d.name}</b><small>{d.desc}</small></span>
                        <strong>{money(d.price)}</strong>
                      </button>
                    ))}
                  </div>
                  {picked !== null && (
                    <div className="demo-note">
                      <b>{drinks[picked].name} · {money(drinks[picked].price)}</b>
                      <p>{drinks[picked].desc} Di website Anda, tombol seperti ini bisa langsung membuka WhatsApp untuk pesan.</p>
                    </div>
                  )}
                </>
              )}
              {tab === "galeri" && (
                <div className="gallery">
                  {drinks.map((d, i) => (
                    <button key={d.name} onClick={() => setPicked(i)} aria-label={"Foto " + d.name}>
                      <DrinkArt d={d} big />
                      <span>{d.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {tab === "kontak" && (
                <div className="contact-card">
                  <p><MapPin /> Jl. Contoh 12, Jakarta (alamat fiktif)</p>
                  <p><Clock /> Setiap hari 08.00 sampai 20.00</p>
                  <p><Store /> Makan di tempat dan bawa pulang</p>
                  <a className="shop-cta" href={wa("saya mau dibuatkan website profil seperti demo BantuUsaha.")}>
                    <MessageCircle /> Mau website seperti ini
                  </a>
                </div>
              )}
            </div>
          )}

          {mode === "kasir" && (
            <>
              <div className="tier-row">
                <button className={!full ? "active" : ""} onClick={() => setFull(false)}>
                  <b>Profesional · Rp1,75jt</b>
                  <small>Kasir satu cabang, struk, laporan penjualan</small>
                </button>
                <button className={full ? "active" : ""} onClick={() => setFull(true)}>
                  <b>Lengkap · Rp2,5jt</b>
                  <small>Semua fitur Profesional, layar dapur, 2 cabang</small>
                </button>
              </div>
              <p className="demo-hint">
                Demo kasir ContohPosKasir. PIN Kasir 1111, PIN Admin 1234 untuk lihat laporan dan kelola menu.
              </p>
              <iframe
                ref={kasirFrame}
                className="demo-kasir-frame"
                src="/demo-kasir.html"
                title="Demo kasir ContohPosKasir"
              />
              <p className="demo-hint">
                Sempit di layar Anda?{" "}
                <a href="/demo-kasir.html" target="_blank" rel="noreferrer">
                  Buka demo kasir full layar
                </a>
                .
              </p>
              {full && (
                <p className="demo-note">
                  Versi Lengkap Rp2.500.000: semua fitur demo ini, ditambah layar dapur dan 2 cabang.
                </p>
              )}
            </>
          )}

          {mode === "katalog" && (
            <>
              <p className="demo-hint">Ketuk tombol tambah, lalu atur jumlahnya.</p>
              <div className="product-grid">
                {drinks.map((d, i) => (
                  <article key={d.name} className="product">
                    <button className="product-main" onClick={() => change(i, 1)} aria-label={"Tambah " + d.name}>
                      <DrinkArt d={d} big />
                      <b>{d.name}</b>
                      <span>{money(d.price)}</span>
                    </button>
                    <div className="stepper">
                      <button aria-label={"Kurangi " + d.name} onClick={() => change(i, -1)} disabled={!cart[i]}><Minus /></button>
                      <b>{cart[i] || 0}</b>
                      <button aria-label={"Tambah satu " + d.name} onClick={() => change(i, 1)}><Plus /></button>
                    </div>
                  </article>
                ))}
              </div>

              {items.length > 0 && (
                <div className="order-box">
                  <h3>Pesanan</h3>
                  {items.map((i) => (
                    <p key={i}><span>{cart[i]} × {drinks[i].name}</span><b>{money(drinks[i].price * cart[i])}</b></p>
                  ))}
                  {mode === "kasir" && (
                    <>
                      <p className="demo-hint">Pilih cara bayar pelanggan.</p>
                      <div className="chip-row">
                        {["Tunai", "QRIS manual"].map((m) => (
                          <button key={m} className={method === m ? "active" : ""} onClick={() => setMethod(m)}>{m}</button>
                        ))}
                      </div>
                      {method === "Tunai" && (
                        <input
                          inputMode="numeric"
                          aria-label="Uang diterima"
                          placeholder="Uang diterima, kosongkan jika pas"
                          value={cash}
                          onChange={(e) => setCash(e.target.value.replace(/\D/g, ""))}
                        />
                      )}
                      {method === "QRIS manual" && <p className="demo-hint">Pelanggan scan kode QRIS Anda, Anda cek sendiri uangnya masuk. Tanpa potongan dari kami.</p>}
                    </>
                  )}
                </div>
              )}

              {mode === "katalog" && (
                <div className="order-box">
                  <h3><CalendarClock /> Reservasi meja</h3>
                  <p className="demo-hint">Pilih jam, pemilik mengonfirmasi lewat WhatsApp.</p>
                  <div className="chip-row">
                    {["Hari ini 16.00", "Hari ini 19.00", "Besok 10.00", "Besok 19.00"].map((s) => (
                      <button key={s} className={slot === s ? "active" : ""} onClick={() => setSlot(s)}>{s}</button>
                    ))}
                  </div>
                  <button className="demo-secondary" disabled={!slot} onClick={() => setBooked(slot)}>
                    {slot ? "Coba reservasi " + slot : "Pilih jam dulu"}
                  </button>
                  {booked && <p className="demo-note">Simulasi reservasi {booked}. Menunggu konfirmasi pemilik lewat WhatsApp.</p>}
                </div>
              )}

              {receipt && (
                <div className="receipt-card" id="struk" aria-live="polite">
                  <p className="receipt-title"><ReceiptText /> Kopi Sela</p>
                  <small>{mode === "katalog" ? "Pesanan simulasi" : "Struk simulasi"} · bukan bukti pembayaran</small>
                  {receipt.lines.map((l) => (
                    <p key={l.name}><span>{l.qty} × {l.name}</span><b>{money(l.sub)}</b></p>
                  ))}
                  <p className="receipt-total"><span>Total</span><b>{money(receipt.total)}</b></p>
                  <p>{receipt.method}</p>
                  {receipt.change !== null && <p>Kembalian {money(receipt.change)}</p>}
                  {mode === "kasir" && full && <p className="demo-note">Versi Lengkap: pesanan ini juga tampil di layar dapur dan stok bahan berkurang sendiri.</p>}
                  <p>Terima kasih.</p>
                </div>
              )}
            </>
          )}
        </section>

        <section className="demo-cta">
          <h2>Mau dibuatkan untuk usaha Anda?</h2>
          <p>Minta contoh gratis dulu dengan nama usaha Anda. Tanpa kewajiban pesan.</p>
          <div className="chip-row">
            <a className="demo-primary" href={wa("saya mau minta contoh gratis BantuUsaha untuk usaha saya.")}>
              Minta contoh gratis <ArrowRight />
            </a>
            <a className="demo-secondary" href="/#Harga">Lihat harga paket</a>
          </div>
          <p className="demo-hint">WhatsApp 0882-1074-1644</p>
        </section>
      </main>

      {mode === "katalog" && (
        <div className="demo-sticky">
          <div>
            <b>{count} item · {money(total)}</b>
            <small>
              {count === 0
                ? "Ketuk minuman dulu"
                : mode === "kasir" && !method
                  ? "Pilih cara bayar dulu"
                  : "Siap dilanjutkan"}
            </small>
          </div>
          <button
            disabled={count === 0 || (mode === "kasir" && !method)}
            onClick={finish}
          >
            {mode === "katalog" ? "Kirim pesanan simulasi" : "Bayar simulasi"}
          </button>
        </div>
      )}
    </div>
  );
}
