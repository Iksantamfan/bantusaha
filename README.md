# BantuUsaha

Halaman pemesanan untuk UMKM Jakarta dengan Next.js App Router, React, Node.js, GSAP dan Supabase. Demo Kopi Sela memakai data fiktif dalam memori. Gambar contoh perangkat dibuat dengan AI. Seluruh aksi di demo merupakan simulasi.

## Lokal

Gunakan Node.js 24 dan npm. Jalankan `npm ci`, salin `.env.example` ke `.env.local` lalu isi hanya integrasi yang tersedia. Jalankan `npm run dev` dan buka http://localhost:3000. Untuk pengujian produksi lokal, jalankan `npm run build` lalu `npm start`.

Di terminal lain jalankan `npx playwright install chromium` lalu `npm test`. Alternatifnya, atur CHROME ke lokasi Chromium lokal. Tes mengasumsikan aplikasi lokal tanpa Supabase. Jangan arahkan tes ke produksi. Tangkapan layar uji ditulis di /tmp.

## Pengaturan

- Nomor tujuan internasional dan empat paket standar ada di `app/data.js`. Setiap tautan memakai fungsi wa. Perbarui juga teks kontak di footer, FAQ dan PDF. Ubah metadata SEO di `app/layout.jsx` bila mengubah harga dasar.
- Urutan paket mengatur kuota revisi 2 hingga 5 dan pemetaan ke demo. Pemisah fitur adalah |. Harga tersimpan di dasbor mengesampingkan nilai awal. Periksa kembali halaman setelah menyimpan. Harga dasar minimal Rp500.000.
- Buka /admin setelah menyiapkan Supabase. Buat proyek terpisah, jalankan schema.sql sekali melalui SQL Editor, buat akun admin di Auth, nonaktifkan pendaftaran publik dan isi ADMIN_USER_ID dengan UUID akun. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY. Simpan SUPABASE_SERVICE_ROLE_KEY hanya di server. Jangan masukkan rahasia ke Git. Akses aplikasi admin memerlukan token pengguna dan kecocokan UUID.
- Tanpa konfigurasi, katalog, kalkulator, simulasi dan tautan WhatsApp tetap tersedia. Penyimpanan permintaan dan admin dinonaktifkan. Tidak ada portal klien.
- Nomor permintaan menghubungkan ringkasan anonim dengan chat masuk. Pengunjung perlu mengirim pesan sendiri. Admin dapat menambah prospek, mencatat progres, revisi, promo manual, dan pembayaran. Periksa dana sebelum konfirmasi. PDF tagihan dan kuitansi dibuat di browser. Laporan memakai maksimal 1.000 data terbaru.
- Pembayaran manual lewat instruksi pribadi di WhatsApp. Untuk uji Midtrans gunakan MIDTRANS_SERVER_KEY sandbox dan MIDTRANS_LIVE=false. Atur notifikasi ke /api/payment di URL HTTPS uji yang disetujui. Admin bisa membuat tautan DP atau sisa tagihan. Server memeriksa ulang status langsung ke Midtrans. Uji settlement, notifikasi ganda dan nominal salah di sandbox sebelum produksi. Jangan memakai dua jalur pembayaran sekaligus. Referensi [Snap](https://docs.midtrans.com/reference/backend-integration) dan [status transaksi](https://docs.midtrans.com/reference/get-transaction-status).
- Meta Pixel opsional. Masukkan ID numerik milik sendiri di NEXT_PUBLIC_META_PIXEL_ID, build ulang, aktifkan persetujuan di bawah FAQ dan periksa Test Events. Tanpa izin, statistik dan Pixel mati. Contact berarti klik WhatsApp. Lead berarti permintaan tersimpan. Gunakan utm_campaign untuk pengelompokan. Tidak ada sinkronisasi biaya iklan.

## Vercel

Setelah ada izin deploy, impor repo ke Vercel dengan preset Next.js. Masukkan variabel per lingkungan dan gunakan NEXT_PUBLIC_SITE_URL berisi URL lengkap dengan https. Periksa Preview terlebih dahulu. Impor atau push ke cabang produksi yang tersambung dapat memicu deploy otomatis. Hubungkan domain hanya setelah kepemilikan dikonfirmasi. File Open Graph ada di public/share.jpg.

## Status

Revisi V2 untuk Preview memperbarui tampilan awal, navigasi empat demo, perbandingan paket dan konsultasi satu layar. Pengunjung bisa langsung membuka WhatsApp tanpa harus memilih paket atau mengisi kolom apa pun. Estimasi tahun pertama ikut masuk ke draf WhatsApp bila pengunjung mengisi biaya domain atau hosting. Tidak ada perubahan skema database.

Produksi terverifikasi di https://bantusaha.my.id pada 28 Desember 2026, dari demo-khusus (912fd2b). Lihat HANDOFF.md untuk perbedaan antara produksi dan Preview.

## Pengujian admin dan migrasi

Jalankan schema.sql utuh di proyek khusus BantuUsaha sebelum mengaktifkan penyimpanan. Fungsi bu_pay mengunci pesanan untuk mencegah konfirmasi ganda, memeriksa nominal, dan mengabaikan pengulangan referensi yang sama. Fungsi bu_consume membatasi permintaan tersimpan menjadi 8 dan aktivitas statistik menjadi 150 per 10 menit per alamat jaringan di Vercel. Alamat diubah menjadi kode HMAC sebelum disimpan. Di lokal semua permintaan berbagi satu kuota uji. Periksa konfigurasi alamat jaringan bila pindah penyedia.

- Jalankan `npm run test:db` untuk menguji skema dua kali, izin peran, batas harga, masa berlaku kuota dan perubahan saldo di PostgreSQL lokal sementara (PGlite).
- Untuk uji admin tanpa akun Supabase, gunakan terminal terpisah dengan NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 dan NEXT_PUBLIC_SUPABASE_ANON_KEY=local-only, tanpa kunci server. Jalankan build dan start di 127.0.0.1 port 3000. Jalankan `node tests/admin.mjs`. Playwright menyimulasikan respons login dan API serta membaca kedua PDF yang diunduh.
- Uji di atas tidak mengirim pembayaran atau menyentuh database daring. Gunakan satu proses build pada satu waktu.

## Preview dengan izin terbatas

Untuk BantuUsaha Preview, jalankan schema.sql lalu preview.sql. Gunakan NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY berisi publishable key, dan BU_SERVER_TOKEN acak sepanjang 32 byte dalam bentuk heksadesimal khusus server. Simpan SHA-256 teks token dalam bentuk heksadesimal di bu_private.access pada slot 1. Isi admin_id dari UUID akun yang diundang. Jangan menyimpan nilai asli dalam SQL, riwayat Git, atau log. Peran admin hanya aktif untuk akun terverifikasi yang cocok. Mode ini mengabaikan ADMIN_USER_ID dan tidak memerlukan service_role. Midtrans nonaktif di mode ini.

Jalankan `node tests/preview.mjs` untuk pengujian isolasi peran di database sementara. Untuk aktivasi, atur Site URL Supabase ke alamat Preview yang terverifikasi dengan akhiran `/admin?aktivasi=1`. Gunakan tautan Accept invitation dari templat bawaan di browser yang sudah login Vercel. Uji alur tautan cepat dan lambat dengan `node tests/invite.mjs` di server lokal simulasi admin.

## Uji halaman pelanggan

Jalankan `node tests/storefront.mjs` dengan server lokal aktif. Gunakan CHROME dan TEST_URL seperti pada `npm test`. Uji ini mengecek gambar dan logo, navigasi, pemilihan demo dari kartu harga, perpindahan booking ke layar penuh, tabel harga dan pencarian layanan. Jalankan juga `npm test` untuk memeriksa transaksi simulasi, daftar langkah dan formulir order lokal.

Gunakan branch review untuk Preview. Push ke main pernah memicu Production otomatis. Jangan merge ke main tanpa persetujuan publikasi.
