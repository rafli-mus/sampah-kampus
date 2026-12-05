import { describe, it, expect } from 'vitest';
import { siapkanBaris, TABEL_KAMPUS } from './dataKampus';

describe('siapkanBaris', () => {
  it('daftar tabel yang dikelola', () => {
    expect(TABEL_KAMPUS).toEqual(['lokasi', 'tempat_sampah', 'jadwal_angkut', 'pengumuman']);
  });
  it('mengubah angka dan mengosongkan isian kosong menjadi null', () => {
    expect(siapkanBaris('lokasi', { kode: ' kantin-01 ', nama: ' Kantin ', jenis: 'kantin', zona_id: '', latitude: '-8.4', longitude: '', jumlah_pengguna: '120' }))
      .toEqual({ kode: 'KANTIN-01', nama: 'Kantin', jenis: 'kantin', zona_id: null, latitude: -8.4, longitude: null, jumlah_pengguna: 120 });
  });
  it('kode QR huruf besar, kategori kosong jadi null, berlabel boolean', () => {
    expect(siapkanBaris('tempat_sampah', { kode_qr: 'kampus-a-1', lokasi_id: 'L1', jenis: 'terbuka', kategori: '', berlabel: true, kapasitas_liter: '' }))
      .toEqual({ kode_qr: 'KAMPUS-A-1', lokasi_id: 'L1', jenis: 'terbuka', kategori: null, berlabel: true, kapasitas_liter: null });
  });
  it('hari jadwal menjadi angka', () => {
    expect(siapkanBaris('jadwal_angkut', { hari: '3', jam: '07:00', lokasi_id: '', zona_id: '', keterangan: ' Angkut pagi ' }))
      .toEqual({ hari: 3, jam: '07:00', lokasi_id: null, zona_id: null, keterangan: 'Angkut pagi' });
  });
  it('mempertahankan id saat mengubah', () => {
    expect(siapkanBaris('pengumuman', { id: 'x', judul: 'A', isi: 'B' })).toEqual({ id: 'x', judul: 'A', isi: 'B' });
  });
});
