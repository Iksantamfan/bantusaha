export const phone = "6285776095147";
export const money = (n) => "Rp" + Number(n).toLocaleString("id-ID");
export const wa = (t) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent("Halo, " + t);
export const plans = [
  [
    "Website Profil",
    500000,
    "4–5",
    "Profil usaha, galeri dan kontak",
    "Satu halaman, maksimal 6 bagian dan 10 foto|Desain sesuai usaha, tampilan HP dan desktop, animasi ringan|Layanan, peta Google, media sosial, WhatsApp dan SEO dasar|Admin bisa mengatur konten, banner, warna dan urutan bagian|Artikel, statistik, pratinjau, riwayat perubahan dan beberapa akun admin|Login dan ganti kata sandi, SSL bila didukung hosting",
  ],
  [
    "Katalog & Booking",
    1000000,
    "4–5",
    "Pesanan online dan reservasi",
    "Foto, deskripsi, harga, kategori, pencarian dan stok|Varian, topping, catatan, keranjang dan total otomatis|Pemesanan via WhatsApp, reservasi tanggal dan jam dikonfirmasi manual|Kelola produk, status, riwayat pesanan, promo dan laporan penjualan",
  ],
  [
    "Website + POS Profesional",
    1750000,
    "7–10",
    "Kasir untuk operasional harian",
    "Website dan kasir dengan produk, kategori, stok dan peringatan stok|Tunai, kembalian, QRIS manual, cetak struk dan riwayat|Akun pemilik dan staf, shift, meja, makan di tempat dan bawa pulang|Diskon, voucher, pengeluaran, laba kotor, laporan Excel dan PDF",
  ],
  [
    "Website + POS Lengkap",
    2500000,
    "10–14",
    "Kasir terhubung ke dapur dan 2 cabang",
    "Semua fitur POS Profesional|Resep dan pengurangan stok bahan otomatis|Layar dapur, menu QR per meja dan pesanan website terhubung ke kasir|Loyalitas pelanggan, aktivitas staf dan statistik langsung|Maksimal 2 cabang. Cabang tambahan melalui konsultasi",
  ],
];
export const catalog = [
  "Profil bisnis|Profil perusahaan, halaman promosi, portofolio",
  "Penjualan|Toko online, katalog, sistem reseller",
  "Kuliner|Menu QR, pesan makanan, reservasi meja",
  "Kasir|Kafe, retail, laundry, barbershop",
  "Reservasi|Salon, rental mobil, penginapan",
  "Pendidikan|Website sekolah, kelas, ujian, LMS",
  "Manajemen|Inventaris, gudang, absensi, penggajian",
  "Pelanggan|CRM, keanggotaan, loyalitas",
  "Keuangan|Tagihan, pencatatan, laporan usaha",
  "Properti|Daftar properti, kos, penyewaan",
  "Komunitas|Forum, organisasi, keanggotaan",
  "Kustom|Aplikasi web, dasbor, integrasi API",
  "Pemeliharaan|Desain ulang, perbaikan bug, optimasi, pemeliharaan",
].map((x) => x.split("|"));
