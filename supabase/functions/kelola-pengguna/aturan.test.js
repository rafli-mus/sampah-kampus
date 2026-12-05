import { describe, it, expect } from 'vitest';
import { periksa } from './aturan.js';

const admin = { peranPemanggil: 'admin', idPemanggil: 'a' };

describe('periksa (izin kelola pengguna)', () => {
  it('menolak selain admin', () => {
    expect(periksa({ peranPemanggil: 'pengelola', aksi: 'daftar' }))
      .toEqual({ ok: false, status: 403, pesan: 'Hanya admin yang boleh mengelola pengguna.' });
  });
  it('menolak admin menonaktifkan dirinya sendiri', () => {
    expect(periksa({ ...admin, aksi: 'nonaktifkan', data: { id: 'a' } }).status).toBe(400);
  });
  it('menolak admin mengubah perannya sendiri', () => {
    expect(periksa({ ...admin, aksi: 'ubah_peran', data: { id: 'a', peran: 'petugas' } }).status).toBe(400);
  });
  it('menolak email tidak valid', () => {
    expect(periksa({ ...admin, aksi: 'tambah', data: { email: 'bukan-email', nama: 'X', peran: 'petugas' } }).status).toBe(400);
  });
  it('menolak peran tidak dikenal', () => {
    expect(periksa({ ...admin, aksi: 'tambah', data: { email: 'p@x.id', nama: 'X', peran: 'raja' } }).status).toBe(400);
  });
  it('menolak aksi tidak dikenal', () => {
    expect(periksa({ ...admin, aksi: 'hapus_semua' }).status).toBe(400);
  });
  it('menolak tambah tanpa nama', () => {
    expect(periksa({ ...admin, aksi: 'tambah', data: { email: 'p@x.id', nama: '  ', peran: 'petugas' } }).status).toBe(400);
  });
  it('mengizinkan admin menambah petugas', () => {
    expect(periksa({ ...admin, aksi: 'tambah', data: { email: 'p@x.id', nama: 'X', peran: 'petugas' } })).toEqual({ ok: true });
  });
  it('mengizinkan admin mengubah peran orang lain', () => {
    expect(periksa({ ...admin, aksi: 'ubah_peran', data: { id: 'b', peran: 'pengelola' } })).toEqual({ ok: true });
  });
});
