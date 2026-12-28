"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  RotateCcw,
  Scan,
  PanelsTopLeft,
  CalendarDays,
  ReceiptText,
  ShoppingBag,
} from "lucide-react";
import { track } from "./tracking";
import { wa, plans, money } from "./data";

export const demoModes = [
  {
    id: "profil",
    label: "Website Profil",
    result:
      "Pelanggan lihat menu, foto, lokasi, dan jam buka, lalu chat WhatsApp Anda.",
    steps: ["Ketuk menu", "Buka foto", "Lihat lokasi"],
    src: "/demo-profil.html",
    title: "Demo website profil Kopi Sela",
  },
  {
    id: "katalog",
    label: "Katalog & Booking",
    result:
      "Pelanggan pilih menu sendiri, atur jumlah, lalu pesanan masuk dan dibayar.",
    steps: ["Scan QR meja", "Pilih menu", "Bayar simulasi"],
    src: "/demo-katalog.html",
    title: "Demo katalog produk Kopi Sela",
  },
  {
    id: "kasir",
    label: "Kasir",
    result:
      "Catat penjualan di HP atau tablet, total dan kembalian terhitung sendiri.",
    steps: ["Masuk PIN Kasir 1111", "Ketuk menu", "Bayar, lihat struk"],
    src: "/demo-kasir.html",
    title: "Demo kasir ContohPosKasir",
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

export default function DemoWidget({
  mode,
  setMode,
  full,
  setFull,
  embedded = false,
  initialSub = "katalog",
  data = plans,
}) {
  const [sub, setSub] = useState(initialSub);
  const [doneMap, setDoneMap] = useState({
    profil: [false, false, false],
    katalog: [false, false, false],
    booking: [false, false, false],
    kasir: [false, false, false],
  });
  const frame = useRef(null);

  useEffect(() => {
    function onMessage(e) {
      if (
        e.source !== frame.current?.contentWindow ||
        e.origin !== location.origin ||
        !e.data
      )
        return;
      const key =
        e.data.type === "bantusaha-demo-kasir"
          ? "kasir"
          : e.data.type === "bantusaha-demo"
            ? e.data.mode
            : null;
      if (!key || !Array.isArray(e.data.done) || e.data.done.length !== 3)
        return;
      setDoneMap((prev) =>
        prev[key] ? { ...prev, [key]: e.data.done.map(Boolean) } : prev,
      );
    }
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);

  const current = demoModes.find((m) => m.id === mode) || demoModes[2];
  const isBooking = mode === "katalog" && sub === "booking";
  const steps = isBooking ? bookingSteps : current.steps;
  const done = doneMap[isBooking ? "booking" : mode];
  const src = isBooking ? "/demo-booking.html" : current.src;
  const frameTitle = isBooking ? "Demo booking Kopi Sela" : current.title;
  const fullHref = embedded
    ? "/demo?mode=" +
      mode +
      (isBooking
        ? "&sub=booking"
        : mode === "kasir" && full
          ? "&paket=lengkap"
          : "")
    : src;

  const active = isBooking ? "booking" : mode;
  const planIndex =
    mode === "kasir" ? (full ? 3 : 2) : mode === "profil" ? 0 : 1;
  const [title, price] = data[planIndex];
  const choices = [
    ["profil", "Profil", PanelsTopLeft, "Website Profil"],
    ["katalog", "Katalog", ShoppingBag, "Katalog Produk"],
    ["booking", "Booking", CalendarDays, "Booking dan Reservasi"],
    ["kasir", "Kasir", ReceiptText, "Kasir"],
  ];
  function select(id) {
    if (active === id) return;
    setSub(id === "booking" ? "booking" : "katalog");
    setMode(id === "booking" ? "katalog" : id);
    setDoneMap((prev) => ({ ...prev, [id]: [false, false, false] }));
    track("Demo", id);
  }
  function reset() {
    setDoneMap((prev) => ({ ...prev, [active]: [false, false, false] }));
    frame.current?.contentWindow?.postMessage(
      mode === "kasir"
        ? { type: "bantusaha-demo-kasir-reset" }
        : { type: "bantusaha-demo-reset", mode: active },
      location.origin,
    );
  }
  return (
    <div className="studioDemo">
      <div className="demo-picker" role="group" aria-label="Pilih demo">
        {choices.map(([id, label, Icon, accessible]) => (
          <button
            key={id}
            aria-label={accessible}
            aria-pressed={active === id}
            onClick={() => select(id)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <div className="demo-panel">
        <div className="demo-head">
          <details>
            <summary>Panduan · {done.filter(Boolean).length}/3</summary>
            <Checklist steps={steps} done={done} />
          </details>
          <button
            className="demo-reset"
            onClick={reset}
            aria-label="Ulangi demo"
          >
            <RotateCcw />
          </button>
          <a
            href={fullHref}
            className="expandDemo"
            {...(embedded ? {} : { target: "_blank", rel: "noreferrer" })}
          >
            <Scan />
            Layar penuh
          </a>
        </div>
        <iframe
          key={src}
          ref={frame}
          className="demo-kasir-frame"
          src={src}
          title={frameTitle}
        />
      </div>
      <div className="demoOfferV2">
        <div className="demoPrice" aria-live="polite">
          <span>{title}</span>
          <strong>{money(price)}</strong>
        </div>
        {mode === "kasir" && (
          <div className="tier-row">
            {["Profesional", "Lengkap"].map((label, n) => (
              <button
                key={label}
                className={full === !!n ? "active" : ""}
                aria-pressed={full === !!n}
                onClick={() => setFull(!!n)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <p>
          {mode === "kasir" && full
            ? "Paket Lengkap menambahkan layar dapur dan dukungan dua cabang pada kasir yang dicontohkan."
            : isBooking
              ? "Coba pilih jadwal dan lihat konfirmasi reservasi simulasi."
              : current.result}
        </p>
        {done.every(Boolean) && (
          <strong role="status">
            Ketiga langkah selesai. Mau lihat versi untuk usaha Anda?
          </strong>
        )}
        <a
          className="btn"
          onClick={() => track("Contact")}
          href={wa(
            "saya sudah coba demo " +
              (isBooking ? "Booking" : current.label) +
              " dan mau minta contoh gratis paket " +
              title +
              " BantuUsaha (" +
              money(price) +
              ").",
          )}
        >
          Minta contoh gratis <ArrowRight />
        </a>
        <p className="demo-note-small">
          Ini hanya demo. Website dan sistem aslinya dibuat khusus untuk usaha
          Anda setelah order.
        </p>
      </div>
    </div>
  );
}
