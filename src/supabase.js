import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const kunci = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Tanpa .env aplikasi berjalan dalam MODE DEMO: semua data hanya di perangkat.
export const MODE_DEMO = !url || !kunci;
export const supabase = MODE_DEMO ? null : createClient(url, kunci);
