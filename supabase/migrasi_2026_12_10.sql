-- =====================================================================
-- Migrasi 2026-12-10: foto laporan, laporan ditolak, catatan tindak lanjut,
-- dan posisi pemasangan stiker QR pada tempat sampah.
-- Jalankan sekali di Supabase > SQL Editor > Run (aman dijalankan ulang).
-- =====================================================================

-- ---------- Status laporan baru: ditolak (mis. laporan ganda / tidak valid) ----------
alter type status_laporan add value if not exists 'ditolak';

-- ---------- Kolom baru ----------
-- Jalur file foto di bucket "foto-laporan", mis. "<id pelapor>/<id laporan>.jpg".
alter table laporan add column if not exists foto_url text;
-- Catatan dari pengelola saat memproses / menyelesaikan / menolak laporan.
alter table laporan add column if not exists catatan_petugas text;
-- Keterangan posisi tempat sampah / stiker QR, mis. "Samping tangga lantai 2".
alter table tempat_sampah add column if not exists posisi text;

-- ---------- Laporan: pengelola hanya boleh mengubah, tidak memindahkan pemilik ----------
drop policy if exists ubah_laporan on laporan;
create policy ubah_laporan on laporan for update
  using (public.saya_pengelola()) with check (public.saya_pengelola());

-- ---------- Penyimpanan foto laporan (bucket privat) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-laporan', 'foto-laporan', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Unggah hanya ke folder milik sendiri: "<auth.uid()>/..."
drop policy if exists foto_laporan_unggah on storage.objects;
create policy foto_laporan_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'foto-laporan' and (storage.foldername(name))[1] = auth.uid()::text);

-- Lihat foto sendiri, atau semua foto bila petugas / pengelola / admin.
drop policy if exists foto_laporan_baca on storage.objects;
create policy foto_laporan_baca on storage.objects for select to authenticated
  using (bucket_id = 'foto-laporan'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.saya_staf()));

-- Hapus foto hanya oleh pengelola / admin.
drop policy if exists foto_laporan_hapus on storage.objects;
create policy foto_laporan_hapus on storage.objects for delete to authenticated
  using (bucket_id = 'foto-laporan' and public.saya_pengelola());
