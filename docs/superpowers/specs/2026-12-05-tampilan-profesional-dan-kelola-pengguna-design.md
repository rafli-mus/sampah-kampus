# Desain: Tampilan profesional (desktop) + kelola pengguna oleh admin

Tanggal: 2026-12-05 · Repo: `rafli-mus/sampah-kampus`

## Tujuan dan alasan

Aplikasi ini dipakai kampus besar (UIMSYA). Tampilan sekarang dirancang untuk HP
(satu kolom sempit, menu bawah) dan masih punya mode demo. Pemilik ingin:

1. Tampilan yang sangat profesional, terutama di desktop.
2. Mode demo dihapus, karena Supabase sudah tersambung.
3. Admin bisa menambah petugas kebersihan dan mengelola data lain dari dalam aplikasi.
4. Akun memakai email asli yang terbukti milik penggunanya.
5. Login dengan Google; nama pengguna mengikuti nama akun Google.
6. Admin bisa mengganti email sendiri dengan kode verifikasi ke email baru.

## Sasaran

- Tata letak desktop (>= 1024px): sidebar kiri berisi menu sesuai peran, bilah atas
  berisi judul halaman, status sinkron, dan menu akun. Isi halaman memakai lebar layar:
  kartu ringkasan berjajar, grafik berdampingan, tabel untuk daftar data.
- Tata letak HP tetap memakai menu bawah, dirapikan agar seragam dengan desktop.
- Halaman admin baru:
  - **Pengguna**: daftar semua akun (nama, email, peran, cara masuk, terakhir masuk,
    status aktif). Tambah akun (email + nama + peran), ubah peran, nonaktifkan/aktifkan.
  - **Data kampus**: kelola lokasi, tempat sampah (termasuk kode QR), jadwal angkut,
    dan pengumuman (tambah, ubah, hapus lunak lewat `deleted_at`).
- Halaman masuk: tombol "Masuk dengan Google" (utama), "Masuk dengan kode email"
  (kode 6 digit via OTP Supabase), dan tautan kecil "Masuk dengan kata sandi" untuk akun
  yang punya sandi (akun admin awal). Tidak ada pendaftaran dengan kata sandi.
- Ganti email di halaman Akun: isi email baru -> kode dikirim ke email baru ->
  masukkan kode -> email berganti.

## Bukan sasaran

- Tidak mengubah alur offline, sinkron, pemindai QR, atau logika dashboard yang ada,
  selain tampilannya.
- Tidak membatasi domain email (bukan hanya `@uimsya.ac.id`).
- Tidak ada pendaftaran dengan kata sandi (masuk dengan sandi tetap ada untuk admin awal).

## Anti-sasaran (gagal walau "jalan")

- service_role key sampai ke browser atau ke repo.
- Pengguna biasa bisa menaikkan perannya sendiri atau memanggil fungsi admin.
- Tampilan desktop hanya versi HP yang diperlebar.
- Admin terkunci keluar dari aplikasi (misalnya menonaktifkan atau menurunkan peran dirinya sendiri).

## Batasan

- Supabase free plan, project `kiktifnoqutfujtngvmz`. Frontend React 19 + Vite, tanpa
  library UI tambahan; ikon `lucide-react`, font Plus Jakarta Sans, warna hijau UIMSYA
  (`#0a5029`) tetap menjadi identitas.
- Email bawaan Supabase hanya mengirim ke anggota tim project dan dibatasi beberapa per jam.
  Kode OTP untuk pengguna lain butuh SMTP sendiri (Resend gratis atau Gmail). Setup oleh pemilik.
- Login Google butuh OAuth Client di Google Cloud Console. Setup oleh pemilik.
- Edge Function di-deploy lewat dashboard Supabase (Via editor), bukan CLI.

## Pendekatan yang dipertimbangkan

1. **Edge Function `kelola-pengguna` (dipilih).** Memegang service_role di server Supabase,
   memeriksa bahwa pemanggil admin. Resmi, aman, bisa membuat akun tanpa sandi dan
   menonaktifkan akun. Satu bagian kode tinggal di Supabase; salinannya disimpan di repo.
2. Fungsi SQL yang menulis langsung ke `auth.users`. Ditolak: memakai tabel internal Supabase
   yang bisa berubah tanpa pemberitahuan.
3. Admin mendaftarkan petugas dari browsernya sendiri. Ditolak: konfirmasi email harus
   dimatikan untuk semua orang, kena rate limit, tidak bisa menonaktifkan akun.

Pemilik memilih pendekatan 1, ditambah login Google dan email asli (domain bebas).

## Keputusan pemilik

- Admin membuat akun petugas langsung (bukan petugas daftar sendiri).
- Edge Function sebagai jalur admin.
- Login Google; nama dari akun Google.
- Email wajib asli dan terbukti (Google atau kode email), domain bebas.
- Ganti email admin memakai kode ke email baru.
- Admin awal memakai email acak + kata sandi, lalu admin mengganti email sendiri.

## Rancangan

### Akun dan login

- Admin menambah akun: Edge Function memanggil `auth.admin.createUser({ email,
  email_confirm: true, user_metadata: { nama } })` lalu mengisi `profil.peran`.
  Pemilik akun masuk dengan Google (Supabase menautkan identitas Google ke akun yang
  emailnya sama) atau dengan kode email.
- Siapa pun yang masuk pertama kali dengan Google/kode email tanpa didaftarkan admin
  mendapat peran `mahasiswa` (pelapor), seperti sekarang.
- Trigger `buat_profil` diperbarui: nama = `nama` -> `full_name` -> `name` -> bagian
  email sebelum `@`. File migrasi baru `supabase/migrasi_2026_12_05.sql`.
- Ganti email: `supabase.auth.updateUser({ email })`, lalu
  `supabase.auth.verifyOtp({ email: baru, token, type: 'email_change' })`.
  Syarat di Supabase: **Secure email change** dimatikan (kode hanya ke email baru) dan
  template "Change Email Address" memuat `{{ .Token }}`. Berlaku untuk semua peran, bukan hanya admin.
- Admin pertama (keputusan pemilik): akun dengan email acak + kata sandi, dibuat lewat
  Supabase **Authentication > Add user** (Auto Confirm), lalu dijadikan admin dengan satu
  baris SQL. Setelah masuk, admin mengganti email ke email aslinya lewat kode verifikasi.
  Email acak ini satu-satunya pengecualian aturan "email asli".

### Edge Function `kelola-pengguna`

- Sumber: `supabase/functions/kelola-pengguna/index.ts`.
- Memverifikasi JWT pemanggil, membaca `profil.peran`, menolak bila bukan `admin`.
- Aksi: `daftar`, `tambah`, `ubah_peran`, `nonaktifkan`, `aktifkan`.
- Menolak admin menurunkan peran atau menonaktifkan dirinya sendiri.
- Secret `SUPABASE_SERVICE_ROLE_KEY` dibaca dari env bawaan Edge Function.

### Hapus mode demo

- Hapus `src/demo.js`, `masukModeDemo`/`keluarModeDemo`, `MODE_DEMO`, `masukDemo`, dan
  semua cabang demo di halaman. `src/dataContoh.js` tetap dipakai skrip `data-awal`/`qr`.
- Tanpa `.env`, aplikasi menampilkan pesan konfigurasi, bukan mode demo.

### Tampilan

- Sistem desain di `styles.css`: token warna (hijau UIMSYA sebagai warna utama, netral
  abu-abu dingin, warna status), skala spasi dan tipografi, radius, bayangan halus.
- Desktop: sidebar 260px tetap, bisa diciutkan; bilah atas; konten maksimum ~1400px.
  Dashboard memakai grid 12 kolom. Daftar (laporan, pengguna, data kampus) memakai tabel
  dengan pencarian, filter, dan tombol aksi per baris.
- Halaman masuk desktop: dua kolom, kiri identitas kampus, kanan formulir.
- HP: menu bawah tetap; tabel berubah menjadi daftar kartu.

### Hak akses halaman admin (keputusan builder)

- **Pengguna**: hanya `admin`.
- **Data kampus**: `pengelola` dan `admin` (sesuai RLS yang sudah ada).
- Akun dinonaktifkan, bukan dihapus, agar riwayat inspeksi/laporan tetap utuh.

## Diserahkan ke builder

- Detail visual (nuansa warna, ikon per menu, susunan kartu dashboard).
- Bentuk dialog tambah/ubah data, validasi formulir, pesan galat dalam bahasa Indonesia.
- Cara halaman admin di-cache untuk offline (data kampus boleh hanya online).

## Langkah setup oleh pemilik (dipandu setelah kode siap)

1. Jalankan `supabase/migrasi_2026_12_05.sql` di SQL Editor.
2. Deploy Edge Function `kelola-pengguna` lewat dashboard.
3. Aktifkan provider Google (Client ID + Secret dari Google Cloud Console).
4. Pasang SMTP (Resend/Gmail), matikan Secure email change, sesuaikan template email.
5. Buat akun admin awal (email acak + sandi, Auto Confirm), jalankan SQL penjadian admin,
   masuk, lalu ganti email ke email asli.
