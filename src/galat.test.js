import { describe, it, expect } from 'vitest';
import { terjemahGalat } from './galat';

describe('terjemahGalat', () => {
  it('menerjemahkan sandi salah', () => {
    expect(terjemahGalat('Invalid login credentials')).toBe('Email atau kata sandi salah.');
  });
  it('menerjemahkan kode salah atau kedaluwarsa', () => {
    expect(terjemahGalat('Token has expired or is invalid')).toBe('Kode salah atau sudah kedaluwarsa. Minta kode baru.');
  });
  it('menerjemahkan email ganda', () => {
    expect(terjemahGalat('A user with this email address has already been registered')).toBe('Email sudah terdaftar.');
  });
  it('menerjemahkan batas kirim email', () => {
    expect(terjemahGalat('Email rate limit exceeded')).toBe('Terlalu banyak permintaan email. Coba lagi beberapa menit lagi.');
  });
  it('membiarkan pesan lain apa adanya', () => {
    expect(terjemahGalat('Pesan lain')).toBe('Pesan lain');
  });
});
