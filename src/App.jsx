import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Di akar domain pakai URL biasa; di subfolder statis (GitHub Pages) pakai #/ agar muat ulang halaman tidak 404.
const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter;
import { ambilProfil, profilLokal } from './auth';
import { supabase, ADA_SERVER } from './supabase';
import { aktifkanSinkronOtomatis } from './sinkron';
import { STAF, PENGELOLA } from './konstanta';
import { tutupSplash } from './splash';
import Kerangka from './components/Kerangka';
import { SkeletonDashboard } from './components/Skeleton';
import Masuk from './pages/Masuk';
import Beranda, { Info } from './pages/Beranda';
import Inspeksi from './pages/Inspeksi';
import Lapor from './pages/Lapor';
import Timbulan from './pages/Timbulan';
import Survei from './pages/Survei';
import Laporan from './pages/Laporan';
import Pengaturan from './pages/Pengaturan';

// Dashboard (grafik + peta) dimuat terpisah agar halaman lain lebih ringan
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DataKampus = lazy(() => import('./pages/DataKampus'));
const Pengguna = lazy(() => import('./pages/Pengguna'));
const KodeQR = lazy(() => import('./pages/KodeQR'));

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
    if (!ADA_SERVER) return;
    muatProfil();
    const { data } = supabase.auth.onAuthStateChange((ev) => {
      if (ev === 'SIGNED_OUT') setProfil(null);
      if (ev === 'SIGNED_IN') setTimeout(muatProfil, 0); // mis. kembali dari login Google
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const tampil = siap || profil;
  useEffect(() => { if (tampil) tutupSplash(); }, [tampil]);

  if (!ADA_SERVER) return <KonfigurasiKurang />;
  if (!tampil) return null; // layar pembuka masih tampil
  if (!profil) return <Masuk onMasuk={muatProfil} />;

  return (
    <Router>
      <Rute profil={profil} setProfil={setProfil} />
    </Router>
  );
}

function KonfigurasiKurang() {
  useEffect(() => { tutupSplash(); }, []);
  return (
    <div className="kartu" style={{ maxWidth: 520, margin: '15vh auto', textAlign: 'center' }}>
      <h2>Aplikasi belum dihubungkan ke server</h2>
      <p className="redup">Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di file <code>.env</code>, lalu jalankan ulang.</p>
    </div>
  );
}

function Rute({ profil, setProfil }) {
  const lokasi = useLocation();
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const admin = profil.peran === 'admin';
  const halaman = (El) => <El profil={profil} />;

  useEffect(() => { window.scrollTo(0, 0); }, [lokasi.pathname]);

  return (
    <Kerangka profil={profil}>
      <Routes location={lokasi}>
        <Route path="/" element={halaman(Beranda)} />
        <Route path="/lapor" element={halaman(Lapor)} />
        <Route path="/laporan" element={halaman(Laporan)} />
        <Route path="/info" element={halaman(Info)} />
        {staf && <Route path="/inspeksi" element={halaman(Inspeksi)} />}
        {staf && <Route path="/timbulan" element={halaman(Timbulan)} />}
        {staf && <Route path="/survei" element={halaman(Survei)} />}
        {pengelola && <Route path="/dashboard" element={<Suspense fallback={<SkeletonDashboard />}><Dashboard /></Suspense>} />}
        {pengelola && <Route path="/data" element={<Suspense fallback={<SkeletonDashboard />}><DataKampus /></Suspense>} />}
        {pengelola && <Route path="/qr" element={<Suspense fallback={<SkeletonDashboard />}><KodeQR /></Suspense>} />}
        {admin && <Route path="/pengguna" element={<Suspense fallback={<SkeletonDashboard />}><Pengguna profil={profil} /></Suspense>} />}
        <Route path="/pengaturan" element={<Pengaturan profil={profil} onUbah={setProfil} onKeluar={() => setProfil(null)} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Kerangka>
  );
}
