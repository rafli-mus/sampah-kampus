// Ubah pesan galat Supabase (bahasa Inggris) menjadi pesan bahasa Indonesia.
const ATURAN = [
  [/invalid login/i, 'Email atau kata sandi salah.'],
  [/expired or is invalid|invalid otp|token.*(expired|invalid)/i, 'Kode salah atau sudah kedaluwarsa. Minta kode baru.'],
  [/already (been )?registered|already exists/i, 'Email sudah terdaftar.'],
  [/rate limit/i, 'Terlalu banyak permintaan email. Coba lagi beberapa menit lagi.'],
  [/email not confirmed/i, 'Email belum dikonfirmasi. Cek kotak masuk Anda.'],
  [/signups not allowed|user not found/i, 'Email belum terdaftar. Hubungi admin.'],
  [/failed to fetch|network/i, 'Tidak ada koneksi internet.']
];

export function terjemahGalat(pesan) {
  for (const [pola, teks] of ATURAN) if (pola.test(pesan)) return teks;
  return pesan;
}
