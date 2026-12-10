import { describe, it, expect } from 'vitest';
import { menuUntuk } from './menu';

const ke = (p) => menuUntuk(p).flatMap((g) => g.item.map((i) => i.ke));

describe('menuUntuk', () => {
  it('mahasiswa hanya melapor dan melihat info', () => {
    expect(ke('mahasiswa')).toEqual(['/', '/laporan', '/lapor', '/info', '/pengaturan']);
  });
  it('petugas mendapat menu lapangan', () => {
    expect(ke('petugas')).toEqual(['/', '/laporan', '/inspeksi', '/info', '/timbulan', '/survei', '/pengaturan']);
  });
  it('pengelola bisa mengelola data kampus tapi bukan pengguna', () => {
    expect(ke('pengelola')).toContain('/data');
    expect(ke('pengelola')).toContain('/dashboard');
    expect(ke('pengelola')).toContain('/qr');
    expect(ke('pengelola').indexOf('/qr')).toBe(ke('pengelola').indexOf('/data') + 1);
    expect(ke('pengelola')).not.toContain('/pengguna');
  });
  it('petugas tidak mendapat menu QR', () => {
    expect(ke('petugas')).not.toContain('/qr');
  });
  it('admin bisa mengelola pengguna', () => {
    expect(ke('admin')).toContain('/pengguna');
  });
  it('tiap item punya label dan ikon', () => {
    for (const i of menuUntuk('admin').flatMap((g) => g.item)) {
      expect(i.label).toBeTruthy();
      expect(i.ikon).toBeTruthy();
    }
  });
});
