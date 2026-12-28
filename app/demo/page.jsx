"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { wa, plans } from "../data";
import DemoWidget, { demoModes } from "../demo-widget";

export default function DemoPage() {
  const [data, setData] = useState(plans);
  const [mode, setMode] = useState("kasir");
  const [initialSub, setInitialSub] = useState("katalog");
  const [full, setFull] = useState(false);

  useEffect(() => {
    fetch("/api?public=1")
      .then((r) => r.json())
      .then((d) => {
        if (d.plans) setData(d.plans);
      })
      .catch(() => {});
    const q = new URLSearchParams(location.search);
    const m = q.get("mode");
    if (demoModes.some((x) => x.id === m)) setMode(m);
    if (m === "katalog" && q.get("sub") === "booking") setInitialSub("booking");
    if (q.get("paket") === "lengkap") setFull(true);
  }, []);

  return (
    <div className="demo-page">
      <header className="demo-top">
        <a href="/" className="demo-back" aria-label="Kembali ke BantuUsaha">
          <ArrowLeft />{" "}
          <img
            className="demo-logo"
            src="/img/logo-bantusaha"
            alt="BantuUsaha, Web and Mobile App Development"
          />
        </a>
        <strong>Demo</strong>
        <a className="demo-wa" href={wa("saya mau tanya demo BantuUsaha.")}>
          <MessageCircle /> WhatsApp
        </a>
      </header>

      <main className="demo-wrap">
        <h1>Coba dulu, baru putuskan.</h1>
        <p className="demo-lead">
          Empat demo interaktif. Semua transaksi hanya simulasi.
        </p>

        <DemoWidget
          data={data}
          key={initialSub}
          initialSub={initialSub}
          mode={mode}
          setMode={setMode}
          full={full}
          setFull={setFull}
        />

        <section className="demo-cta">
          <h2>Mau dibuatkan untuk usaha Anda?</h2>
          <p>
            Minta contoh gratis dulu dengan nama usaha Anda. Tanpa kewajiban
            pesan.
          </p>
          <div className="chip-row">
            <a
              className="demo-primary"
              href={wa(
                "saya mau minta contoh gratis BantuUsaha untuk usaha saya.",
              )}
            >
              Minta contoh gratis <ArrowRight />
            </a>
            <a className="demo-secondary" href="/#Harga">
              Lihat harga paket
            </a>
          </div>
          <p className="demo-hint">WhatsApp 0882-1074-1644</p>
        </section>
      </main>
    </div>
  );
}
