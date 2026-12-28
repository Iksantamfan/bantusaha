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
  PanelsTopLeft,
  CalendarDays,
  ReceiptText,
  Store,
  FileCheck2,
  ShieldCheck,
  CircleDollarSign,
  ArrowDown,
  ArrowUp,
  MapPin,
  Plus,
  Minus,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { wa, money, catalog, plans } from "./data";
import Demo from "./demo";
import Order from "./order";
import Info from "./info";
import { track, Consent } from "./tracking";

const links = ["Demo", "Harga", "Layanan", "Proses", "FAQ"];
const icons = [PanelsTopLeft, CalendarDays, ReceiptText, Store];
const benefits = [
  [FileCheck2, "Contoh gratis", "Tanpa kewajiban memesan"],
  [CircleDollarSign, "DP 50%", "Setelah fitur dan harga disepakati"],
  [ShieldCheck, "Garansi 30 hari", "Untuk perbaikan bug setelah serah terima"],
];

function renderIcon(n) {
  const Icon = icons[n];
  return <Icon />;
}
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
    [shop, setShop] = useState(""),
    [showAll, setShowAll] = useState(false),
    [cat, C] = useState(""),
    [orderKey, resetOrder] = useState(0),
    [demo, D] = useState(0),
    [pos, F] = useState(false),
    [data, R] = useState(plans),
    [plan, setPlan] = useState(-1);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.fromTo(
        ".workbench .sim",
        { opacity: 0.7, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
      );
    });
    return () => media.revert();
  }, [demo]);
  const results = catalog.filter(
    ([k, s]) =>
      (!cat || cat === k) &&
      (k + " " + s).toLowerCase().includes(q.toLowerCase().trim()),
  );
  const demoPlan = demo === 2 && pos ? 3 : demo;
  const selected = data[plan];
  const inquiry = selected
    ? "saya mau tanya paket " +
      selected[0] +
      " BantuUsaha (" +
      money(selected[1]) +
      ")."
    : "saya mau konsultasi dengan BantuUsaha.";
  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest("header"))
      )
        M(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [menu]);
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
        gsap.from(".playDemo", {
          y: 12,
          opacity: 0.5,
          delay: 0.3,
          duration: 0.8,
        });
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
        yPercent: 5,
        scale: 1.05,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.utils
        .toArray("section h2, #Proses .step, .benefits > div")
        .forEach((el) =>
          gsap.from(el, {
            y: 28,
            opacity: 0.65,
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
    requestAnimationFrame(() => {
      document
        .querySelector("#atur [role=group]")
        ?.focus({ preventScroll: true });
      document.querySelector("#atur .cols")?.scrollIntoView();
    });
  }
  function test(n) {
    D(Math.min(n, 2));
    F(n === 3);
    track("Demo", data[n][0]);
    requestAnimationFrame(() =>
      document.getElementById("Demo").scrollIntoView(),
    );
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
        <nav
          aria-label="Navigasi utama"
          id="navigation"
          className={menu ? "open" : ""}
        >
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
          aria-controls="navigation"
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
                <MapPin /> Jakarta, Indonesia
              </div>
              <h1>
                Website &amp;
                <br />
                kasir untuk
                <br />
                <em>usaha Anda.</em>
              </h1>
              <p className="lead">
                Website mulai{" "}
                <strong>{money(Math.min(...data.map((p) => p[1])))}</strong>.
                Lihat dulu contoh untuk usaha Anda, gratis dan tanpa kewajiban
                pesan.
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
              <a className="priceJump" href="#Harga">
                Lihat semua harga <ArrowDown />
              </a>
            </div>
            <figure>
              <img
                className="machine"
                fetchPriority="high"
                src="/kedai.webp"
                alt="Ilustrasi kasir Kopi Sela di meja kafe"
              />
              <button className="playDemo" onClick={() => test(2)}>
                <span>
                  <Play fill="currentColor" />
                </span>
                <span>
                  <strong>Coba kasir</strong>
                  <small>Kopi Sela · Simulasi</small>
                </span>
                <ArrowUpRight />
              </button>
            </figure>
          </div>
        </div>
        <div className="wrap benefits">
          {benefits.map(([Icon, title, detail]) => (
            <div key={title}>
              <Icon />
              <div>
                <strong>{title}</strong>
                <span>{detail}</span>
              </div>
            </div>
          ))}
        </div>
        <section id="Demo" className="grey">
          <div className="wrap showcase">
            <div className="intro">
              <label>01 / Demo interaktif</label>
              <h2>Coba langsung.</h2>
              <p>
                Kopi Sela adalah kafe fiktif. Semua pesanan dan pembayaran di
                sini hanya simulasi.
              </p>
              <div className="row modes">
                {["Profil", "Katalog & Booking", "Kasir"].map((t, n) => (
                  <button
                    key={t}
                    className={demo === n ? "" : "outline"}
                    aria-pressed={demo === n}
                    onClick={() => test(n)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <details className="personalize">
                <summary>Coba pakai nama usaha Anda</summary>
                <input
                  type="text"
                  maxLength={36}
                  autoComplete="off"
                  aria-label="Nama usaha untuk demo"
                  placeholder="Misalnya, Kedai Senja"
                  value={shop}
                  onChange={(e) => setShop(e.target.value)}
                />
                <p>Nama ini hanya tampil di demo pada perangkat Anda.</p>
                {shop && (
                  <button className="outline" onClick={() => setShop("")}>
                    Kembalikan nama
                  </button>
                )}
              </details>
            </div>
            <div className="workbench">
              <Demo
                key={demo}
                name={shop.trim() || "Kopi Sela"}
                mode={demo}
                full={pos}
                setFull={F}
              />
            </div>
            <div className="demoOffer">
              <span>{data[demoPlan][0]}</span>
              <strong>{money(data[demoPlan][1])}</strong>
              <button onClick={() => pick(demoPlan)}>
                Sesuaikan paket ini <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="Harga">
          <div className="wrap">
            <label>02 / Paket dan harga</label>
            <h2>Harga dan isi paket.</h2>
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
                  <div className="cardTop">
                    {renderIcon(n)}
                    <small>0{n + 1}</small>
                  </div>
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
            <details className="compare">
              <summary>Bandingkan empat paket</summary>
              <div
                className="tableScroll"
                tabIndex={0}
                role="region"
                aria-label="Perbandingan paket"
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Paket</th>
                      <th scope="col">Harga</th>
                      <th scope="col">DP 50%</th>
                      <th scope="col">Hari kalender</th>
                      <th scope="col">Revisi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map(([k, v, t], n) => (
                      <tr key={k}>
                        <th scope="row">
                          <a href={"#paket-" + n}>{k}</a>
                        </th>
                        <td>{money(v)}</td>
                        <td>{money(v / 2)}</td>
                        <td>{t}</td>
                        <td>{n + 2} kali</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </section>
        <section id="Layanan">
          <div className="wrap">
            <label>03 / Layanan lain</label>
            <h2>Punya kebutuhan lain?</h2>
            <p>
              Dari sistem laundry sampai website sekolah, cari layanan yang
              sesuai dengan usaha Anda.
            </p>
            <div className="row">
              <div className="search">
                <Search />
                <input
                  aria-label="Cari layanan"
                  placeholder="Cari layanan, misalnya laundry"
                  type="search"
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
              {(showAll || q || cat ? results : results.slice(0, 4)).map(
                ([k, s]) => (
                  <details key={k}>
                    <summary>{k}</summary>
                    <p>{s}</p>
                    <Chat
                      text={"saya mau tanya layanan " + k + " di BantuUsaha."}
                    >
                      Tanya estimasi
                    </Chat>
                  </details>
                ),
              )}
            </div>
            {!results.length && (
              <p role="status">
                Layanan belum ditemukan. Coba kata lain atau{" "}
                <a
                  href={wa(
                    "saya ingin membahas kebutuhan khusus untuk usaha saya.",
                  )}
                >
                  <u>ceritakan kebutuhan Anda</u>
                </a>
                .
              </p>
            )}
            {!cat && !q && (
              <button
                className="plain more"
                aria-expanded={showAll}
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? <Minus /> : <Plus />}
                {showAll
                  ? "Tampilkan lebih sedikit"
                  : "Lihat semua layanan (" + catalog.length + ")"}
              </button>
            )}
            <p>
              Website mulai {money(Math.min(...data.map((p) => p[1])))}. Harga
              di luar empat paket disepakati setelah konsultasi.
            </p>
            <button onClick={() => pick(-1)}>
              Bantu pilih paket <ArrowRight />
            </button>
          </div>
        </section>
        <section className="dark" id="atur">
          <div className="wrap">
            <label>04 / Rancang pesanan</label>
            <h2>Rancang pesanan Anda.</h2>
            <p>
              Isi sesuai kebutuhan untuk membuat ringkasan. Anda bisa langsung
              bertanya lewat WhatsApp tanpa mengisi formulir.
            </p>
            <Order key={orderKey} plan={plan} setPlan={setPlan} data={data} />
          </div>
        </section>
        <Info />
        <Consent />
      </main>
      <footer className="dark">
        <div className="wrap">
          <h2>
            Mulai dari <em>contoh gratis.</em>
          </h2>
          <p>
            Ceritakan usaha Anda dan apa yang ingin Anda tampilkan. Anda bebas
            memutuskan setelah melihat contohnya.
          </p>
          <Chat text="saya mau minta contoh gratis BantuUsaha untuk usaha saya.">
            Minta contoh via WhatsApp
          </Chat>
          <div className="footline">
            <span>BantuUsaha · Jakarta</span>
            <a href={wa(inquiry)}>0882-1074-1644</a>
            <a href="#Beranda" aria-label="Kembali ke atas">
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
