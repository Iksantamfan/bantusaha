# Serah terima BantuUsaha

## Revisi antarmuka V2 untuk Preview

Basis revisi ini adalah 6f614c4, termasuk perbaikan tautan booking layar penuh. Produksi tetap terpisah. Halaman utama menonjolkan contoh gratis tanpa kewajiban pesan. Empat pilihan demo langsung terlihat, dengan panduan yang dapat dibuka. Daftar harga menampilkan satu rincian paket sekaligus. Revisi setelah ff9ad79 mengganti formulir tiga langkah dengan konsultasi satu layar. Pilihan dari kartu harga langsung terbawa. Tanpa paket, pengunjung dapat meminta rekomendasi di WhatsApp. Jenis usaha opsional. Bila paket dipilih, detail tambahan dan ringkasan dapat dibuka terpisah. Simpan permintaan tetap memerlukan persetujuan pengguna. Estimasi tahun pertama memakai harga paket ditambah biaya domain tahunan dan 12 bulan hosting yang diisi pengguna. Fitur tambahan dibahas terpisah.

Build lokal, check.mjs dan tests/storefront.mjs lulus di Chromium. Lebar 320, 390, 430, 768, 1024 dan 1440 px sudah diperiksa untuk luapan horizontal. Berikutnya periksa di Safari iPhone fisik, terutama saat papan ketik terbuka. Tinjau Preview sebelum publikasi. Jangan gabungkan ke main tanpa izin produksi.

## Status terverifikasi, 28 Desember 2026 malam

Catatan ini menggantikan status lama di bawah. Produksi https://bantusaha.my.id aktif dari demo-khusus pada commit 912fd2b. Domain www mengalihkan ke domain utama dengan HTTP 308. Konfigurasi Supabase tersedia untuk Production dan Preview. Halaman publik dan API harga mengembalikan HTTP 200. Tidak ada order produksi yang dibuat saat pemeriksaan ini.

Demo tertanam dan halaman /demo memakai app/demo-widget.jsx. Aset utama berupa empat gambar WebP dan tiga logo PNG disajikan dari app/img/[name]/route.js. Salinan asli ketujuh aset tidak ada di public pada snapshot GitHub ini. Jangan ubah URL ke file statis yang tidak tersedia.

Perbaikan untuk ditinjau di Preview mempertahankan mode Booking saat membuka /demo?mode=katalog&sub=booking. Pilihan demo yang diteruskan tidak mencakup data formulir. Tes storefront diperbarui untuk komponen demo saat ini. Versi produksi di atas masih memiliki masalah perpindahan Booking. Cek ulang Safari iPhone fisik sebelum merilis perubahan.

Gunakan branch review dan verifikasi target Vercel. Jangan mengubah produksi, menjalankan iklan, mengaktifkan Midtrans atau mengeluarkan biaya tanpa persetujuan baru.

## Riwayat proyek

## Keputusan

Studio independen, katalog digital, konsep C. Identitas BU monokrom, kaca tipis, hero produk, animasi awal 1,5 detik, navigasi adaptif. Bahasa Indonesia. Tidak ada testimoni, klien rekaan, klaim hasil, foto pemilik atau Instagram pribadi. Kafe fiktif diberi label simulasi. Domain pilihan bantusaha.my.id belum dibeli. Tujuan publik hanya WhatsApp 6288210741644.

| Paket | Harga | Hari kalender | Putaran revisi |
|---|---:|---:|---:|
| Profil dengan admin lengkap | Rp500.000 | 4 sampai 5 | 2 |
| Katalog, manajemen pesanan dan booking manual | Rp1.000.000 | 4 sampai 5 | 3 |
| Website dan POS Profesional | Rp1.750.000 | 7 sampai 10 | 4 |
| Website dan POS Lengkap hingga 2 cabang | Rp2.500.000 | 10 sampai 14 | 5 |

Contoh personal setelah konsultasi, tanpa kewajiban. DP 50%, waktu mulai setelah materi dan DP lengkap. Pelunasan setelah pratinjau dan persetujuan akhir sebelum publikasi. Akses pengelolaan diserahkan, kode sumber terpisah. Garansi bug 30 hari. Ketentuan pembatalan dan revisi di app/info.jsx. Tulisan gratis, visual tambahan, fitur khusus dan layanan setelah garansi melalui konsultasi. Domain dan hosting dibeli sendiri atau sesuai tagihan penyedia.

## Sudah dikerjakan

- Beranda, 13 kategori, 3 demo terpandu, panduan memilih, perbandingan, konfigurator 6 langkah, tautan WhatsApp, FAQ, ketentuan, kalkulator biaya tahunan berdasarkan input penyedia.
- Admin internal tanpa portal klien. Skema Supabase, statistik berdasarkan izin, pengelolaan harga, pesanan, revisi, pemasukan, daftar promo manual, PDF dan jalur Midtrans sandbox.
- Pemeriksaan lokal dengan Chromium pada 320, 390 dan 1440 px. Baca README.md untuk instalasi, pengujian dan langkah Vercel.

## Batas dan tindak lanjut

1. Target GitHub publik adalah Iksantamfan/bantusaha. Verifikasi akses pembuatan repo dan status remote sebelum push. Jangan menimpa repo yang sudah ada. Simpan histori main.
2. Supabase, Meta Pixel, tautan pembayaran dan notifikasi Midtrans belum diuji terhadap akun nyata. Buat lingkungan uji terpisah setelah disetujui. Verifikasi isolasi admin, PDF, sesi kedaluwarsa dan data keuangan. Sebelum publikasi periksa batas permintaan publik, rekonsiliasi pembayaran ganda dan alur refund admin.
3. Demo memperlihatkan alur utama, bukan implementasi penuh produk klien. Pratinjau desktop dapat digeser di dalam bingkai sempit. Bentuk kaca di belakang perangkat adalah ilustrasi statis, gerak dan kedalaman monogram dari CSS dan GSAP. Promo dikelola manual. Statistik kampanye lokal belum mengukur biaya Meta atau pesan terkirim. Angka tahunan ditentukan dari input, harga khusus di luar empat paket perlu penawaran.
4. Cek materi, kapasitas pengerjaan dan kesepakatan sebelum publikasi. Tanpa persetujuan eksplisit, jangan deploy produksi, hubungi prospek, membeli domain, membayar layanan atau menjalankan iklan. Rencana tes Meta Rp20.000, Jakarta 23 hingga 45 tahun, web order lalu WhatsApp. Tidak ada jaminan pelanggan.

## Tahap lanjutan, 28 Desember 2026

Versi awal sudah ada di main GitHub publik. Iksan meminta organisasi BantuUsaha terpisah dan hanya bila gratis. Jangan gunakan organisasi Kelas X atau mengubah dua proyek lamanya. Periksa kuota sebelum membuat proyek.

Skema memiliki fungsi pembayaran atomik dan kuota publik. Login, penyaringan, DP, tagihan dan kuitansi lulus simulasi lokal. Uji jaringan Supabase dan Midtrans tetap terpisah. Fitur pembayaran ganda di sini mencegah pembukuan dua kali untuk tahap yang sama. Bila dua transfer benar-benar masuk, rekonsiliasi dan pengembalian dana masih manual.

## Database BantuUsaha aktif, 28 Desember 2026

Organisasi BantuUsaha dan proyek dengan nama yang sama sudah dibuat pada paket Free di Asia Pasifik. Gunakan proyek tersebut untuk koneksi aplikasi. Skema dari schema.sql sudah diterapkan melalui SQL Editor. Keempat tabel memiliki RLS aktif. Uji transaksi sementara dengan peran service_role berhasil memeriksa DP, referensi ganda, pelunasan dan pembatasan permintaan. Rollback menyisakan nol pesanan dan nol catatan kuota. Peran anon tidak dapat membaca bu_orders dan authenticated tidak dapat mengeksekusi bu_pay secara langsung.

Tahap berikutnya adalah menyiapkan pengguna admin khusus dan menghubungkan variabel lingkungan secara privat. Jangan menaruh kredensial dalam repo. Koneksi aplikasi ke database aktif, sesi admin nyata, dan transaksi gateway belum diuji. Belum ada izin deploy produksi.

## Mode uji admin

Izin hanya untuk Vercel Preview dan satu undangan admin. Gunakan konfigurasi Preview di README.md. Pastikan akun yang diundang mengatur kata sandi sendiri dan login berhasil. Jangan mengaktifkan Midtrans atau deployment produksi dari tahap ini.

## Status 28 Desember 2026, serah terima ke Astra

Harga yang berlaku adalah angka repo di tabel atas, paket tertinggi Rp2.500.000. Angka Rp1.300.000 dari ringkasan thread tidak dipakai, diputuskan Iksan 28 Desember 2026.

Iksan memberi izin eksplisit memproses repo ini: install, build, uji, dan satu percobaan Vercel Preview saja tanpa domain produksi, tanpa iklan, tanpa biaya. Hasilnya:

- Install bersih, build Next.js, uji database, dan uji isolasi peran Preview lulus lokal. Landing lokal menampilkan paket tertinggi Rp2.500.000 dan halaman admin menjawab normal.
- Percobaan Vercel yang sempat mengarah produksi sudah dibatalkan. Deployment Preview berikutnya berhasil READY dengan target bukan produksi: https://bantusaha-mrqs749qy-iksan-s-projects.vercel.app
- Preview itu dilindungi login Vercel, jadi dari luar menjawab redirect ke SSO Vercel. Iksan membuka link itu dari iPhone dalam keadaan login Vercel, lalu memeriksa landing dan demo POS. Aktivasi admin lewat /admin?aktivasi=1 dengan kode dari templat Invite, kode hanya dimasukkan di situs aplikasi.
- Belum terbukti: aktivasi admin dari iPhone, sesi admin nyata, koneksi aplikasi ke database aktif untuk pemakaian nyata, dan transaksi gateway. Midtrans tetap nonaktif. Belum ada deploy produksi, domain, iklan, atau biaya.

Titik serah terima berikutnya untuk Astra setelah usage reset: bantu Iksan membuka Preview dari iPhone, selesaikan aktivasi admin, verifikasi login admin dan penyimpanan permintaan ke database BantuUsaha, lalu laporkan sebelum meminta izin tahap berikutnya. Jangan deploy produksi, pasang domain, jalankan iklan, atau aktifkan Midtrans tanpa persetujuan eksplisit baru dari Iksan.

Nomor WhatsApp resmi BantuUsaha sekarang 0882-1074-1644, format internasional 6288210741644, diputuskan Iksan 28 Desember 2026. Nomor pitch lama tidak dipakai lagi di web ini, jangan dikembalikan.

## Status 28 Desember 2026, Mulyono lanjutkan

Iksan bilang lanjut aja, menggantikan rencana serah terima ke Astra. Preview baru dari commit f90bd98 READY target Preview, bukan produksi: https://bantusaha-mztygkdfk-iksan-s-projects.vercel.app. Deployment dpl_BcrjvS9UfnR8f5QhvNwCqhrgKm41. Preview dilindungi login Vercel, dari luar redirect SSO. Nomor WhatsApp baru 0882-1074-1644 terverifikasi di kode, build lokal, dan HTML lokal, nomor lama nol sisa.

Verifikasi tanpa kredensial Iksan: build Next.js lulus, uji database lokal lulus, uji isolasi peran Preview lulus, landing lokal 200, API publik lokal mengembalikan empat paket sampai Rp2.500.000. Order live tidak dimasukkan supaya tidak meninggalkan data uji di database BantuUsaha, penyimpanan order nyata dan sesi admin nyata masih menunggu aktivasi admin Iksan. Midtrans nonaktif, tidak ada deploy produksi, domain, iklan, atau biaya.

Langkah Iksan di iPhone: buka Preview baru dalam keadaan login Vercel, buka /admin?aktivasi=1, masukkan kode Invite hanya di situs itu, buat kata sandi sendiri, login admin, lalu kabari Mulyono. Jangan kirim kode atau kata sandi ke chat.

## Verifikasi ulang dan aktivasi melalui tautan

Build bersih, PostgreSQL lokal, uji peran Preview, uji simulasi admin dan layar 320, 390, 1440 px lolos pada 51f236f. Deployment f90bd98 READY dengan target Preview. Domain bawaan bantusaha.vercel.app terdaftar otomatis pada proyek Vercel, tidak ada deployment produksi aktif. Domain pilihan tidak dipasang.

Koreksi instruksi sebelumnya. Templat Invite bawaan Supabase mengirim tautan Accept invitation, tanpa kode yang diketik manual. Masuk Vercel di Safari dahulu. Buka tautan undangan di Safari yang sama. Aplikasi menyimpan jenis alur sebelum Supabase membersihkan fragmen URL, kemudian menunggu sesi sebelum menampilkan formulir kata sandi. Jangan menyimpan tautan aktivasi atau kredensial di sini.

## Verifikasi admin dan pesanan, 28 Desember 2026

Preview yang diuji https://bantusaha-78lfa8u4k-iksan-s-projects.vercel.app. Aktivasi akun sudah tercatat di Supabase dan login ke /admin berhasil. Tidak perlu mengulang undangan.

Satu permintaan internal Website Profil dari formulir Preview tersimpan di Supabase dan tampil di dashboard. ID dan penanda cocok, harga Rp500.000, status Permintaan, pembayaran Rp0. Sesuai izin Iksan, hanya satu baris uji tersebut dihapus. Pengecekan ulang menemukan nol baris yang cocok dan dashboard menampilkan nol permintaan.

Tidak ada pesan WhatsApp atau pembayaran yang dikirim. Tunggu keputusan Iksan sebelum produksi, pemasangan domain, aktivasi Midtrans, iklan atau biaya apa pun.

## Review UX, 28 Desember 2026

Penting untuk deployment berikutnya. Push dokumentasi ffc7340 ke main memicu deployment Production otomatis di Vercel tanpa persetujuan produksi. Periksa status Vercel terkini sebelum melakukan perubahan. Gunakan branch review untuk Preview. Jangan merge atau push main tanpa persetujuan produksi.

Header tetap menyediakan WhatsApp sesuai pilihan di formulir. Pilih paket membuka harga. Di HP, daftar ringkas mengarah ke empat kartu vertikal. Setiap kartu menyediakan chat langsung, demo dan formulir opsional. Panduan demo dapat dibuka sesuai kebutuhan. Uji lokal menggunakan Chromium dengan ukuran layar simulasi, belum Safari fisik.

## Pembaruan tampilan pelanggan

Tampilan monokrom baru memakai ilustrasi kasir fiktif di public/kedai.webp. Urutan halaman kini dimulai dari penawaran, ketentuan utama, demo, harga, layanan tambahan dan perancang pesanan. Nama usaha di demo tidak ikut masuk ke permintaan atau WhatsApp. Harga, ketentuan, nomor tujuan, admin dan integrasi tidak berubah.

Sebelum publikasi, cek Safari iPhone fisik dan minta izin eksplisit. Gunakan branch review dan jangan dorong perubahan ke main selama izin produksi belum ada.

## Website khusus demo, 28 Desember 2026

Keputusan Iksan: demo dialihkan dari landing ke halaman khusus /demo, siap nanti jadi demo.bantusaha.my.id. Tiga demo inti sesuai paket, kasir jadi default. Setiap demo punya kepala penjelasan berisi nama paket, harga, satu kalimat hasil, dan panduan checklist 3 langkah yang tampil terbuka dan tercentang sendiri setelah aksi dilakukan. Menu dan galeri profil benar-benar bisa diketuk, gambar minuman berwarna, kasir produk paling atas tanpa pencarian dan filter, ringkasan pesanan lengket di bawah berisi jumlah, total, dan tombol Bayar simulasi dengan alasan bila belum bisa ditekan, struk rapi, label Profesional Rp1,75jt satu cabang dan Lengkap Rp2,5jt layar dapur dan 2 cabang. Landing hero dan harga tidak diubah, bagian demo lama diganti tiga kartu menuju /demo?mode=kasir, profil, katalog, tombol Coba demo di kartu harga menuju mode yang sesuai. Build lulus, uji check.mjs PASS di 390, 1440, 320 px, screenshot di shots-demo. Branch demo-khusus, belum masuk main. Tanpa deploy produksi, domain, iklan, Midtrans, biaya.

Demo profil dan katalog diganti gaya demo lama, 28 Desember 2026 sore. Mode Katalog & Booking sekarang memakai demo lama utuh ContohAutoOrder di public/demo-katalog.html dan ContohBooking di public/demo-booking.html, dua tombol pilihan di dalam mode itu, checklist tercentang sendiri lewat jembatan postMessage. Mode Website Profil tidak ada demo lama yang cocok, jadi dibikin baru full seperti website usaha beneran di public/demo-profil.html, Kopi Sela lengkap hero, menu berkategori bisa diketuk dengan detail, galeri bisa diperbesar, tentang, fasilitas, lokasi dan jam buka, formulir kontak ke WhatsApp 0882-1074-1644, berwarna. Kepala paket dan harga tetap Rp500.000, Rp1.000.000, Rp1.750.000, kasir ContohPosKasir tidak diubah. Build lulus, check.mjs PASS 390, 1440, 320 px termasuk alur katalog sampai nomor antrean, booking sampai kode booking, profil menu galeri lokasi 3 dari 3. Screenshot shots-demo 09 sampai 12. Branch demo-khusus, belum masuk main. Tanpa deploy produksi, domain, iklan, Midtrans, biaya.

Gambar demo kosong di Preview diperbaiki 28 Desember 2026 sore. Penyebabnya snapshot push GitHub hanya menerima file teks UTF-8, foto webp demo-cafe, demo-kopi, demo-mie, dan kedai tidak ikut ter-push sehingga gambar cuma loading di Preview. Empat gambar itu sekarang disematkan base64 di app/img/[name]/route.js dan disajikan di /img/demo-cafe, /img/demo-kopi, /img/demo-mie, /img/kedai dengan cache immutable. Semua referensi di landing dan demo kasir, katalog, profil, booking diarahkan ke route itu. File webp di public tetap ada sebagai sumber lokal, jangan diarahkan balik ke /demo-cafe.webp dan sejenisnya karena akan kosong lagi di deployment dari GitHub. sela.webp dan share.jpg sudah ada di repo remote, tetap dari public. Build lulus, check.mjs PASS 390, 1440, 320 px, screenshot shots-gambar.

Demo khusus ditempel di landing 28 Desember 2026 sore atas permintaan Iksan, biar calon pelanggan tidak pindah-pindah halaman. Bagian 01 Demo interaktif Coba sendiri di landing sekarang berisi demo yang sama dengan halaman /demo: katalog, profil, booking clone REA dan kasir ContohPosKasir lama, picker paket dan harga, checklist tercentang, gambar dari route /img. Komponen bersama app/demo-widget.jsx dipakai landing dan /demo. Nav Demo, tombol Coba demo hero, kartu Coba kasir, dan tombol Coba demo di kartu harga sekarang scroll ke bagian demo di landing dan memilih mode sesuai paket, bukan pindah halaman. Tautan Buka demo ini full layar tetap ke /demo. Overflow hero diperbaiki dengan overflow clip supaya scrollWidth pas. Build lulus, check.mjs PASS 390, 1440, 320 px lewat demo tertempel di landing, screenshot shots-embed.

Logo BantuUsaha dari Iksan dipasang 28 Desember 2026 sore, monogram BU hitam BantuUsaha WEB & MOBILE APP DEVELOPMENT. Versi horizontal di header landing dan header demo, versi kotak untuk apple icon, monogram untuk favicon. Logo di-crop dan dibuat transparan, disematkan base64 PNG di app/img/[name]/route.js sebagai /img/logo-bantusaha, /img/logo-bantusaha-kotak, /img/logo-bantusaha-icon supaya muncul di Preview, file PNG lokal di public sebagai sumber. Header landing gelap memakai filter invert jadi logo putih, header terang logo hitam asli. Catatan kecil di demo: Ini hanya demo. Website dan sistem aslinya dibuat khusus untuk usaha Anda setelah order.
