import { supabase } from './supabase';

const KUNCI_PROFIL = 'sampah_kampus_profil';

// Profil disimpan juga di perangkat agar aplikasi tetap terbuka saat offline.
function simpanProfilLokal(p) {
  if (p) localStorage.setItem(KUNCI_PROFIL, JSON.stringify(p));
  else localStorage.removeItem(KUNCI_PROFIL);
  return p;
}

export function profilLokal() {
  try { return JSON.parse(localStorage.getItem(KUNCI_PROFIL)); } catch { return null; }
}

// Masuk dengan Google. Setelah kembali dari Google, sesi dibaca otomatis oleh supabase-js.
export function masukGoogle() {
  return supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + import.meta.env.BASE_URL } });
}

// Kirim kode 6 digit ke email. Akun baru dibuat otomatis (peran mahasiswa).
export function kirimKode(email) {
  return supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
}

export function verifikasiKode(email, token) {
  return supabase.auth.verifyOtp({ email, token, type: 'email' });
}

export function masukSandi(email, sandi) {
  return supabase.auth.signInWithPassword({ email, password: sandi });
}

// Ganti email: kode dikirim ke email baru, lalu dikonfirmasi dengan konfirmasiGantiEmail.
export function mintaGantiEmail(baru) {
  return supabase.auth.updateUser({ email: baru });
}

export async function konfirmasiGantiEmail(baru, token) {
  const hasil = await supabase.auth.verifyOtp({ email: baru, token, type: 'email_change' });
  if (!hasil.error) simpanProfilLokal({ ...profilLokal(), email: baru });
  return hasil;
}

export async function keluar() {
  await supabase.auth.signOut();
  simpanProfilLokal(null);
}

export async function idPengguna() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id;
}

// Ambil profil terbaru dari server bila online; bila gagal pakai salinan lokal.
export async function ambilProfil() {
  const { data: sesi } = await supabase.auth.getSession();
  if (!sesi.session) return simpanProfilLokal(null);
  const lokal = profilLokal();
  if (!navigator.onLine && lokal?.id === sesi.session.user.id) return lokal;
  const { data, error } = await supabase
    .from('profil').select('*').eq('id', sesi.session.user.id).single();
  if (error) return lokal?.id === sesi.session.user.id ? lokal : null;
  return simpanProfilLokal({ ...data, email: sesi.session.user.email });
}

export async function ubahProfil(perubahan) {
  const lama = profilLokal();
  const { error } = await supabase.from('profil').update(perubahan).eq('id', lama.id);
  if (error) throw error;
  return simpanProfilLokal({ ...lama, ...perubahan });
}
