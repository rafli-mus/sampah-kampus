-- =====================================================================
-- Migrasi 2026-12-05: nama profil dari akun Google / email
-- Jalankan sekali di Supabase > SQL Editor > Run.
-- =====================================================================

-- Nama profil baru: nama dari aplikasi -> nama lengkap Google -> nama Google
-- -> bagian email sebelum '@'.
create or replace function public.buat_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profil (id, nama)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'nama', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Menjadikan akun admin awal. Buat dulu akunnya di
-- Authentication > Users > Add user (centang Auto Confirm User),
-- lalu jalankan baris di bawah dengan email akun tersebut.
-- ---------------------------------------------------------------------
-- update profil set peran = 'admin'
--   where id = (select id from auth.users where email = 'admin@gmail.com');
