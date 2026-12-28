import { useState } from "react";
import { Smartphone, Monitor, RotateCcw } from "lucide-react";
import { money } from "./data";
const base = [
    "Latte",
    "Es Latte",
    "Cappuccino",
    "Americano",
    "Kopi dingin",
    "Moka",
  ],
  rates = [32000, 34000, 32000, 28000, 26000, 38000];
const steps = [
  [
    "Buka bagian Menu.",
    "Coba galeri foto minuman.",
    "Lihat lokasi dan jam buka di Kontak.",
  ],
  [
    "Cari menu, lalu pilih minuman.",
    "Atur jumlah dan coba kirim pesanan simulasi.",
    "Pilih jadwal dan coba reservasi.",
  ],
  [
    "Tambahkan minuman ke kasir.",
    "Coba diskon dan pilih metode pembayaran.",
    "Selesaikan transaksi, lalu buka laporan atau lihat layar dapur di versi Lengkap.",
  ],
];
function Photo({ i }) {
  return (
    <div
      role="img"
      aria-label={base[i]}
      className="thumb"
      style={{
        backgroundPosition:
          [38.5, 52.1, 65.6][i % 3] + "% " + (i < 3 ? 49.9 : 76.1) + "%",
      }}
    />
  );
}
export default function Demo({ name, mode, full, setFull }) {
  const [custom, U] = useState(""),
    [customPrice, V] = useState(""),
    [extra, Z] = useState([]);
  const drinks = [...base, ...extra.map((x) => x.name)],
    prices = [...rates, ...extra.map((x) => x.price)];
  const [wide, W] = useState(false),
    [tip, T] = useState(3),
    [tab, B] = useState(0),
    [q, Q] = useState(""),
    [filter, F] = useState(""),
    [cart, C] = useState({}),
    [off, O] = useState(false),
    [sales, S] = useState([]),
    [message, M] = useState(""),
    [method, A] = useState("Tunai"),
    [cash, H] = useState(""),
    [branch, J] = useState(1),
    [note, N] = useState(""),
    [date, D] = useState("");
  const items = Object.keys(cart).filter((i) => cart[i] > 0),
    sum = items.reduce((s, i) => s + prices[i] * cart[i], 0) * (off ? 0.9 : 1),
    count = items.reduce((s, i) => s + cart[i], 0);
  const hist = sales.filter((x) => x.branch === branch),
    stock = 5000 - hist.reduce((s, x) => s + x.count * 18, 0);
  const matches = (d, i) =>
    d.toLowerCase().includes(q.toLowerCase().trim()) &&
    (!filter || filter === ([1, 4].includes(i) ? "Dingin" : "Panas"));
  function add(i, n) {
    C({ ...cart, [i]: (cart[i] || 0) + n });
    M("");
  }
  function pay() {
    const receipt =
      name +
      " · Simulasi #" +
      (sales.length + 1) +
      "\n" +
      items.map((i) => cart[i] + " × " + drinks[i]).join("\n") +
      "\n" +
      (off ? "Diskon 10% · " : "") +
      money(sum) +
      " · " +
      (mode === 1 ? "Menunggu konfirmasi" : method) +
      (note ? "\n" + note : "") +
      (mode === 2 && method === "Tunai"
        ? "\nKembali " + money((+cash || sum) - sum)
        : "");
    S([...sales, { receipt, sum, count, branch }]);
    C({});
    M(receipt);
    N("");
    H("");
    O(false);
  }
  const current = steps[mode];
  return (
    <>
      <div className="row demoTools">
        <button className={wide ? "outline" : ""} onClick={() => W(false)}>
          <Smartphone />
          HP
        </button>
        <button className={wide ? "" : "outline"} onClick={() => W(true)}>
          <Monitor />
          Desktop
        </button>
        <button
          className="outline"
          onClick={() => {
            T(3);
            B(0);
            Q("");
            F("");
            C({});
            O(false);
            S([]);
            M("");
            H("");
            N("");
            D("");
            J(1);
            A("Tunai");
            setFull(false);
            Z([]);
            U("");
            V("");
          }}
        >
          <RotateCcw />
          Reset
        </button>
        <button
          className="plain"
          aria-expanded={tip < 3}
          onClick={() => T(tip < 3 ? 3 : 0)}
        >
          Panduan
        </button>
      </div>
      {tip < 3 && (
        <div className="note">
          {tip + 1}/3 · {current[tip]}
          <div className="row">
            <button onClick={() => T(tip + 1)}>
              {tip === 2 ? "Selesai" : "Lanjut"}
            </button>
            <button className="plain" onClick={() => T(3)}>
              Lewati
            </button>
          </div>
        </div>
      )}
      {wide && <p>Geser mendatar di area demo jika layar sempit.</p>}
      <div className="stage">
        <div className={"sim " + (wide ? "wide" : "")}>
          {mode === 0 ? (
            <>
              <div className="poster">
                <small>Jakarta · Kafe fiktif</small>
                <h3>{name}</h3>
                <p>Untuk jeda di tengah kota.</p>
              </div>
              <div className="row">
                {["Menu", "Galeri", "Kontak"].map((t, i) => (
                  <button
                    key={t}
                    className={tab === i ? "" : "outline"}
                    onClick={() => B(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === 0 ? (
                drinks.map((t, i) => (
                  <div className="menuItem" key={t}>
                    <Photo i={i} />
                    <strong>{t}</strong>
                    <span>{money(prices[i])}</span>
                  </div>
                ))
              ) : tab === 1 ? (
                <div className="tiles">
                  {drinks.map((t, i) => (
                    <Photo key={i} i={i} />
                  ))}
                </div>
              ) : (
                <p>
                  Jl. Contoh 12, Jakarta (fiktif). Buka setiap hari pukul 08.00
                  sampai 20.00. Makan di tempat dan bawa pulang.
                </p>
              )}
            </>
          ) : (
            <>
              <h3>
                {name} / {mode === 1 ? "Pesan online" : "Kasir"}
              </h3>
              {mode === 2 && (
                <div className="row">
                  {["Profesional", "Lengkap"].map((s, i) => (
                    <button
                      key={i}
                      className={full === !!i ? "" : "outline"}
                      onClick={() => {
                        setFull(!!i);
                        J(1);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                  {full && (
                    <select
                      aria-label="Cabang"
                      value={branch}
                      onChange={(e) => J(+e.target.value)}
                    >
                      <option value="1">Cabang 1</option>
                      <option value="2">Cabang 2</option>
                    </select>
                  )}
                </div>
              )}
              <div className="work">
                <div className="stack">
                  <input
                    aria-label="Cari minuman"
                    type="search"
                    placeholder="Cari minuman"
                    value={q}
                    onChange={(e) => Q(e.target.value)}
                  />
                  <select
                    aria-label="Jenis"
                    value={filter}
                    onChange={(e) => F(e.target.value)}
                  >
                    <option value="">Semua minuman</option>
                    <option>Panas</option>
                    <option>Dingin</option>
                  </select>
                  {mode === 2 && (
                    <details>
                      <summary>Tambah produk</summary>
                      <form
                        className="stack"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!custom.trim()) return;
                          Z([...extra, { name: custom, price: +customPrice }]);
                          U("");
                          V("");
                          F("");
                          Q("");
                        }}
                      >
                        <input
                          required
                          placeholder="Nama minuman"
                          maxLength={22}
                          value={custom}
                          onChange={(e) => U(e.target.value)}
                        />
                        <input
                          type="number"
                          min="1"
                          max="1000000"
                          required
                          placeholder="Harga"
                          value={customPrice}
                          onChange={(e) => V(e.target.value)}
                        />
                        <button>Tambah ke menu</button>
                      </form>
                    </details>
                  )}
                  <div className="tiles">
                    {drinks.map(
                      (d, i) =>
                        matches(d, i) && (
                          <button key={i} onClick={() => add(i, 1)}>
                            <Photo i={i % 6} />
                            {d}
                            <span>
                              {cart[i] ? cart[i] + " × " : "+ "}
                              {money(prices[i])}
                            </span>
                          </button>
                        ),
                    )}
                  </div>
                  {!drinks.some(matches) && (
                    <div role="status">
                      Minuman belum ditemukan.
                      <button
                        className="plain"
                        onClick={() => {
                          Q("");
                          F("");
                        }}
                      >
                        Tampilkan semua
                      </button>
                    </div>
                  )}
                  {count > 0 && (
                    <a className="btn cartLink" href="#pesananDemo">
                      {count} minuman · {money(sum)} <span>Lihat pesanan</span>
                    </a>
                  )}
                </div>
                <div className="stack" id="pesananDemo">
                  <h3>Pesanan</h3>
                  {items.map((i) => (
                    <div key={i}>
                      {drinks[i]}
                      <div className="row">
                        <button
                          aria-label={"Kurangi " + drinks[i]}
                          onClick={() => add(i, -1)}
                        >
                          −
                        </button>
                        {cart[i]}
                        <button
                          aria-label={"Tambah " + drinks[i]}
                          onClick={() => add(i, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                  <input
                    aria-label="Catatan pesanan"
                    placeholder="Catatan pesanan"
                    value={note}
                    onChange={(e) => N(e.target.value)}
                  />
                  {mode === 2 && (
                    <>
                      <label>
                        <input
                          type="checkbox"
                          checked={off}
                          onChange={() => O(!off)}
                        />
                        Diskon 10%
                      </label>
                      <select
                        aria-label="Pembayaran"
                        value={method}
                        onChange={(e) => A(e.target.value)}
                      >
                        <option>Tunai</option>
                        <option>QRIS manual</option>
                      </select>
                      {method === "Tunai" && (
                        <input
                          aria-label="Uang diterima"
                          placeholder="Tunai, kosong jika pas"
                          type="number"
                          value={cash}
                          onChange={(e) => H(e.target.value)}
                        />
                      )}
                    </>
                  )}
                  <strong>Total {money(sum)}</strong>
                  <button
                    disabled={
                      !count ||
                      (method === "Tunai" && cash !== "" && +cash < sum) ||
                      (mode === 2 && full && stock < count * 18)
                    }
                    onClick={pay}
                  >
                    {mode === 1 ? "Kirim pesanan simulasi" : "Bayar simulasi"}
                  </button>
                  {message && (
                    <div aria-live="polite">
                      <div className="receipt note">{message}</div>
                      {mode === 2 && (
                        <button onClick={() => window.print()}>
                          Cetak struk
                        </button>
                      )}
                    </div>
                  )}
                  {mode === 1 ? (
                    <>
                      <h3>Reservasi meja</h3>
                      <input
                        type="datetime-local"
                        aria-label="Tanggal dan jam"
                        value={date}
                        onChange={(e) => D(e.target.value)}
                      />
                      <button
                        disabled={!date}
                        onClick={() =>
                          M(
                            "Simulasi reservasi " +
                              date.replace("T", " ") +
                              ". Menunggu konfirmasi pemilik.",
                          )
                        }
                      >
                        Coba reservasi
                      </button>
                    </>
                  ) : (
                    <>
                      <details>
                        <summary>Laporan penjualan</summary>
                        {hist.length} transaksi ·{" "}
                        {money(hist.reduce((s, x) => s + x.sum, 0))}
                        {hist.map((x, i) => (
                          <p key={i} className="note">
                            {x.receipt}
                          </p>
                        ))}
                      </details>
                      {full && (
                        <>
                          <strong>Stok biji kopi {stock} g</strong>Resep
                          simulasi 18 g per gelas<h3>Layar dapur</h3>
                          {hist.map((x, i) => (
                            <div key={i} className="note">
                              {x.receipt}
                              <button
                                disabled={x.done}
                                onClick={() =>
                                  S(
                                    sales.map((s) =>
                                      s === x ? { ...s, done: true } : s,
                                    ),
                                  )
                                }
                              >
                                {x.done ? "Siap" : "Tandai siap"}
                              </button>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
