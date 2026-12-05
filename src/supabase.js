import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const kunci = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Server tersedia bila .env diisi.
export const ADA_SERVER = Boolean(url && kunci);
export const supabase = ADA_SERVER ? createClient(url, kunci) : null;
