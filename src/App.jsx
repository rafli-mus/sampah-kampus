import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { ambilProfil, profilLokal } from './auth';
import { supabase, MODE_DEMO } from './supabase';
import { aktifkanSinkronOtomatis } from './sinkron';
import { STAF, PENGELOLA } from './konstanta';
import StatusSinkron from './components/StatusSinkron';
import Masuk from './pages/Masuk';
import Beranda from './pages/Beranda';
import Inspeksi from './pages/Inspeksi';
import Lapor from './pages/Lapor';
import Timbulan from './pages/Timbulan';
import Survei from './pages/Survei';
import Laporan from './pages/Laporan';
import Pengaturan from './pages/Pengaturan';

// Dashboard (grafik + peta) dimuat terpisah agar halaman lain lebih ringan
const Dashboard = lazy(() => import('./pages/Dashboard'));

export default function App() {
  const [profil, setProfil] = useState(profilLokal);
  const [siap, setSiap] = useState(false);

  async function muatProfil() {
    const p = await ambilProfil();
    setProfil(p);
    setSiap(true);
    if (p) aktifkanSinkronOtomatis();
  }

  useEffect(() => {
    muatProfil();
    if (MODE_DEMO) return;
    const { data } = supabase.auth.onAuthStateChange((ev) => {
      if (ev === 'SIGNED_OUT') setProfil(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!siap && !profil) return <div className="memuat">♻</div>;
  if (!profil) return <Masuk onMasuk={muatProfil} />;

  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const halaman = (El) => <El profil={profil} />;

  return (
    <BrowserRouter>
      <header className="atas">
        <span className="merek">♻ Sampah Kampus</span>
        <StatusSinkron />
      </header>
      <main>
        <Routes>
          <Route path="/" element={halaman(Beranda)} />
          <Route path="/lapor" element={halaman(Lapor)} />
          <Route path="/laporan" element={halaman(Laporan)} />
          {staf && <Route path="/inspeksi" element={halaman(Inspeksi)} />}
          {staf && <Route path="/timbulan" element={halaman(Timbulan)} />}
          {staf && <Route path="/survei" element={halaman(Survei)} />}
          {pengelola && <Route path="/dashboard" element={<Suspense fallback={<p className="redup">Memuat dashboard…</p>}><Dashboard /></Suspense>} />}
          <Route path="/pengaturan" element={<Pengaturan profil={profil} onUbah={setProfil} onKeluar={() => setProfil(null)} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="navigasi">
        <NavLink to="/" end><span>🏠</span>Beranda</NavLink>
        {staf
          ? <NavLink to="/inspeksi"><span>📋</span>Inspeksi</NavLink>
          : <NavLink to="/lapor"><span>📣</span>Lapor</NavLink>}
        <NavLink to="/laporan"><span>📨</span>Laporan</NavLink>
        {pengelola && <NavLink to="/dashboard"><span>📊</span>Dashboard</NavLink>}
        <NavLink to="/pengaturan"><span>⚙️</span>Akun</NavLink>
      </nav>
    </BrowserRouter>
  );
}
