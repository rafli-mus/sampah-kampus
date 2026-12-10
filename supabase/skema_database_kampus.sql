-- =====================================================================
-- Skema Database Aplikasi Pengelolaan Sampah Kampus UIMSYA
-- Jalankan seluruh file ini di Supabase > SQL Editor > Run.
-- Urutan: skema_database_kampus.sql -> keamanan_rls.sql -> data_awal.sql
-- =====================================================================


-- ---------- Tipe pilihan tetap (enum) ----------
create type peran_pengguna  as enum ('mahasiswa','dosen','staf','petugas','pengelola','admin');
create type tipe_zona       as enum ('kampus','area','gedung');
create type jenis_lokasi    as enum ('gedung_kuliah','kantor','perpustakaan','kantin','asrama','masjid','taman','lainnya');
create type jenis_tempat    as enum ('terbuka','tertutup','terpilah');
create type kategori_sampah as enum ('organik','anorganik','kertas','plastik','b3','residu');
create type kondisi_tempat  as enum ('baik','rusak','bocor','hilang');
create type jenis_masalah   as enum ('penuh','rusak','berserakan','salah_pilah','lainnya');
create type status_laporan  as enum ('baru','diproses','selesai','ditolak');

-- ---------- Fungsi updated_at otomatis ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Tabel ----------
create table zona (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null,
  tipe        tipe_zona not null default 'area',
  induk_id    uuid references zona(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create table profil (
  id          uuid primary key references auth.users(id) on delete cascade,
  nama        text not null,
  kontak      text,
  peran       peran_pengguna not null default 'mahasiswa',
  zona_id     uuid references zona(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table lokasi (
  id               uuid primary key default gen_random_uuid(),
  kode             text not null unique,
  nama             text not null,
  jenis            jenis_lokasi not null default 'lainnya',
  zona_id          uuid references zona(id),
  latitude         double precision,
  longitude        double precision,
  jumlah_pengguna  integer check (jumlah_pengguna >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz
);

create table tempat_sampah (
  id               uuid primary key default gen_random_uuid(),
  kode_qr          text not null unique,
  lokasi_id        uuid not null references lokasi(id),
  jenis            jenis_tempat not null default 'terbuka',
  kategori         kategori_sampah,           -- null bila tidak terpilah
  berlabel         boolean not null default false,
  kapasitas_liter  integer check (kapasitas_liter > 0),
  posisi           text,                      -- mis. 'Samping tangga lantai 2'
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz
);

create table inspeksi (
  id                  uuid primary key default gen_random_uuid(),
  tempat_sampah_id    uuid not null references tempat_sampah(id),
  petugas_id          uuid not null default auth.uid() references profil(id),
  waktu               timestamptz not null default now(),
  tingkat_isi_persen  integer not null check (tingkat_isi_persen between 0 and 100),
  kondisi             kondisi_tempat not null default 'baik',
  salah_pilah         boolean not null default false,
  catatan             text,
  foto_url            text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  deleted_at          timestamptz
);

create table survei_lokasi (
  id                 uuid primary key default gen_random_uuid(),
  lokasi_id          uuid not null references lokasi(id),
  petugas_id         uuid not null default auth.uid() references profil(id),
  waktu              timestamptz not null default now(),
  ada_tempat_sampah  boolean not null,
  jumlah_unit        integer not null default 0 check (jumlah_unit >= 0),
  terpilah           boolean not null default false,
  berlabel           boolean not null default false,
  catatan            text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz
);

create table timbulan_sampah (
  id          uuid primary key default gen_random_uuid(),
  lokasi_id   uuid not null references lokasi(id),
  petugas_id  uuid not null default auth.uid() references profil(id),
  tanggal     date not null default current_date,
  kategori    kategori_sampah not null,
  berat_kg    numeric(8,2) not null check (berat_kg >= 0 and berat_kg <= 5000),
  catatan     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create table jadwal_angkut (
  id          uuid primary key default gen_random_uuid(),
  zona_id     uuid references zona(id),
  lokasi_id   uuid references lokasi(id),
  hari        smallint not null check (hari between 1 and 7),  -- 1 = Senin
  jam         time not null,
  keterangan  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create table laporan (
  id                uuid primary key default gen_random_uuid(),
  tempat_sampah_id  uuid references tempat_sampah(id),
  lokasi_id         uuid references lokasi(id),
  pelapor_id        uuid not null default auth.uid() references profil(id),
  waktu             timestamptz not null default now(),
  jenis_masalah     jenis_masalah not null,
  catatan           text,
  foto_url          text,                     -- jalur di bucket foto-laporan
  status            status_laporan not null default 'baru',
  catatan_petugas   text,
  ditangani_oleh    uuid references profil(id),
  selesai_pada      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  deleted_at        timestamptz
);

create table pengumuman (
  id          uuid primary key default gen_random_uuid(),
  judul       text not null,
  isi         text not null,
  dibuat_oleh uuid default auth.uid() references profil(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

-- ---------- Indeks ----------
create index on lokasi (zona_id);
create index on tempat_sampah (lokasi_id);
create index on inspeksi (tempat_sampah_id, waktu desc);
create index on survei_lokasi (lokasi_id, waktu desc);
create index on timbulan_sampah (lokasi_id, tanggal);
create index on laporan (status);
create index on laporan (pelapor_id);

-- ---------- Trigger updated_at ----------
do $$
declare t text;
begin
  foreach t in array array['zona','profil','lokasi','tempat_sampah','inspeksi','survei_lokasi',
                           'timbulan_sampah','jadwal_angkut','laporan','pengumuman']
  loop
    execute format('create trigger %I_updated before update on %I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------- View untuk dashboard ----------
create or replace view inspeksi_terbaru as
select distinct on (i.tempat_sampah_id)
  i.id, i.tempat_sampah_id, i.waktu, i.tingkat_isi_persen, i.kondisi, i.salah_pilah,
  t.kode_qr, t.lokasi_id, l.nama as lokasi_nama, l.latitude, l.longitude
from inspeksi i
join tempat_sampah t on t.id = i.tempat_sampah_id
join lokasi l on l.id = t.lokasi_id
where i.deleted_at is null
order by i.tempat_sampah_id, i.waktu desc;

create or replace view survei_lokasi_terbaru as
select distinct on (s.lokasi_id)
  s.id, s.lokasi_id, s.waktu, s.ada_tempat_sampah, s.jumlah_unit, s.terpilah, s.berlabel,
  l.nama as lokasi_nama, l.jenis as lokasi_jenis
from survei_lokasi s
join lokasi l on l.id = s.lokasi_id
where s.deleted_at is null
order by s.lokasi_id, s.waktu desc;

-- ---------- Profil otomatis saat pendaftaran ----------
create or replace function public.buat_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profil (id, nama)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama', new.email));
  return new;
end;
$$;

create trigger saat_user_baru
after insert on auth.users
for each row execute function public.buat_profil();
