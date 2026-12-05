import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const kunci = import.meta.env.VITE_SUPABASE_ANON_KEY;

const KUNCI_DEMO = 'sampah_kampus_demo';

// Server tersedia bila .env diisi.
export const ADA_SERVER = Boolean(url && kunci);

// MODE DEMO: tanpa .env, atau pengguna memilih "Coba tanpa daftar". Data hanya di perangkat.
export const MODE_DEMO = !ADA_SERVER || localStorage.getItem(KUNCI_DEMO) === '1';
export const supabase = MODE_DEMO ? null : createClient(url, kunci);

export function masukModeDemo() {
  localStorage.setItem(KUNCI_DEMO, '1');
  location.replace('/');
}

export function keluarModeDemo() {
  localStorage.removeItem(KUNCI_DEMO);
  location.replace('/');
}
