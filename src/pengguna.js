// Pemanggil Edge Function kelola-pengguna (khusus admin).
import { supabase } from './supabase';

export async function panggilAdmin(aksi, data = {}) {
  if (!navigator.onLine) throw new Error('Butuh koneksi internet.');
  const { data: hasil, error } = await supabase.functions.invoke('kelola-pengguna', { body: { aksi, ...data } });
  if (!error) return hasil;
  // Ambil pesan berbahasa Indonesia dari respons fungsi bila ada
  let pesan = error.message;
  try { pesan = (await error.context.json()).pesan || pesan; } catch { /* respons bukan JSON */ }
  if (/failed to send|not found|404/i.test(pesan)) pesan = 'Fungsi kelola-pengguna belum di-deploy di Supabase.';
  throw new Error(pesan);
}
