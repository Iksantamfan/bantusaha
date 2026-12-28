"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle, RotateCcw } from "lucide-react";
import { wa } from "../data";

const modes = [
  {
    id: "profil",
    label: "Website Profil",
    price: "Rp500.000",
    result: "Pelanggan lihat menu, foto, lokasi, dan jam buka, lalu chat WhatsApp Anda.",
    head: "Contoh website usaha Anda, semua tinggal ketuk.",
    steps: ["Ketuk menu", "Buka foto", "Lihat lokasi"],
    src: "/demo-profil.html",
    title: "Demo website profil Kopi Sela",
    hint: "Website profil lengkap seperti website usaha beneran. Semua menu, foto, dan tombolnya bisa diketuk.",
  },
  {
    id: "katalog",
    label: "Katalog & Booking",
    price: "Rp1.000.000",
    result: "Pelanggan pilih menu sendiri, atur jumlah, lalu pesanan masuk dan dibayar.",
    head: "Pelanggan pesan sendiri, pesanan masuk ke dapur dan kasir.",
    steps: ["Scan QR meja", "Pilih menu", "Bayar simulasi"],
    src: "/demo-katalog.html",
    title: "Demo katalog produk Kopi Sela",
    hint: "Pilih nomor meja, ketuk Scan QR & Buka Menu, lalu pesan seperti pelanggan Anda.",
  },
  {
    id: "kasir",
    label: "Kasir",
    price: "Rp1.750.000",
    result: "Catat penjualan di HP atau tablet, total dan kembalian terhitung sendiri.",
    head: "ContohPosKasir di HP atau tablet Anda. PIN Kasir 1111.",
    steps: ["Masuk PIN Kasir 1111", "Ketuk menu", "Bayar, lihat struk"],
    src: "/demo-kasir.html",
    title: "Demo kasir ContohPosKasir",
    hint: "Demo kasir ContohPosKasir. PIN Kasir 1111, PIN Admin 1234 untuk lihat laporan dan kelola menu.",
  },
];

const bookingSteps = ["Pilih slot", "Isi nama", "Kirim booking"];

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
  const [sub, setSub] = useState("katalog");
  const [doneMap, setDoneMap] = useState({
    profil: [false, false, false],
    katalog: [false, false, false],
    booking: [false, false, false],
    kasir: [false, false, false],
  });
  const frame = useRef(null);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const m = q.get("mode");
    if (modes.some((x) => x.id === m)) setMode(m);
    if (q.get("paket") === "lengkap") setFull(true);
  }, []);

  useEffect(() => {
    function onMessage(e) {
      if (e.origin !== location.origin || !e.data) return;
      const key =
        e.data.type === "bantusaha-demo-kasir"
          ? "kasir"
          : e.data.type === "bantusaha-demo"
            ? e.data.mode
            : null;
      if (!key || !Array.isArray(e.data.done) || e.data.done.length !== 3) return;
      setDoneMap((prev) =>
        prev[key] ? { ...prev, [key]: e.data.done.map(Boolean) } : prev,
      );
    }
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);

  const current = modes.find((m) => m.id === mode);
  const isBooking = mode === "katalog" && sub === "booking";
  const steps = isBooking ? bookingSteps : current.steps;
  const done = doneMap[isBooking ? "booking" : mode];
  const src = isBooking ? "/demo-booking.html" : current.src;
  const frameTitle = isBooking ? "Demo booking Kopi Sela" : current.title;

  function reset(nextMode) {
    const target = nextMode || mode;
    const key = target === "katalog" && sub === "booking" && !nextMode ? "booking" : target;
    setDoneMap((prev) => ({ ...prev, [key]: [false, false, false] }));
    if (nextMode) {
      setMode(nextMode);
    } else {
      frame.current?.contentWindow?.postMessage(
        target === "kasir"
          ? { type: "bantusaha-demo-kasir-reset" }
          : { type: "bantusaha-demo-reset", mode: key },
        location.origin,
      );
    }
  }

  return (
    <div className="demo-page">
      <header className="demo-top">
        <a href="/" className="demo-back"><ArrowLeft /> BantuUsaha</a>
        <strong>Demo</strong>
        <a className="demo-wa" href={wa("saya mau tanya demo BantuUsaha.")}><MessageCircle /> WhatsApp</a>
      </header>

      <main className="demo-wrap">
        <h1>Coba dulu, baru putuskan.</h1>
        <p className="demo-lead">
          Tiga contoh yang bisa dicoba sekarang. Semua hanya simulasi.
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
              <h2>{current.head}</h2>
            </div>
            <button className="demo-reset" onClick={() => reset()}><RotateCcw /> Ulangi</button>
          </div>
          <Checklist steps={steps} done={done} />

          {mode === "kasir" && (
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
          )}

          {mode === "katalog" && (
            <div className="tier-row">
              <button className={sub === "katalog" ? "active" : ""} onClick={() => setSub("katalog")}>
                <b>Katalog Produk</b>
                <small>Pelanggan pesan sendiri dari QR meja</small>
              </button>
              <button className={sub === "booking" ? "active" : ""} onClick={() => setSub("booking")}>
                <b>Booking dan Reservasi</b>
                <small>Reservasi jadwal terkunci uang muka</small>
              </button>
            </div>
          )}

          <iframe
            key={src}
            ref={frame}
            className="demo-kasir-frame"
            src={src}
            title={frameTitle}
          />
          <p className="demo-hint">
            Sempit di layar Anda?{" "}
            <a href={src} target="_blank" rel="noreferrer">
              Buka demo ini full layar
            </a>
            .
          </p>
          {done.every(Boolean) && (
            <div className="demo-done" role="status">
              <div>
                <b>Demo selesai. Kebayang kalau ini usaha Anda?</b>
                <p>Nama, menu, foto, dan harga diganti punya Anda. Minta contoh gratisnya dulu.</p>
              </div>
              <a className="demo-primary" href={wa("saya sudah coba demo " + current.label + " BantuUsaha, mau minta contoh gratis untuk usaha saya.")}>
                Minta contoh gratis <ArrowRight />
              </a>
            </div>
          )}
          {mode === "kasir" && full && (
            <p className="demo-note">
              Versi Lengkap Rp2.500.000: semua fitur demo ini, ditambah layar dapur dan 2 cabang.
            </p>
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
    </div>
  );
}
