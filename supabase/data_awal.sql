-- Data awal contoh (hasil scripts/buat-data-awal.js). Ganti dengan data UIMSYA yang sebenarnya.
-- Jalankan SETELAH skema_database_kampus.sql dan keamanan_rls.sql.

insert into zona (id, nama, tipe, induk_id) values
  ('11111111-1111-4111-8111-111111111111', 'Kampus UIMSYA', 'kampus', null)
on conflict (id) do nothing;

insert into zona (id, nama, tipe, induk_id) values
  ('11111111-1111-4111-8111-111111111112', 'Area Akademik', 'area', '11111111-1111-4111-8111-111111111111'),
  ('11111111-1111-4111-8111-111111111113', 'Area Umum', 'area', '11111111-1111-4111-8111-111111111111')
on conflict (id) do nothing;

insert into lokasi (id, kode, nama, jenis, zona_id, latitude, longitude, jumlah_pengguna) values
  ('22222222-2222-4222-8222-222222222201', 'KANTIN-01', 'Kantin Utama', 'kantin', '11111111-1111-4111-8111-111111111113', -7.1696, 112.4006, 150),
  ('22222222-2222-4222-8222-222222222202', 'GDG-A', 'Gedung Kuliah A', 'gedung_kuliah', '11111111-1111-4111-8111-111111111112', -7.169, 112.3996, 300),
  ('22222222-2222-4222-8222-222222222203', 'GDG-B', 'Gedung Kuliah B', 'gedung_kuliah', '11111111-1111-4111-8111-111111111112', -7.1686, 112.4002, 250),
  ('22222222-2222-4222-8222-222222222204', 'PERPUS', 'Perpustakaan', 'perpustakaan', '11111111-1111-4111-8111-111111111112', -7.1698, 112.399, 120),
  ('22222222-2222-4222-8222-222222222205', 'REKTORAT', 'Gedung Rektorat', 'kantor', '11111111-1111-4111-8111-111111111113', -7.1706, 112.4, 60),
  ('22222222-2222-4222-8222-222222222206', 'MASJID', 'Masjid Kampus', 'masjid', '11111111-1111-4111-8111-111111111113', -7.171, 112.401, 200),
  ('22222222-2222-4222-8222-222222222207', 'ASRAMA-PA', 'Asrama Putra', 'asrama', '11111111-1111-4111-8111-111111111113', -7.1716, 112.3992, 180),
  ('22222222-2222-4222-8222-222222222208', 'TAMAN', 'Taman Tengah', 'taman', '11111111-1111-4111-8111-111111111113', -7.17, 112.4, 80)
on conflict (id) do nothing;

insert into tempat_sampah (id, kode_qr, lokasi_id, jenis, kategori, berlabel, kapasitas_liter) values
  ('33333333-3333-4333-8333-000000000001', 'KAMPUS-KANTIN-01-001', '22222222-2222-4222-8222-222222222201', 'terpilah', 'organik', true, 120),
  ('33333333-3333-4333-8333-000000000002', 'KAMPUS-KANTIN-01-002', '22222222-2222-4222-8222-222222222201', 'terpilah', 'anorganik', true, 120),
  ('33333333-3333-4333-8333-000000000003', 'KAMPUS-KANTIN-01-003', '22222222-2222-4222-8222-222222222201', 'terpilah', 'residu', true, 120),
  ('33333333-3333-4333-8333-000000000004', 'KAMPUS-GDG-A-001', '22222222-2222-4222-8222-222222222202', 'terbuka', null, false, 60),
  ('33333333-3333-4333-8333-000000000005', 'KAMPUS-GDG-A-002', '22222222-2222-4222-8222-222222222202', 'terpilah', 'kertas', true, 120),
  ('33333333-3333-4333-8333-000000000006', 'KAMPUS-GDG-B-001', '22222222-2222-4222-8222-222222222203', 'tertutup', null, false, 120),
  ('33333333-3333-4333-8333-000000000007', 'KAMPUS-GDG-B-002', '22222222-2222-4222-8222-222222222203', 'terpilah', 'plastik', false, 120),
  ('33333333-3333-4333-8333-000000000008', 'KAMPUS-PERPUS-001', '22222222-2222-4222-8222-222222222204', 'terpilah', 'kertas', true, 120),
  ('33333333-3333-4333-8333-000000000009', 'KAMPUS-REKTORAT-001', '22222222-2222-4222-8222-222222222205', 'tertutup', null, true, 120),
  ('33333333-3333-4333-8333-000000000010', 'KAMPUS-MASJID-001', '22222222-2222-4222-8222-222222222206', 'terbuka', null, false, 60),
  ('33333333-3333-4333-8333-000000000011', 'KAMPUS-MASJID-002', '22222222-2222-4222-8222-222222222206', 'terpilah', 'organik', true, 120),
  ('33333333-3333-4333-8333-000000000012', 'KAMPUS-ASRAMA-PA-001', '22222222-2222-4222-8222-222222222207', 'terbuka', null, false, 60),
  ('33333333-3333-4333-8333-000000000013', 'KAMPUS-ASRAMA-PA-002', '22222222-2222-4222-8222-222222222207', 'terbuka', null, false, 60),
  ('33333333-3333-4333-8333-000000000014', 'KAMPUS-TAMAN-001', '22222222-2222-4222-8222-222222222208', 'terpilah', 'organik', true, 120),
  ('33333333-3333-4333-8333-000000000015', 'KAMPUS-TAMAN-002', '22222222-2222-4222-8222-222222222208', 'terpilah', 'anorganik', true, 120)
on conflict (id) do nothing;

insert into jadwal_angkut (id, zona_id, lokasi_id, hari, jam, keterangan) values
  ('44444444-4444-4444-8444-000000000001', '11111111-1111-4111-8111-111111111112', null, 1, '07:00', 'Pengangkutan area akademik'),
  ('44444444-4444-4444-8444-000000000002', '11111111-1111-4111-8111-111111111112', null, 4, '07:00', 'Pengangkutan area akademik'),
  ('44444444-4444-4444-8444-000000000003', '11111111-1111-4111-8111-111111111113', null, 2, '06:30', 'Pengangkutan kantin & asrama'),
  ('44444444-4444-4444-8444-000000000004', '11111111-1111-4111-8111-111111111113', null, 5, '06:30', 'Pengangkutan kantin & asrama')
on conflict (id) do nothing;

insert into pengumuman (id, judul, isi) values
  ('55555555-5555-4555-8555-000000000001', 'Selamat datang!', 'Pindai QR di tempat sampah untuk melapor bila penuh, rusak, atau sampah berserakan.')
on conflict (id) do nothing;
