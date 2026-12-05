-- =====================================================================
-- Keamanan: Row Level Security (RLS)
-- Jalankan SETELAH skema_database_kampus.sql.
-- Prinsip: mahasiswa/dosen/staf hanya melapor dan melihat laporannya sendiri;
-- petugas mengisi inspeksi, survei, timbulan; pengelola & admin melihat semua.
-- =====================================================================

create or replace function public.peran_saya()
returns peran_pengguna language sql stable security definer set search_path = public as $$
  select peran from public.profil where id = auth.uid();
$$;

create or replace function public.saya_staf()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.peran_saya() in ('petugas','pengelola','admin'), false);
$$;

create or replace function public.saya_pengelola()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.peran_saya() in ('pengelola','admin'), false);
$$;

alter table zona            enable row level security;
alter table profil          enable row level security;
alter table lokasi          enable row level security;
alter table tempat_sampah   enable row level security;
alter table inspeksi        enable row level security;
alter table survei_lokasi   enable row level security;
alter table timbulan_sampah enable row level security;
alter table jadwal_angkut   enable row level security;
alter table laporan         enable row level security;
alter table pengumuman      enable row level security;

-- ---------- Data rujukan: semua yang login boleh membaca, pengelola boleh mengubah ----------
create policy baca_zona       on zona          for select using (auth.uid() is not null);
create policy baca_lokasi     on lokasi        for select using (auth.uid() is not null);
create policy baca_tempat     on tempat_sampah for select using (auth.uid() is not null);
create policy baca_jadwal     on jadwal_angkut for select using (auth.uid() is not null);
create policy baca_pengumuman on pengumuman    for select using (auth.uid() is not null);

create policy kelola_zona       on zona          for all using (public.saya_pengelola()) with check (public.saya_pengelola());
create policy kelola_lokasi     on lokasi        for all using (public.saya_pengelola()) with check (public.saya_pengelola());
create policy kelola_tempat     on tempat_sampah for all using (public.saya_pengelola()) with check (public.saya_pengelola());
create policy kelola_jadwal     on jadwal_angkut for all using (public.saya_pengelola()) with check (public.saya_pengelola());
create policy kelola_pengumuman on pengumuman    for all using (public.saya_pengelola()) with check (public.saya_pengelola());

-- ---------- Profil ----------
-- Baca milik sendiri, atau semua jika staf.
create policy baca_profil on profil for select
  using (id = auth.uid() or public.saya_staf());
-- Pengguna boleh mengubah nama/kontak sendiri; perubahan peran dicegah trigger di bawah.
create policy ubah_profil_sendiri on profil for update
  using (id = auth.uid()) with check (id = auth.uid());
-- Admin boleh mengubah peran siapa pun.
create policy admin_profil on profil for update
  using (public.peran_saya() = 'admin') with check (public.peran_saya() = 'admin');

create or replace function public.cegah_ubah_peran()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() null = dijalankan dari SQL Editor / service role: diizinkan.
  if new.peran is distinct from old.peran
     and auth.uid() is not null
     and public.peran_saya() is distinct from 'admin' then
    raise exception 'Hanya admin yang boleh mengubah peran';
  end if;
  return new;
end;
$$;
create trigger jaga_peran before update on profil
  for each row execute function public.cegah_ubah_peran();

-- ---------- Inspeksi, survei, timbulan: petugas ke atas ----------
create policy staf_baca_inspeksi on inspeksi for select using (public.saya_staf());
create policy staf_tulis_inspeksi on inspeksi for insert
  with check (public.saya_staf() and petugas_id = auth.uid());
create policy staf_ubah_inspeksi on inspeksi for update
  using (public.saya_staf() and (petugas_id = auth.uid() or public.saya_pengelola()));

create policy staf_baca_survei on survei_lokasi for select using (public.saya_staf());
create policy staf_tulis_survei on survei_lokasi for insert
  with check (public.saya_staf() and petugas_id = auth.uid());
create policy staf_ubah_survei on survei_lokasi for update
  using (public.saya_staf() and (petugas_id = auth.uid() or public.saya_pengelola()));

create policy staf_baca_timbulan on timbulan_sampah for select using (public.saya_staf());
create policy staf_tulis_timbulan on timbulan_sampah for insert
  with check (public.saya_staf() and petugas_id = auth.uid());
create policy staf_ubah_timbulan on timbulan_sampah for update
  using (public.saya_staf() and (petugas_id = auth.uid() or public.saya_pengelola()));

-- ---------- Laporan ----------
-- Siapa pun yang login boleh membuat laporan atas namanya sendiri, status harus 'baru'.
create policy buat_laporan on laporan for insert
  with check (pelapor_id = auth.uid() and status = 'baru');
create policy baca_laporan on laporan for select
  using (pelapor_id = auth.uid() or public.saya_staf());
create policy ubah_laporan on laporan for update
  using (public.saya_pengelola());

-- ---------- View mengikuti RLS pemanggil ----------
alter view inspeksi_terbaru      set (security_invoker = true);
alter view survei_lokasi_terbaru set (security_invoker = true);
