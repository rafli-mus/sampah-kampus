import { useState } from 'react';
import { MODE_DEMO, ADA_SERVER, masukModeDemo, keluarModeDemo } from '../supabase';
import { masuk, daftar, masukDemo } from '../auth';
import { LABEL } from '../konstanta';
import TombolPasang from '../components/TombolPasang';
import { LencanaLogo, TandaAir } from '../components/Logo';
import KakiMerek from '../components/KakiMerek';
import { ScanLine, WifiOff, ChartColumn, Eye, EyeOff, GraduationCap, Brush, Briefcase, Mail, UserRound, TriangleAlert, CircleCheck } from 'lucide-react';

const PERAN_DEMO = [
  ['mahasiswa', GraduationCap, 'Melapor masalah'],
  ['petugas', Brush, 'Inspeksi & timbulan'],
  ['pengelola', Briefcase, 'Dashboard & laporan']
];

export default function Masuk({ onMasuk }) {
  const [mode, setMode] = useState('masuk');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [peran, setPeran] = useState('petugas');
  const [pesan, setPesan] = useState('');
  const [proses, setProses] = useState(false);
  const [sukses, setSukses] = useState(false);
  const [lihatSandi, setLihatSandi] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setPesan(''); setSukses(false);
    if (MODE_DEMO) { masukDemo(nama.trim() || 'Pengguna Demo', peran); return onMasuk(); }
    if (!navigator.onLine) return setPesan('Masuk pertama kali membutuhkan internet.');
    setProses(true);
    const { data, error } = mode === 'masuk' ? await masuk(email, sandi) : await daftar(email, sandi, nama);
    setProses(false);
    if (error) return setPesan(terjemah(error.message));
    if (mode === 'daftar' && !data.session) {
      setSukses(true); setMode('masuk');
      return setPesan('Pendaftaran berhasil! Buka email Anda dan klik link konfirmasi, lalu masuk.');
    }
    onMasuk();
  }

  return (
    <div className="halaman-masuk">
      <header className="sampul">
        <TandaAir />
        <TandaAir className="kiri" />
        <LencanaLogo ukuran={88} />
        <p className="nama-kampus">Universitas KH. Mukhtar Syafaat<span>Blokagung · Banyuwangi</span></p>
        <h1>Sampah Kampus</h1>
        <p className="tagline">Pendataan dan pelaporan sampah kampus yang rapi, cepat, dan transparan.</p>
        <ul className="fitur">
          <li><ScanLine />Pindai QR</li>
          <li><WifiOff />Bisa offline</li>
          <li><ChartColumn />Data real-time</li>
        </ul>
      </header>

      <form className="kartu kartu-masuk" onSubmit={kirim}>
        {MODE_DEMO ? (
          <>
            <h2>Selamat datang</h2>
            <p className="redup kecil">Mode demo memakai data contoh dan hanya tersimpan di perangkat ini.</p>
            <label>Nama<span className="input-ikon"><UserRound /><input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama Anda" /></span></label>
            <fieldset>
              <legend>Masuk sebagai</legend>
              <div className="pilih-peran">
                {PERAN_DEMO.map(([p, Ikon, ket]) => (
                  <button type="button" key={p} className={peran === p ? 'aktif' : ''} onClick={() => setPeran(p)} aria-pressed={peran === p}>
                    <span><Ikon /></span><b>{LABEL.peran[p].split(' ')[0]}</b><small>{ket}</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <button className="tombol besar">Masuk ke demo</button>
            {ADA_SERVER && <button type="button" className="tombol sekunder besar jarak" onClick={keluarModeDemo}>Kembali ke login asli</button>}
          </>
        ) : (
          <>
            <div className="tab">
              <button type="button" className={mode === 'masuk' ? 'aktif' : ''} onClick={() => setMode('masuk')}>Masuk</button>
              <button type="button" className={mode === 'daftar' ? 'aktif' : ''} onClick={() => setMode('daftar')}>Daftar</button>
            </div>
            {mode === 'daftar' && <label>Nama lengkap<span className="input-ikon"><UserRound /><input required autoComplete="name" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama sesuai KTM/KTP" /></span></label>}
            <label>Email<span className="input-ikon"><Mail /><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" /></span></label>
            <label>Kata sandi
              <span className="input-sandi">
                <input type={lihatSandi ? 'text' : 'password'} required minLength={6} autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'} value={sandi} onChange={(e) => setSandi(e.target.value)} />
                <button type="button" onClick={() => setLihatSandi(!lihatSandi)} aria-label={lihatSandi ? 'Sembunyikan sandi' : 'Tampilkan sandi'}>{lihatSandi ? <EyeOff /> : <Eye />}</button>
              </span>
            </label>
            <button className="tombol besar" disabled={proses}>{proses ? <span className="putar" /> : null}{proses ? 'Memproses…' : mode === 'masuk' ? 'Masuk' : 'Buat akun'}</button>
            {mode === 'daftar' && <p className="redup kecil">Akun baru berperan mahasiswa. Peran petugas/pengelola diberikan oleh admin.</p>}
            <div className="pemisah"><span>atau</span></div>
            <button type="button" className="tombol sekunder besar" onClick={masukModeDemo}>Coba tanpa daftar (mode demo)</button>
            <p className="redup kecil tengah">Mode demo memakai data contoh dan tidak tersimpan ke server.</p>
          </>
        )}
        {pesan && <p className={sukses ? 'info' : 'peringatan'} role="alert">{sukses ? <CircleCheck /> : <TriangleAlert />}<span>{pesan}</span></p>}
      </form>
      <div className="bawah-masuk"><TombolPasang /><KakiMerek /></div>
    </div>
  );
}

function terjemah(m) {
  if (/invalid login/i.test(m)) return 'Email atau kata sandi salah.';
  if (/already registered/i.test(m)) return 'Email sudah terdaftar. Silakan masuk.';
  if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Cek kotak masuk Anda.';
  if (/password/i.test(m)) return 'Kata sandi minimal 6 karakter.';
  return m;
}
