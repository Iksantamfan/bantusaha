"use client";
import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  MessageCircle,
  Phone,
  Play,
  Check,
  Search,
  ChevronRight,
  Monitor,
  Smartphone,
  RotateCcw,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { wa, money, catalog, plans } from "./data";
import Demo from "./demo";
import Order from "./order";
import Info from "./info";
import { track, Consent } from "./tracking";

const links = ["Beranda", "Layanan", "Demo", "Harga", "Proses", "FAQ"];
function Chat({
  text = "saya ingin konsultasi tentang layanan BantuUsaha.",
  children = "WhatsApp",
  cls = "",
}) {
  return (
    <a
      className={"btn " + cls}
      href={wa(text)}
      onClick={() => track("Contact")}
    >
      {children}
      <ArrowUpRight />
    </a>
  );
}
export default function Home() {
  const [menu, M] = useState(false),
    [q, Q] = useState(""),
    [cat, C] = useState(""),
    [orderKey, resetOrder] = useState(0),
    [demo, D] = useState(0),
    [pos, F] = useState(false),
    [data, R] = useState(plans),
    [plan, setPlan] = useState(-1);
  const selected = data[plan];
  const inquiry = selected
    ? "saya mau tanya paket " +
      selected[0] +
      " BantuUsaha (" +
      money(selected[1]) +
      ")."
    : "saya mau konsultasi dengan BantuUsaha.";
  useEffect(() => {
    fetch("/api?public=1")
      .then((r) => r.json())
      .then((d) => {
        if (d.plans) R(d.plans);
      })
      .catch(() => {});
    track("PageView");
    gsap.registerPlugin(ScrollTrigger);
    const m = gsap.matchMedia();
    m.add("(hover:hover) and (prefers-reduced-motion:no-preference)", () => {
      const list = Array.from(document.querySelectorAll(".hero .btn"));
      const move = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        gsap.to(e.currentTarget, {
          x: (e.clientX - r.left - r.width / 2) * 0.08,
          y: (e.clientY - r.top - r.height / 2) * 0.16,
          duration: 0.24,
        });
      };
      const clear = (e) => gsap.to(e.currentTarget, { x: 0, y: 0 });
      list.forEach((b) => {
        b.addEventListener("pointermove", move);
        b.addEventListener("pointerleave", clear);
      });
      return () =>
        list.forEach((b) => {
          b.removeEventListener("pointermove", move);
          b.removeEventListener("pointerleave", clear);
        });
    });
    m.add("(prefers-reduced-motion:no-preference)", () => {
      if (!sessionStorage.bu) {
        gsap.from(".mark", {
          rotateY: 270,
          rotateX: 25,
          duration: 1.5,
          ease: "power3.out",
        });
        gsap.from("h1,.lead,.hero .row", {
          y: 18,
          opacity: 0.65,
          duration: 0.72,
          stagger: 0.09,
        });
        sessionStorage.bu = "1";
      }
      gsap.to(".machine", {
        yPercent: 10,
        rotate: 2,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.utils.toArray("section h2, .step").forEach((el) =>
        gsap.from(el, {
          y: 28,
          opacity: 0.3,
          duration: 0.7,
          scrollTrigger: { trigger: el, start: "top 96%" },
        }),
      );
      gsap.to(".progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { scrub: true, start: 0, end: "max" },
      });
    });
    const update = () => {
      const dark = Array.from(document.querySelectorAll(".dark")).some((e) => {
        const b = e.getBoundingClientRect();
        return b.top < 80 && b.bottom > 80;
      });
      document.body.classList.toggle("onlight", !dark);
    };
    update();
    window.addEventListener("scroll", update);
    return () => {
      m.revert();
      window.removeEventListener("scroll", update);
    };
  }, []);
  function pick(n) {
    resetOrder((key) => key + 1);
    setPlan(n);
    track("Configure", data[n]?.[0]);
    setTimeout(() => document.getElementById("atur").scrollIntoView(), 25);
  }
  function test(n) {
    D(Math.min(n, 2));
    F(n === 3);
    track("Demo", data[n][0]);
    document.getElementById("Demo").scrollIntoView();
  }
  return (
    <>
      <header>
        <a className="brand" href="#Beranda" onClick={() => M(false)}>
          <span className="mark" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <img
                key={i}
                src="/bu.svg"
                alt=""
                style={{ transform: "translateZ(" + i * 0.55 + "px)" }}
              />
            ))}
          </span>
          BantuUsaha
        </a>
        <nav className={menu ? "open" : ""}>
          {links.map((t) => (
            <a key={t} href={"#" + t} onClick={() => M(false)}>
              {t}
            </a>
          ))}
        </nav>
        <a className="btn small" href="#Harga" onClick={() => M(false)}>
          <span>Pilih paket</span>
          <span className="shortPrice">Harga</span> <ArrowUpRight />
        </a>
        <a
          className="float"
          aria-label={
            selected ? "WhatsApp untuk " + selected[0] : "Konsultasi WhatsApp"
          }
          href={wa(inquiry)}
          onClick={() => track("Contact")}
        >
          <span className="chatIcon">
            <MessageCircle />
            <Phone />
          </span>
          <span>WhatsApp</span>
        </a>
        <button
          aria-label="Menu"
          aria-expanded={menu}
          className="toggle"
          onClick={() => M(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <div className="progress" />
      <main>
        <div className="dark hero" id="Beranda">
          <div className="wrap split">
            <div>
              <div className="eyebrow">
                <span />
                Studio digital di Jakarta
              </div>
              <h1>
                Website dan
                <br />
                kasir untuk
                <br />
                <em>usaha Anda.</em>
              </h1>
              <p className="lead">
                Mulai{" "}
                <strong>{money(Math.min(...data.map((p) => p[1])))}</strong>.
                Lihat contoh sesuai usaha Anda sebelum memutuskan. Gratis, tanpa
                kewajiban pesan.
              </p>
              <div className="row">
                <Chat text="saya mau minta contoh gratis BantuUsaha untuk usaha saya.">
                  Minta contoh gratis
                </Chat>
                <a className="btn outline" href="#Demo">
                  <Play />
                  Coba demo
                </a>
              </div>
            </div>
            <figure>
              <img
                className="machine"
                src="/sela.webp"
                alt="Contoh website dan kasir kafe fiktif Kopi Sela"
              />
              <figcaption>Kopi Sela · Simulasi kasir</figcaption>
            </figure>
          </div>
        </div>
        <section id="Layanan">
          <div className="wrap">
            <label>01 / Layanan</label>
            <h2>Apa yang Anda butuhkan?</h2>
            <p>
              Ingin menampilkan menu, menerima reservasi, atau mencatat
              penjualan? Pilih sesuai kegiatan usaha Anda.
            </p>
            <div className="row">
              <div className="search">
                <Search />
                <input
                  aria-label="Cari layanan"
                  placeholder="Cari layanan, misalnya laundry"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
              </div>
              <select
                aria-label="Kategori"
                value={cat}
                onChange={(e) => C(e.target.value)}
              >
                <option value="">Semua kategori</option>
                {catalog.map(([k]) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </div>
            <div className="catalog">
              {catalog
                .filter(
                  ([k, s]) =>
                    (!cat || cat === k) &&
                    (k + s).toLowerCase().includes(q.toLowerCase()),
                )
                .map(([k, s]) => (
                  <details key={k}>
                    <summary>{k}</summary>
                    <p>{s}</p>
                    <Chat
                      text={"saya mau tanya layanan " + k + " di BantuUsaha."}
                    >
                      Tanya estimasi
                    </Chat>
                  </details>
                ))}
            </div>
            <p>
              Website mulai {money(Math.min(...data.map((p) => p[1])))}. Harga
              di luar empat paket disepakati setelah konsultasi.
            </p>
            <button onClick={() => pick(-1)}>
              Bantu pilih paket <ArrowRight />
            </button>
          </div>
        </section>
        <section id="Demo" className="grey">
          <div className="wrap">
            <label>02 / Demo interaktif</label>
            <h2>Coba sendiri.</h2>
            <p>
              Kopi Sela adalah kafe fiktif. Pesanan dan pembayaran hanya
              simulasi.
            </p>
            <div className="row">
              {["Profil", "Katalog & Booking", "Kasir"].map((t, n) => (
                <button
                  className={demo === n ? "" : "outline"}
                  key={n}
                  aria-pressed={demo === n}
                  onClick={() => test(n)}
                >
                  {t}
                </button>
              ))}
            </div>
            <Demo key={demo} mode={demo} full={pos} setFull={F} />
            <button onClick={() => pick(demo === 2 && pos ? 3 : demo)}>
              Sesuaikan paket ini <ArrowRight />
            </button>
          </div>
        </section>
        <section id="Harga">
          <div className="wrap">
            <label>03 / Paket dan harga</label>
            <h2>Pilih paket Anda.</h2>
            <p>
              Harga tetap untuk fitur yang tercantum. Domain, hosting, kode
              sumber, dan tambahan fitur dibahas terpisah.
            </p>
            <div className="priceIndex">
              {data.map(([name, price], n) => (
                <a href={"#paket-" + n} key={n}>
                  <span>{name}</span>
                  <b>{money(price)}</b>
                  <ChevronRight />
                </a>
              ))}
            </div>
            <div className="cards">
              {data.map(([k, v, time, s, list], n) => (
                <article key={n} id={"paket-" + n}>
                  <small>0{n + 1}</small>
                  <h3>{k}</h3>
                  <p>{s}</p>
                  <b className="price">{money(v)}</b>DP 50% · {money(v / 2)}
                  <hr />
                  {time} hari kalender · {n + 2} revisi
                  <details
                    onToggle={(e) => e.target.open && track("ViewContent", k)}
                  >
                    <summary>Rincian fitur</summary>
                    {list.split("|").map((t) => (
                      <p key={t}>
                        <Check />
                        {t}
                      </p>
                    ))}
                  </details>
                  <Chat
                    text={
                      "saya mau tanya paket " +
                      k +
                      " BantuUsaha (" +
                      money(v) +
                      ")."
                    }
                  >
                    Tanya via WhatsApp
                  </Chat>
                  <button className="outline" onClick={() => test(n)}>
                    Coba demo
                  </button>
                  <button className="plain" onClick={() => pick(n)}>
                    Sesuaikan paket
                  </button>
                </article>
              ))}
            </div>
            <details>
              <summary>Bandingkan empat paket</summary>
              {data.map(([k, v, t, s, l], n) => (
                <div className="step" key={k}>
                  <strong>
                    {k} · {money(v)}
                  </strong>
                  <p>
                    {s}. {t} hari, {2 + n} revisi. {l.split("|").join(". ")}.
                  </p>
                </div>
              ))}
            </details>
          </div>
        </section>
        <section className="dark" id="atur">
          <div className="wrap">
            <label>04 / Rancang pesanan</label>
            <h2>Pilih sesuai kebutuhan.</h2>
            <Order key={orderKey} plan={plan} setPlan={setPlan} data={data} />
          </div>
        </section>
        <Info />
        <Consent />
      </main>
      <footer className="dark">
        <div className="wrap">
          <h2>Mulai dari contoh gratis.</h2>
          <Chat text={inquiry}>Hubungi lewat WhatsApp</Chat>
          <p>BantuUsaha · Jakarta · 0882-1074-1644</p>
        </div>
      </footer>
    </>
  );
}
