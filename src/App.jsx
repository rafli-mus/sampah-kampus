import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { House, Inbox, ChartColumn, UserRound, ScanLine, Scale, CalendarDays } from 'lucide-react';
import { ambilProfil, profilLokal } from './auth';
import { supabase, ADA_SERVER } from './supabase';
import { aktifkanSinkronOtomatis } from './sinkron';
import { STAF, PENGELOLA } from './konstanta';
import { tutupSplash } from './splash';
import StatusSinkron from './components/StatusSinkron';
import Logo from './components/Logo';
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
    <BrowserRouter>
      <Kerangka profil={profil} setProfil={setProfil} />
    </BrowserRouter>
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

function Kerangka({ profil, setProfil }) {
  const lokasi = useLocation();
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const halaman = (El) => <El profil={profil} />;

  useEffect(() => { window.scrollTo(0, 0); }, [lokasi.pathname]);

  return (
    <>
      <header className="atas">
        <NavLink to="/" className="merek" aria-label="Beranda Sampah Kampus UIMSYA">
          <Logo ukuran={36} alt="" />
          <span><b>Sampah Kampus</b><small>UIMSYA Blokagung</small></span>
        </NavLink>
        <StatusSinkron />
      </header>
      <main key={lokasi.pathname} className="masuk-halaman">
        <Routes location={lokasi}>
          <Route path="/" element={halaman(Beranda)} />
          <Route path="/lapor" element={halaman(Lapor)} />
          <Route path="/laporan" element={halaman(Laporan)} />
          <Route path="/info" element={halaman(Info)} />
          {staf && <Route path="/inspeksi" element={halaman(Inspeksi)} />}
          {staf && <Route path="/timbulan" element={halaman(Timbulan)} />}
          {staf && <Route path="/survei" element={halaman(Survei)} />}
          {pengelola && <Route path="/dashboard" element={<Suspense fallback={<SkeletonDashboard />}><Dashboard /></Suspense>} />}
          <Route path="/pengaturan" element={<Pengaturan profil={profil} onUbah={setProfil} onKeluar={() => setProfil(null)} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="navigasi" aria-label="Navigasi utama">
        <NavLink to="/" end><House /><span>Beranda</span></NavLink>
        <NavLink to="/laporan"><Inbox /><span>Laporan</span></NavLink>
        <NavLink to={staf ? '/inspeksi' : '/lapor'} className="tombol-pindai" aria-label={staf ? 'Pindai untuk inspeksi' : 'Pindai untuk lapor'}>
          <span className="lingkar"><ScanLine /></span><span>{staf ? 'Inspeksi' : 'Lapor'}</span>
        </NavLink>
        {pengelola
          ? <NavLink to="/dashboard"><ChartColumn /><span>Dashboard</span></NavLink>
          : staf
            ? <NavLink to="/timbulan"><Scale /><span>Timbulan</span></NavLink>
            : <NavLink to="/info"><CalendarDays /><span>Info</span></NavLink>}
        <NavLink to="/pengaturan"><UserRound /><span>Akun</span></NavLink>
      </nav>
    </>
  );
}
