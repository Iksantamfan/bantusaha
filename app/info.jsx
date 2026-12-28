import { Annual } from "./order";
const steps = [
  [
    "Ceritakan usaha Anda",
    "Konsultasi lewat WhatsApp. Kami sesuaikan contoh demo dengan nama, logo, warna dan materi usaha Anda. Gratis dan tanpa kewajiban memesan.",
  ],
  [
    "Sepakati pekerjaan dan DP",
    "Periksa fitur, harga dan jadwal tertulis. Bayar DP 50% setelah setuju. Waktu pengerjaan dihitung dalam hari kalender sejak DP dan materi lengkap diterima.",
  ],
  [
    "Periksa hasil dan ajukan revisi",
    "Buka tautan pratinjau dan kumpulkan perubahan dalam setiap putaran. Website Profil mendapat 2 putaran, Katalog 3, POS Profesional 4 dan POS Lengkap 5.",
  ],
  [
    "Setujui hasil dan lunasi",
    "Setelah hasil disetujui, lunasi sisa 50%. Kami publikasikan website dan serahkan akses pengelolaan. Garansi perbaikan bug berlaku 30 hari sejak serah terima.",
  ],
];
const faq = [
  [
    "Apa yang terjadi jika proyek dibatalkan?",
    "DP kembali penuh sebelum pengerjaan dimulai. Setelah pengerjaan dimulai, pengembalian disesuaikan dengan pekerjaan yang sudah dilakukan. Jika BantuUsaha gagal menyelesaikan proyek karena kesalahan kami, DP kembali penuh.",
  ],
  [
    "Apa saja biaya di luar paket?",
    "Domain dan hosting dibayar terpisah. Anda bisa membeli sendiri dengan bantuan konfigurasi gratis atau dibantu sesuai tagihan penyedia. Kode sumber dijual terpisah sesuai kompleksitas. Biaya layanan pihak ketiga dan fitur baru disepakati sebelum pengerjaan.",
  ],
  [
    "Apakah saya perlu menyiapkan tulisan dan foto?",
    "Kami bantu menyusun tulisan tanpa biaya. Desain logo, pengolahan foto dan visual tambahan dibahas terpisah.",
  ],
  [
    "Bagaimana jika perlu revisi tambahan?",
    "Satu putaran dapat mencakup beberapa perubahan sesuai kesepakatan awal. Revisi di luar kuota dan pemeliharaan setelah garansi dibahas per kebutuhan tanpa langganan wajib. Perbaikan bug tidak mengurangi kuota.",
  ],
  [
    "Apakah QRIS dikonfirmasi otomatis?",
    "Paket kasir memakai konfirmasi manual. Deteksi otomatis memerlukan integrasi gerbang pembayaran seperti Midtrans atau Xendit dan akun aktif.",
  ],
  [
    "Bagaimana pembayaran dicatat?",
    "Konfirmasikan transfer atau QRIS manual melalui WhatsApp sesuai petunjuk pada tagihan. Kuitansi diterbitkan setelah dana dikonfirmasi.",
  ],
  [
    "Tentang BantuUsaha",
    "BantuUsaha adalah studio digital independen di Jakarta. Kopi Sela adalah contoh rancangan yang bisa Anda coba. Hubungi kami di 0882-1074-1644.",
  ],
  [
    "Contoh kesepakatan pengerjaan",
    "Paket [nama] untuk [usaha] meliputi [fitur]. Biaya [total], DP 50%, sisa 50% setelah persetujuan akhir sebelum publikasi. Jadwal [hari kalender] sejak DP dan materi lengkap. Revisi [jumlah]. Serah terima website dan akses admin, kode sumber terpisah. Garansi bug 30 hari. Ketentuan pembatalan mengikuti bagian di atas. Kedua pihak mengonfirmasi rincian tertulis sebelum DP.",
  ],
  [
    "Syarat penggunaan",
    "Demo hanya untuk simulasi. Permintaan konsultasi belum menjadi pesanan berbayar. Harga standar berlaku untuk cakupan yang ditampilkan. Tambahan biaya, ruang lingkup, perubahan jadwal dan pembatalan dikonfirmasi tertulis.",
  ],
  [
    "Privasi dan statistik",
    "Jika memilih simpan, ringkasan kebutuhan dan nomor permintaan disimpan untuk tindak lanjut oleh admin. Anda bisa langsung ke WhatsApp tanpa menyimpan ringkasan di sini. WhatsApp memproses pesan yang Anda kirim. Statistik opsional mencatat halaman, pilihan paket, demo, klik dan kode kampanye. Jika diaktifkan, Meta Pixel dapat mengirim aktivitas dan informasi perangkat ke Meta. Anda bisa mencabut izin melalui tombol di bawah. Hubungi WhatsApp untuk koreksi atau penghapusan data.",
  ],
];
export default function Info() {
  return (
    <>
      <section id="Proses">
        <div className="wrap">
          <label>05 / Cara kerja</label>
          <h2>Dari obrolan sampai tayang.</h2>
          {steps.map(([k, s], i) => (
            <div key={k} className="step cols">
              <h3>
                <span>0{i + 1}</span> {k}
              </h3>
              <p>{s}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="FAQ">
        <div className="wrap">
          <label>06 / Pertanyaan dan ketentuan</label>
          <h2>Sebelum Anda memesan.</h2>
          <div className="questions">
            {faq.map(([k, s], i) => (
              <details key={k}>
                <summary>{k}</summary>
                <p>{s}</p>
                {i === 1 && <Annual />}
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
