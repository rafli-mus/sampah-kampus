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
- **Masuk tanpa sandi:** Google atau kode 6 digit ke email. Akun petugas/pengelola dibuat admin dari halaman **Pengguna**.
- **Admin:** halaman **Pengguna** (tambah akun, ubah peran, nonaktifkan) dan **Data kampus** (lokasi, tempat sampah, jadwal angkut, pengumuman).

## Struktur

```
supabase/
  skema_database_kampus.sql   tabel, enum, view, trigger profil otomatis
  keamanan_rls.sql            Row Level Security per peran (sudah diuji)
  data_awal.sql               data contoh lokasi & tempat sampah
  migrasi_2026_12_05.sql      nama profil dari akun Google
  migrasi_2026_12_10.sql      foto laporan, status ditolak, posisi stiker QR
  functions/kelola-pengguna/  Edge Function admin (index.ts + aturan.js)
src/
  supabase.js  db.js  auth.js  sinkron.js  data.js  dataKampus.js  pengguna.js  menu.js  galat.js  dataContoh.js
  components/  Kerangka, Tabel, Dialog, Pemindai, PilihTempat, StatusSinkron
  pages/       Masuk, Beranda, Inspeksi, Lapor, Timbulan, Survei, Laporan, Dashboard, DataKampus, Pengguna, Pengaturan
scripts/
  buat-qr.js         QR + halaman stiker siap cetak (npm run qr)
  buat-data-awal.js  menghasilkan data_awal.sql dari src/dataContoh.js
```

## Menjalankan di komputer

```bash
npm install
cp .env.example .env   # isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY (publishable key)
npm run dev            # http://localhost:9999
npm test               # tes unit (Vitest)
```

## Setup Supabase (sekali)

1. **Database.** Di **SQL Editor**, jalankan berurutan: `skema_database_kampus.sql`, `keamanan_rls.sql`, `data_awal.sql` (opsional), lalu `migrasi_2026_12_05.sql` dan `migrasi_2026_12_10.sql`.
2. **Edge Function.** **Edge Functions > Deploy a new function > Via editor**, beri nama `kelola-pengguna`. Isi `index.ts` dan tambahkan file `aturan.js` dari `supabase/functions/kelola-pengguna/`, lalu **Deploy**. Tanpa ini, halaman **Pengguna** menampilkan "Fungsi kelola-pengguna belum di-deploy".
3. **Login Google.**
   - Google Cloud Console > APIs & Services > Credentials > **Create OAuth client ID** (Web application).
   - *Authorized redirect URI*: `https://<id-project>.supabase.co/auth/v1/callback`.
   - Supabase **Authentication > Sign In / Providers > Google**: aktifkan, isi Client ID dan Client Secret.
   - **Authentication > URL Configuration**: Site URL dan Redirect URLs berisi `http://localhost:9999` dan alamat produksi.
4. **Email (kode masuk & ganti email).**
   - Email bawaan Supabase hanya mengirim ke anggota tim project dan dibatasi beberapa per jam. Pasang SMTP sendiri di **Authentication > Emails > SMTP Settings** (misalnya Resend atau Gmail).
   - **Authentication > Sign In / Providers > Email**: matikan **Secure email change** (kode hanya dikirim ke email baru).
   - **Authentication > Emails > Templates**: pada **Magic Link** dan **Change Email Address**, tampilkan kode dengan `{{ .Token }}`.
5. **Admin pertama.** **Authentication > Users > Add user > Create new user**, centang **Auto Confirm User**. Lalu di SQL Editor:
   ```sql
   update profil set peran = 'admin' where id = (select id from auth.users where email = 'email-admin@contoh.com');
   ```
   Masuk lewat "Masuk dengan kata sandi", lalu ganti email ke email asli di **Pengaturan akun > Email akun**.

Admin dapat mengubah peran orang lain. Pengguna biasa tidak bisa menaikkan perannya sendiri.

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
