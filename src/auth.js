import { supabase, MODE_DEMO } from './supabase';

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

export async function daftar(email, password, nama) {
  return supabase.auth.signUp({ email, password, options: { data: { nama } } });
}

export async function masuk(email, password) {
  return supabase.auth.signInWithPassword({ email, password });
}

// Mode demo: pilih nama dan peran sendiri, tanpa server.
export function masukDemo(nama, peran) {
  return simpanProfilLokal({ id: '00000000-0000-4000-8000-000000000001', nama, peran, demo: true });
}

export async function keluar() {
  if (!MODE_DEMO) await supabase.auth.signOut();
  simpanProfilLokal(null);
}

export async function idPengguna() {
  if (MODE_DEMO) return profilLokal()?.id;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id;
}

// Ambil profil terbaru dari server bila online; bila gagal pakai salinan lokal.
export async function ambilProfil() {
  if (MODE_DEMO) return profilLokal();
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
  if (!MODE_DEMO) {
    const { error } = await supabase.from('profil').update(perubahan).eq('id', lama.id);
    if (error) throw error;
  }
  return simpanProfilLokal({ ...lama, ...perubahan });
}
