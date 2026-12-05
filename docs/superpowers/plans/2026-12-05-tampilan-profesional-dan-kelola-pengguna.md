# Tampilan Profesional + Kelola Pengguna — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hapus mode demo, tambah login Google/kode email/sandi, halaman admin Pengguna dan Data kampus, ganti email dengan kode, dan tampilan desktop profesional.

**Architecture:** Frontend React tetap satu SPA. Logika murni (menu per peran, aturan admin, penerjemah galat) dipisah ke modul kecil yang diuji Vitest. Operasi admin atas akun lewat Edge Function `kelola-pengguna` (Deno) yang memakai service_role di server; aturan izinnya ada di modul JS murni yang dipakai bersama fungsi dan tes.

**Tech Stack:** React 19, Vite 8, Supabase JS 2, Dexie, lucide-react, Vitest (baru, dev), Deno Edge Function.

**Spec:** `docs/superpowers/specs/2026-12-05-tampilan-profesional-dan-kelola-pengguna-design.md`

## Global Constraints

- Tidak ada service_role key di `src/`, `.env`, atau repo. Hanya env bawaan Edge Function.
- Teks antarmuka bahasa Indonesia. Warna utama hijau UIMSYA `#0a5029`, font Plus Jakarta Sans.
- Tidak menambah library UI. Dependensi baru hanya `vitest` (dev).
- Breakpoint desktop `min-width: 1024px`. Sidebar 260px. Konten maksimum 1400px.
- Peran: `mahasiswa, dosen, staf, petugas, pengelola, admin`. STAF = petugas/pengelola/admin. PENGELOLA = pengelola/admin.
- Halaman Pengguna hanya `admin`. Halaman Data kampus `pengelola` dan `admin`.
- Akun dinonaktifkan, tidak dihapus.
- Dev server port 9999 (`vite.config.js` sudah diatur).

## Review Focus

1. Admin menurunkan peran / menonaktifkan dirinya sendiri → ditolak dengan pesan jelas (tes di Task 5).
2. Non-admin memanggil Edge Function langsung → 403 (tes di Task 5).
3. Kode OTP salah / kedaluwarsa saat masuk atau ganti email → pesan Indonesia, form tidak reset (tes `terjemahGalat` di Task 2).
4. Tambah akun dengan email yang sudah terdaftar → pesan "Email sudah terdaftar", bukan galat mentah (tes di Task 5).
5. Layar 1024–1280px: sidebar + tabel tidak meluap horizontal (cek manual di Task 3 dan 7).

---

### Task 1: Hapus mode demo + pasang Vitest

**Files:**
- Delete: `src/demo.js`
- Modify: `src/supabase.js`, `src/auth.js`, `src/db.js`, `src/data.js`, `src/sinkron.js`, `src/App.jsx`, `src/components/StatusSinkron.jsx`, `src/pages/{Dashboard,Inspeksi,Lapor,Masuk,Pengaturan}.jsx`, `package.json`, `README.md`

**Interfaces:**
- Produces: `src/supabase.js` mengekspor `ADA_SERVER: boolean` dan `supabase` (client, atau `null` bila `.env` kosong). `MODE_DEMO`, `masukModeDemo`, `keluarModeDemo`, `masukDemo`, `isiDataDemo` tidak ada lagi.
- Produces: `App.jsx` menampilkan komponen `KonfigurasiKurang` (pesan "Aplikasi belum dihubungkan ke server") bila `!ADA_SERVER`.

- [ ] **Step 1:** `npm i -D vitest`, tambah script `"test": "vitest run"`.
- [ ] **Step 2:** Hapus semua cabang `MODE_DEMO` (daftar dari `grep -rn MODE_DEMO src`), hapus `src/demo.js`. Nama DB Dexie tetap `sampah_kampus`.
- [ ] **Step 3:** Verifikasi: `grep -rnE "MODE_DEMO|demo" src` → hanya komentar tak relevan atau kosong; `npm run build` → sukses.
- [ ] **Step 4:** Commit `Hapus mode demo`.

### Task 2: Login Google, kode email, sandi + nama dari Google

**Files:**
- Create: `src/galat.js`, `src/galat.test.js`, `supabase/migrasi_2026_12_05.sql`
- Modify: `src/auth.js`, `src/pages/Masuk.jsx`

**Interfaces:**
- Produces (`src/auth.js`): `masukGoogle(): Promise<void>` (`signInWithOAuth({ provider:'google', options:{ redirectTo: location.origin } })`), `kirimKode(email: string)` (`signInWithOtp({ email, options:{ shouldCreateUser:true } })`), `verifikasiKode(email, token)` (`verifyOtp({ email, token, type:'email' })`), `masukSandi(email, sandi)`, `mintaGantiEmail(baru)`, `konfirmasiGantiEmail(baru, token)` (`verifyOtp({ email: baru, token, type:'email_change' })`). Semua mengembalikan `{ error }` dari Supabase.
- Produces (`src/galat.js`): `terjemahGalat(pesan: string): string`.

- [ ] **Step 1: Tes gagal** `src/galat.test.js`:
```js
expect(terjemahGalat('Invalid login credentials')).toBe('Email atau kata sandi salah.');
expect(terjemahGalat('Token has expired or is invalid')).toBe('Kode salah atau sudah kedaluwarsa. Minta kode baru.');
expect(terjemahGalat('A user with this email address has already been registered')).toBe('Email sudah terdaftar.');
expect(terjemahGalat('Email rate limit exceeded')).toBe('Terlalu banyak permintaan email. Coba lagi beberapa menit lagi.');
expect(terjemahGalat('Pesan lain')).toBe('Pesan lain');
```
- [ ] **Step 2:** `npm test` → FAIL (modul tidak ada).
- [ ] **Step 3:** Implementasi `terjemahGalat`; ganti fungsi `terjemah` lama di `Masuk.jsx`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `Masuk.jsx`: tombol utama "Masuk dengan Google"; form email → "Kirim kode" → input 6 digit → "Masuk"; tautan "Masuk dengan kata sandi" membuka form email+sandi. Tanpa tab Daftar. Desktop dua kolom (kiri identitas kampus, kanan form).
- [ ] **Step 6:** Migrasi SQL: `create or replace function public.buat_profil()` dengan nama `coalesce(meta->>'nama', meta->>'full_name', meta->>'name', split_part(new.email,'@',1))`; plus blok komentar berisi SQL penjadian admin:
```sql
update profil set peran = 'admin' where id = (select id from auth.users where email = 'admin@gmail.com');
```
- [ ] **Step 7:** `npm run build` sukses; masuk dengan sandi admin di http://localhost:9999 berhasil (setelah pemilik membuat akun). Commit `Login Google, kode email, dan sandi`.

### Task 3: Sistem desain + kerangka desktop

**Files:**
- Create: `src/menu.js`, `src/menu.test.js`, `src/components/Kerangka.jsx`
- Modify: `src/App.jsx`, `src/styles.css`

**Interfaces:**
- Produces (`src/menu.js`): `menuUntuk(peran: string): Array<{ grup: string, item: Array<{ ke: string, label: string, ikon: string }> }>`. Grup: `Utama` (Beranda `/`, Laporan `/laporan`, Lapor `/lapor` atau Inspeksi `/inspeksi` untuk STAF, Info `/info`), `Lapangan` (STAF: Timbulan `/timbulan`, Survei `/survei`), `Pengelolaan` (PENGELOLA: Dashboard `/dashboard`, Data kampus `/data`; admin juga Pengguna `/pengguna`), `Akun` (Pengaturan `/pengaturan`). `ikon` = nama ikon lucide.
- Produces (`Kerangka.jsx`): `<Kerangka profil setProfil>` merender sidebar (desktop), bilah atas (judul halaman dari menu, `StatusSinkron`, menu akun), menu bawah (HP, maksimal 5 item: 4 pertama dari menu + Akun).

- [ ] **Step 1: Tes gagal** `src/menu.test.js`:
```js
const ke = (p) => menuUntuk(p).flatMap((g) => g.item.map((i) => i.ke));
expect(ke('mahasiswa')).toEqual(['/', '/laporan', '/lapor', '/info', '/pengaturan']);
expect(ke('petugas')).toEqual(['/', '/laporan', '/inspeksi', '/info', '/timbulan', '/survei', '/pengaturan']);
expect(ke('pengelola')).toContain('/data');
expect(ke('pengelola')).not.toContain('/pengguna');
expect(ke('admin')).toContain('/pengguna');
```
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implementasi. **Step 4:** PASS.
- [ ] **Step 5:** `styles.css`: token di `:root` (`--hijau-900:#0a5029` dst., netral, status sukses/peringatan/bahaya, `--radius`, `--bayangan-1/2`, skala spasi 4px). Kelas umum: `.kartu`, `.tombol*`, `.tabel`, `.lencana-status`, `.grid-12`. Media query 1024px untuk sidebar.
- [ ] **Step 6:** `App.jsx` memakai `Kerangka`; route `/data` dan `/pengguna` (placeholder sampai Task 6/7).
- [ ] **Step 7:** Cek manual di 1280px, 1024px, 390px: tidak ada scroll horizontal. Commit `Kerangka desktop dan sistem desain`.

### Task 4: Rapikan halaman yang ada untuk desktop

**Files:**
- Create: `src/components/Tabel.jsx`
- Modify: `src/pages/{Beranda,Dashboard,Laporan,Inspeksi,Lapor,Timbulan,Survei,Pengaturan}.jsx`, `src/styles.css`

**Interfaces:**
- Produces (`Tabel.jsx`): `<Tabel kolom={[{ kunci, label, render? }]} baris={[]} cari={string?} kosong={node} />`. Di bawah 1024px tiap baris tampil sebagai kartu.

- [ ] **Step 1:** Beranda: grid kartu ringkasan + aksi cepat. Dashboard: baris 4 kartu angka, grafik berdampingan (grid-12), peta lebar penuh. Laporan: `Tabel` dengan filter status + pencarian. Form (Inspeksi, Lapor, Timbulan, Survei, Pengaturan): kartu maksimum 720px, label di atas input.
- [ ] **Step 2:** `npm run build` sukses; cek manual tiap halaman di 1280px dan 390px. Commit `Tampilan desktop halaman utama`.

### Task 5: Edge Function `kelola-pengguna`

**Files:**
- Create: `supabase/functions/kelola-pengguna/aturan.js`, `supabase/functions/kelola-pengguna/aturan.test.js`, `supabase/functions/kelola-pengguna/index.ts`

**Interfaces:**
- Produces (`aturan.js`): `periksa({ peranPemanggil, idPemanggil, aksi, data }): { ok: true } | { ok: false, status: number, pesan: string }`. Aksi: `daftar | tambah | ubah_peran | nonaktifkan | aktifkan`. `data`: `{ id?, email?, nama?, peran? }`.
- Produces (HTTP): `POST /functions/v1/kelola-pengguna` body `{ aksi, ...data }`, header `Authorization: Bearer <jwt pengguna>`. Respon `daftar`: `{ pengguna: [{ id, email, nama, peran, penyedia: string[], terakhir_masuk, aktif }] }`; aksi lain: `{ ok: true }`; galat: `{ pesan }` dengan status 400/403/409.

- [ ] **Step 1: Tes gagal** `aturan.test.js`:
```js
expect(periksa({ peranPemanggil: 'pengelola', aksi: 'daftar' })).toEqual({ ok: false, status: 403, pesan: 'Hanya admin yang boleh mengelola pengguna.' });
expect(periksa({ peranPemanggil: 'admin', idPemanggil: 'a', aksi: 'nonaktifkan', data: { id: 'a' } }).status).toBe(400);
expect(periksa({ peranPemanggil: 'admin', idPemanggil: 'a', aksi: 'ubah_peran', data: { id: 'a', peran: 'petugas' } }).status).toBe(400);
expect(periksa({ peranPemanggil: 'admin', idPemanggil: 'a', aksi: 'tambah', data: { email: 'bukan-email', nama: 'X', peran: 'petugas' } }).status).toBe(400);
expect(periksa({ peranPemanggil: 'admin', idPemanggil: 'a', aksi: 'tambah', data: { email: 'p@x.id', nama: 'X', peran: 'raja' } }).status).toBe(400);
expect(periksa({ peranPemanggil: 'admin', idPemanggil: 'a', aksi: 'tambah', data: { email: 'p@x.id', nama: 'X', peran: 'petugas' } })).toEqual({ ok: true });
```
- [ ] **Step 2:** FAIL. **Step 3:** implementasi `aturan.js`. **Step 4:** PASS.
- [ ] **Step 5:** `index.ts`: CORS (`OPTIONS`), baca JWT → `auth.getUser`, ambil `profil.peran` pakai service client, `periksa(...)`, lalu: `daftar` = `auth.admin.listUsers({ perPage: 1000 })` digabung `profil`; `tambah` = `auth.admin.createUser({ email, email_confirm: true, user_metadata: { nama } })` lalu `update profil set peran, nama`; galat "already been registered" → 409 `Email sudah terdaftar.`; `ubah_peran` = update `profil.peran`; `nonaktifkan` = `updateUserById(id, { ban_duration: '876000h' })`; `aktifkan` = `ban_duration: 'none'`. `aktif` = `!banned_until || banned_until < now`.
- [ ] **Step 6:** Commit `Edge Function kelola-pengguna`.

### Task 6: Halaman Pengguna (admin)

**Files:**
- Create: `src/pengguna.js`, `src/pages/Pengguna.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: HTTP Task 5; `Tabel` Task 4.
- Produces (`src/pengguna.js`): `panggilAdmin(aksi: string, data?: object): Promise<any>` via `supabase.functions.invoke('kelola-pengguna', { body: { aksi, ...data } })`, melempar `Error(pesan)` berbahasa Indonesia.

- [ ] **Step 1:** `Pengguna.jsx`: `Tabel` (nama, email, peran sebagai select, cara masuk, terakhir masuk, status, aksi nonaktifkan/aktifkan); tombol "Tambah pengguna" membuka dialog (email, nama, peran default `petugas`); filter peran + cari. Baris milik admin sendiri: select peran dan tombol nonaktifkan disabled.
- [ ] **Step 2:** Uji manual setelah fungsi di-deploy: tambah petugas, ubah peran, nonaktifkan, aktifkan; email ganda → "Email sudah terdaftar.". Commit `Halaman Pengguna`.

### Task 7: Halaman Data kampus (pengelola/admin)

**Files:**
- Create: `src/dataKampus.js`, `src/pages/DataKampus.jsx`
- Modify: `src/App.jsx`, `src/sinkron.js` (unduh ulang data rujukan setelah simpan)

**Interfaces:**
- Produces (`src/dataKampus.js`): `TABEL_KAMPUS = ['lokasi','tempat_sampah','jadwal_angkut','pengumuman']`; `muat(tabel)`, `simpan(tabel, baris)` (upsert), `hapus(tabel, id)` (set `deleted_at = now()`). Semua langsung ke Supabase (hanya online), lalu perbarui Dexie.

- [ ] **Step 1:** `DataKampus.jsx`: tab Lokasi / Tempat sampah / Jadwal angkut / Pengumuman; tiap tab `Tabel` + dialog tambah/ubah dengan field sesuai kolom tabel di `skema_database_kampus.sql` (enum pakai `LABEL` di `konstanta.js`); konfirmasi sebelum hapus; offline → tombol nonaktif + pesan "Butuh internet".
- [ ] **Step 2:** Uji manual: tambah lokasi, tambah tempat sampah di lokasi itu, kode QR terlihat di Inspeksi setelah sinkron; hapus → hilang dari daftar. Cek 1024px tidak meluap. Commit `Halaman Data kampus`.

### Task 8: Ganti email dengan kode + dokumentasi setup

**Files:**
- Modify: `src/pages/Pengaturan.jsx`, `README.md`

**Interfaces:**
- Consumes: `mintaGantiEmail`, `konfirmasiGantiEmail`, `terjemahGalat` (Task 2).

- [ ] **Step 1:** Kartu "Email akun": email sekarang → input email baru → "Kirim kode" → input 6 digit → "Ganti email" → sukses memperbarui profil lokal dan menampilkan email baru.
- [ ] **Step 2:** README: ganti bagian mode demo dengan langkah setup (migrasi SQL, deploy Edge Function via dashboard, provider Google + redirect URL `http://localhost:9999` dan URL produksi, SMTP, matikan Secure email change, template "Change Email Address" dan "Magic Link" memuat `{{ .Token }}`, buat admin awal).
- [ ] **Step 3:** `npm test` dan `npm run build` sukses. Commit `Ganti email dengan kode dan panduan setup`.
