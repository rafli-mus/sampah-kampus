// Aturan izin Edge Function kelola-pengguna. Modul JS murni: dipakai fungsi (Deno) dan tes (Vitest).
export const PERAN = ['mahasiswa', 'dosen', 'staf', 'petugas', 'pengelola', 'admin'];
export const AKSI = ['daftar', 'tambah', 'ubah_peran', 'nonaktifkan', 'aktifkan'];

const tolak = (status, pesan) => ({ ok: false, status, pesan });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function periksa({ peranPemanggil, idPemanggil, aksi, data = {} }) {
  if (peranPemanggil !== 'admin') return tolak(403, 'Hanya admin yang boleh mengelola pengguna.');
  if (!AKSI.includes(aksi)) return tolak(400, 'Aksi tidak dikenal.');

  if (aksi === 'tambah') {
    if (!EMAIL.test(data.email || '')) return tolak(400, 'Format email tidak valid.');
    if (!data.nama?.trim()) return tolak(400, 'Nama wajib diisi.');
    if (!PERAN.includes(data.peran)) return tolak(400, 'Peran tidak dikenal.');
  }

  if (['ubah_peran', 'nonaktifkan', 'aktifkan'].includes(aksi)) {
    if (!data.id) return tolak(400, 'Pengguna tidak dipilih.');
    if (data.id === idPemanggil && aksi !== 'aktifkan') {
      return tolak(400, 'Anda tidak bisa mengubah peran atau menonaktifkan akun sendiri.');
    }
  }
  if (aksi === 'ubah_peran' && !PERAN.includes(data.peran)) return tolak(400, 'Peran tidak dikenal.');

  return { ok: true };
}
