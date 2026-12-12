import { useState } from 'react';
import { masukGoogle, kirimKode, verifikasiKode, masukSandi } from '../auth';
import { terjemahGalat } from '../galat';
import Logo, { LencanaLogo, TandaAir } from '../components/Logo';
import KakiMerek from '../components/KakiMerek';
import { ScanLine, WifiOff, ChartColumn, Eye, EyeOff, Mail, KeyRound, TriangleAlert, CircleCheck, ArrowLeft, ShieldCheck } from 'lucide-react';

// Tahap: 'awal' (Google + email), 'kode' (isi kode), 'sandi' (email + kata sandi)
export default function Masuk({ onMasuk }) {
  const [tahap, setTahap] = useState('awal');
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [sandi, setSandi] = useState('');
  const [lihatSandi, setLihatSandi] = useState(false);
  const [pesan, setPesan] = useState(null); // { jenis: 'info' | 'peringatan', teks }
  const [proses, setProses] = useState(false);

  async function jalankan(fn) {
    setPesan(null);
    if (!navigator.onLine) { setPesan({ jenis: 'peringatan', teks: 'Masuk membutuhkan koneksi internet.' }); return false; }
    setProses(true);
    try {
      const { error } = await fn();
      if (error) { setPesan({ jenis: 'peringatan', teks: terjemahGalat(error.message) }); return false; }
      return true;
    } finally {
      setProses(false);
    }
  }

  async function mintaKode(e) {
    e.preventDefault();
    if (await jalankan(() => kirimKode(email.trim()))) {
      setTahap('kode');
      setPesan({ jenis: 'info', teks: `Kode dikirim ke ${email.trim()}. Cek juga folder spam.` });
    }
  }

  async function cekKode(e) {
    e.preventDefault();
    if (await jalankan(() => verifikasiKode(email.trim(), kode.trim()))) onMasuk();
  }

  async function masukDenganSandi(e) {
    e.preventDefault();
    if (await jalankan(() => masukSandi(email.trim(), sandi))) onMasuk();
  }

  function kembali() { setTahap('awal'); setPesan(null); setKode(''); setSandi(''); }

  const inputEmail = (
    <label>Email
      <span className="input-ikon"><Mail />
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
      </span>
    </label>
  );

  return (
    <div className="halaman-masuk">
      <aside className="panel-merek">
        <TandaAir />
        <div className="panel-merek-isi">
          <LencanaLogo ukuran={72} />
          <p className="judul-hp"><b>SiBersih</b><span>Kampus Bersih · UIMSYA</span></p>
          <p className="nama-kampus">Universitas KH. Mukhtar Syafaat<span>Blokagung · Banyuwangi</span></p>
          <h1>SiBersih</h1>
          <p className="sub-judul">Kampus bersih dimulai dari data yang rapi.</p>
          <p className="tagline">Pendataan, inspeksi, dan pelaporan sampah kampus yang rapi, cepat, dan transparan.</p>
          <ul className="fitur">
            <li><ScanLine /><span><b>Pindai QR</b>Setiap tempat sampah punya kode sendiri</span></li>
            <li><WifiOff /><span><b>Bisa offline</b>Data terkirim otomatis saat online</span></li>
            <li><ChartColumn /><span><b>Dashboard real-time</b>Kondisi dan tren timbulan sampah</span></li>
          </ul>
        </div>
        <KakiMerek />
      </aside>

      <main className="panel-form">
        <div className="kartu-masuk">
          <div className="kepala-masuk">
            <div className="merek-form"><Logo ukuran={36} alt="" /><span><b>SiBersih</b><small>Portal masuk</small></span></div>
            <h2>{tahap === 'kode' ? 'Masukkan kode' : tahap === 'sandi' ? 'Masuk dengan kata sandi' : 'Masuk ke akun Anda'}</h2>
            <p className="redup">{tahap === 'kode' ? 'Kode hanya berlaku beberapa menit.' : 'Gunakan akun Google atau email yang terdaftar.'}</p>
          </div>

          {tahap === 'awal' && (
            <>
              <button type="button" className="tombol tombol-google besar" onClick={() => jalankan(masukGoogle)} disabled={proses}>
                <IkonGoogle /> Masuk dengan Google
              </button>
              <div className="pemisah"><span>atau dengan email</span></div>
              <form onSubmit={mintaKode} className="tumpuk">
                {inputEmail}
                <button className="tombol besar" disabled={proses}>{proses && <span className="putar" />}Kirim kode masuk</button>
              </form>
              <button type="button" className="tautan" onClick={() => { setTahap('sandi'); setPesan(null); }}>
                <KeyRound size={15} /> Masuk dengan kata sandi
              </button>
            </>
          )}

          {tahap === 'kode' && (
            <form onSubmit={cekKode} className="tumpuk">
              <label>Kode verifikasi
                <input className="input-kode" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6,10}"
                  maxLength={10} value={kode} onChange={(e) => setKode(e.target.value.replace(/\D/g, ''))} placeholder="000000" autoFocus />
              </label>
              <button className="tombol besar" disabled={proses}>{proses && <span className="putar" />}Masuk</button>
              <button type="button" className="tautan" disabled={proses} onClick={mintaKode}>Kirim ulang kode</button>
            </form>
          )}

          {tahap === 'sandi' && (
            <form onSubmit={masukDenganSandi} className="tumpuk">
              {inputEmail}
              <label>Kata sandi
                <span className="input-sandi">
                  <input type={lihatSandi ? 'text' : 'password'} required autoComplete="current-password" value={sandi} onChange={(e) => setSandi(e.target.value)} />
                  <button type="button" onClick={() => setLihatSandi(!lihatSandi)} aria-label={lihatSandi ? 'Sembunyikan sandi' : 'Tampilkan sandi'}>{lihatSandi ? <EyeOff /> : <Eye />}</button>
                </span>
              </label>
              <button className="tombol besar" disabled={proses}>{proses && <span className="putar" />}Masuk</button>
            </form>
          )}

          {tahap !== 'awal' && <button type="button" className="tautan" onClick={kembali}><ArrowLeft size={15} /> Kembali</button>}

          {pesan && (
            <p className={pesan.jenis} role="alert">
              {pesan.jenis === 'info' ? <CircleCheck /> : <TriangleAlert />}<span>{pesan.teks}</span>
            </p>
          )}

          <p className="kaki-hp">© Universitas KH. Mukhtar Syafaat · Blokagung</p>
          <p className="tautan-hukum"><a href="/privasi">Kebijakan Privasi</a> · <a href="/ketentuan">Ketentuan Layanan</a></p>
          <p className="catatan-aman"><ShieldCheck size={14} /> Akun petugas dan pengelola dibuat oleh admin kampus.</p>
        </div>
      </main>
    </div>
  );
}

function IkonGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
