import { describe, it, expect } from 'vitest';
import { ukuranKecil, jalurFoto } from './foto';

describe('ukuranKecil', () => {
  it('memperkecil sisi terpanjang menjadi 1280 dengan rasio tetap', () => {
    expect(ukuranKecil(4000, 3000)).toEqual({ lebar: 1280, tinggi: 960 });
    expect(ukuranKecil(3000, 4000)).toEqual({ lebar: 960, tinggi: 1280 });
  });
  it('tidak memperbesar foto kecil', () => {
    expect(ukuranKecil(800, 600)).toEqual({ lebar: 800, tinggi: 600 });
  });
});

describe('jalurFoto', () => {
  it('folder pertama adalah id pelapor (syarat RLS storage)', () => {
    expect(jalurFoto('u1', 'l1')).toBe('u1/l1.jpg');
  });
});
