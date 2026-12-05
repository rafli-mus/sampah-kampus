// Edge Function: kelola-pengguna
// Operasi akun yang butuh service_role (hanya untuk admin):
//   daftar | tambah | ubah_peran | nonaktifkan | aktifkan
// Deploy: Supabase Dashboard > Edge Functions > Deploy a new function > Via editor,
// nama "kelola-pengguna", isi file index.ts dan aturan.js dari folder ini.
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY tersedia otomatis.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { periksa } from './aturan.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const jawab = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const layanan = createClient(URL_SB, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false }
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return jawab(405, { pesan: 'Metode tidak didukung.' });

  try {
    // 1. Siapa pemanggilnya?
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u, error: galatUser } = await layanan.auth.getUser(jwt);
    if (galatUser || !u?.user) return jawab(401, { pesan: 'Sesi tidak valid. Silakan masuk ulang.' });
    const { data: p } = await layanan.from('profil').select('peran').eq('id', u.user.id).single();

    // 2. Boleh?
    const { aksi, ...data } = await req.json().catch(() => ({}));
    const izin = periksa({ peranPemanggil: p?.peran, idPemanggil: u.user.id, aksi, data });
    if (!izin.ok) return jawab(izin.status, { pesan: izin.pesan });

    // 3. Kerjakan
    if (aksi === 'daftar') {
      const { data: hasil, error } = await layanan.auth.admin.listUsers({ perPage: 1000 });
      if (error) throw error;
      const { data: profil, error: e2 } = await layanan.from('profil').select('id, nama, peran');
      if (e2) throw e2;
      const peta = new Map(profil.map((x) => [x.id, x]));
      const sekarang = Date.now();
      const pengguna = hasil.users.map((x) => ({
        id: x.id,
        email: x.email,
        nama: peta.get(x.id)?.nama ?? x.email,
        peran: peta.get(x.id)?.peran ?? 'mahasiswa',
        penyedia: x.app_metadata?.providers ?? [x.app_metadata?.provider].filter(Boolean),
        terakhir_masuk: x.last_sign_in_at ?? null,
        dibuat: x.created_at,
        aktif: !x.banned_until || new Date(x.banned_until).getTime() < sekarang
      }));
      return jawab(200, { pengguna });
    }

    if (aksi === 'tambah') {
      const email = data.email.trim().toLowerCase();
      const nama = data.nama.trim();
      const { data: baru, error } = await layanan.auth.admin.createUser({ email, email_confirm: true, user_metadata: { nama } });
      if (error) {
        if (/already been registered|already exists/i.test(error.message)) return jawab(409, { pesan: 'Email sudah terdaftar.' });
        throw error;
      }
      // Profil dibuat otomatis oleh trigger buat_profil; tetapkan peran & nama.
      const { error: e2 } = await layanan.from('profil').update({ peran: data.peran, nama }).eq('id', baru.user.id);
      if (e2) throw e2;
      return jawab(200, { ok: true, id: baru.user.id });
    }

    if (aksi === 'ubah_peran') {
      const { error } = await layanan.from('profil').update({ peran: data.peran }).eq('id', data.id);
      if (error) throw error;
      return jawab(200, { ok: true });
    }

    // nonaktifkan / aktifkan: blokir masuk tanpa menghapus riwayat
    const { error } = await layanan.auth.admin.updateUserById(data.id, {
      ban_duration: aksi === 'nonaktifkan' ? '876000h' : 'none'
    });
    if (error) throw error;
    return jawab(200, { ok: true });
  } catch (e) {
    console.error(e);
    return jawab(500, { pesan: 'Terjadi kesalahan di server: ' + (e as Error).message });
  }
});
