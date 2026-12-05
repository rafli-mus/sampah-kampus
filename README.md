# Sampah Kampus UIMSYA

Aplikasi PWA (web yang bisa dipasang di HP dan dipakai offline) untuk pendataan dan pelaporan sampah kampus.
Dibangun mengikuti dokumen *Tutorial* dan *Panduan Membuat dan Mengelola Aplikasi Pengelolaan Sampah Kampus UIMSYA*.

**Teknologi:** React + Vite · Supabase (database & login) · Dexie/IndexedDB (offline) · html5-qrcode · Chart.js · Leaflet · Vercel.

## Fitur

| Peran | Yang bisa dilakukan |
|---|---|
| Mahasiswa / dosen / staf | Pindai QR lalu lapor masalah (penuh, rusak, berserakan, salah pilah), lihat status laporan sendiri, lihat jadwal angkut & pengumuman |
| Petugas | Semua di atas + **inspeksi** (pindai QR, tingkat isi, kondisi, salah pilah), **timbulan sampah** (kg per kategori), **survei lokasi**, melihat semua laporan |
| Pengelola / admin | Semua di atas + **dashboard** (angka ringkas, grafik kondisi, tren timbulan mingguan, lokasi terbanyak, peta kondisi), ubah status laporan, buat pengumuman, **ekspor CSV** |

- **Offline-first:** semua isian disimpan di HP dulu, lalu terkirim otomatis saat online. Status tampil di pojok kanan atas (Tersinkron / Menunggu sinkron / Offline).
- Kirim ulang tidak menggandakan data (id dibuat di HP, `ON CONFLICT DO NOTHING`).
- Input kode manual bila kamera tidak bisa dipakai.
- **Mode demo:** tanpa file `.env`, aplikasi berjalan dengan data contoh di HP saja. Cocok untuk presentasi atau mencoba alur sebelum Supabase siap.

## Struktur

```
supabase/
  skema_database_kampus.sql   tabel, enum, view, trigger profil otomatis
  keamanan_rls.sql            Row Level Security per peran (sudah diuji)
  data_awal.sql               data contoh lokasi & tempat sampah
src/
  supabase.js  db.js  auth.js  sinkron.js  data.js  demo.js  dataContoh.js
  components/  Pemindai, PilihTempat, StatusSinkron
  pages/       Masuk, Beranda, Inspeksi, Lapor, Timbulan, Survei, Laporan, Dashboard, Pengaturan
scripts/
  buat-qr.js         QR + halaman stiker siap cetak (npm run qr)
  buat-data-awal.js  menghasilkan data_awal.sql dari src/dataContoh.js
  buat-ikon.js       ikon aplikasi
```

## Mencoba langsung (mode demo)

```bash
npm install
npm run dev
```

Buka alamat yang muncul, pilih nama dan peran, lalu coba. Contoh kode QR untuk input manual: `KAMPUS-KANTIN-01-001`.

## Menghubungkan ke Supabase (Langkah 1–2 tutorial)

1. Buat proyek di supabase.com, lalu catat **Project URL** dan **anon public key** (Project Settings → API). Jangan memakai `service_role` key di aplikasi.
2. Di **SQL Editor**, jalankan berurutan: `skema_database_kampus.sql`, lalu `keamanan_rls.sql`, lalu `data_awal.sql` (opsional, data contoh).
3. Salin `.env.example` menjadi `.env`, lalu isi URL dan key.
4. `npm run dev`, lalu daftar akun. Akun baru otomatis berperan **mahasiswa**. Naikkan peran lewat SQL Editor:
   ```sql
   update profil set peran = 'admin' where id = (select id from auth.users where email = 'email@anda.com');
   ```
   Admin dapat mengubah peran orang lain. Pengguna biasa tidak bisa menaikkan perannya sendiri.
5. Saat uji coba, konfirmasi email bisa dimatikan sementara di Authentication → Providers → Email.

### Data lokasi asli

Edit `src/dataContoh.js` (lokasi, koordinat, tempat sampah), lalu jalankan `npm run data-awal` dan `npm run qr`.
Untuk data yang banyak, siapkan di spreadsheet lalu impor CSV lewat Table Editor Supabase. Setelah itu ekspor tabel `tempat_sampah` ke CSV dan jalankan `node scripts/buat-qr.js tempat_sampah.csv`.
Buka `qr/cetak.html`, lalu cetak di stiker tahan air.

## Publikasi (Langkah 8)

1. Unggah ke GitHub (`.env` sudah diabaikan oleh `.gitignore`).
2. Di Vercel: Add New Project → impor repo. Framework terdeteksi sebagai Vite. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, lalu Deploy. `vercel.json` sudah mengatur rute halaman.
3. Di Supabase (Authentication → URL Configuration), isi **Site URL** dengan alamat Vercel.
4. Buka alamatnya di Chrome Android → **Tambahkan ke layar utama**.

## Daftar uji sebelum dipakai

- [ ] Daftar dan masuk: akun baru muncul di tabel `profil` dengan peran mahasiswa
- [ ] Mahasiswa tidak bisa melihat inspeksi; petugas bisa
- [ ] QR terbaca di beberapa HP, juga di ruangan redup
- [ ] Offline: matikan data, isi 5 inspeksi, nyalakan lagi, lalu cek semua data masuk tanpa duplikat
- [ ] Kamera ditolak: input kode manual tetap bisa dipakai
- [ ] Angka dashboard sama dengan Table Editor

## Catatan

- Kamera hanya berfungsi di alamat **HTTPS** atau `localhost`.
- Kebijakan RLS belum membatasi petugas per zona. Bila perlu, tambahkan syarat `zona_id` pada kebijakan inspeksi.
- Belum termasuk: foto inspeksi (Supabase Storage) dan notifikasi jadwal angkut. Keduanya disarankan sebagai fitur lanjutan setelah uji coba.
