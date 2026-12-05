import { useState } from 'react';
import { MODE_DEMO, ADA_SERVER, masukModeDemo, keluarModeDemo } from '../supabase';
import { masuk, daftar, masukDemo } from '../auth';
import { LABEL } from '../konstanta';
import TombolPasang from '../components/TombolPasang';

export default function Masuk({ onMasuk }) {
  const [mode, setMode] = useState('masuk');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [peran, setPeran] = useState('petugas');
  const [pesan, setPesan] = useState('');
  const [proses, setProses] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setPesan('');
    if (MODE_DEMO) { masukDemo(nama.trim() || 'Pengguna Demo', peran); return onMasuk(); }
    if (!navigator.onLine) return setPesan('Masuk pertama kali membutuhkan internet.');
    setProses(true);
    const { data, error } = mode === 'masuk' ? await masuk(email, sandi) : await daftar(email, sandi, nama);
    setProses(false);
    if (error) return setPesan(terjemah(error.message));
    if (mode === 'daftar' && !data.session) return setPesan('Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.');
    onMasuk();
  }

  return (
    <div className="halaman-masuk">
      <div className="logo-besar">♻</div>
      <h1>Sampah Kampus UIMSYA</h1>
      <p className="redup">Pendataan dan pelaporan sampah kampus</p>

      <form className="kartu" onSubmit={kirim}>
        {MODE_DEMO ? (
          <>
            <p className="info">Mode demo: memakai data contoh, hanya tersimpan di perangkat ini. Pilih peran untuk mencoba fitur yang berbeda.</p>
            <label>Nama<input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama Anda" /></label>
            <label>Peran
              <select value={peran} onChange={(e) => setPeran(e.target.value)}>
                {['mahasiswa', 'petugas', 'pengelola'].map((p) => <option key={p} value={p}>{LABEL.peran[p]}</option>)}
              </select>
            </label>
            <button className="tombol besar">Masuk</button>
            {ADA_SERVER && <button type="button" className="tombol sekunder besar jarak" onClick={keluarModeDemo}>Kembali ke login asli</button>}
          </>
        ) : (
          <>
            <div className="tab">
              <button type="button" className={mode === 'masuk' ? 'aktif' : ''} onClick={() => setMode('masuk')}>Masuk</button>
              <button type="button" className={mode === 'daftar' ? 'aktif' : ''} onClick={() => setMode('daftar')}>Daftar</button>
            </div>
            {mode === 'daftar' && <label>Nama lengkap<input required value={nama} onChange={(e) => setNama(e.target.value)} /></label>}
            <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Kata sandi<input type="password" required minLength={6} autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'} value={sandi} onChange={(e) => setSandi(e.target.value)} /></label>
            <button className="tombol besar" disabled={proses}>{proses ? 'Memproses…' : mode === 'masuk' ? 'Masuk' : 'Daftar'}</button>
            {mode === 'daftar' && <p className="redup kecil">Akun baru berperan mahasiswa. Peran petugas/pengelola diberikan oleh admin.</p>}
            <div className="pemisah"><span>atau</span></div>
            <button type="button" className="tombol sekunder besar" onClick={masukModeDemo}>Coba tanpa daftar (mode demo)</button>
            <p className="redup kecil tengah">Mode demo memakai data contoh dan tidak tersimpan ke server.</p>
          </>
        )}
        {pesan && <p className="peringatan">{pesan}</p>}
      </form>
      <TombolPasang />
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
