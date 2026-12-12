import { useState } from 'react';
import { Mail, KeyRound, CircleCheck, Wifi, WifiOff, CloudUpload, Clock, RefreshCw, LogOut, Save, UserRound, Phone, TriangleAlert, ShieldCheck } from 'lucide-react';
import { useStatusSinkron } from '../components/StatusSinkron';
import { sinkronkan } from '../sinkron';
import { keluar, ubahProfil, mintaGantiEmail, konfirmasiGantiEmail } from '../auth';
import { terjemahGalat } from '../galat';
import { db } from '../db';
import { LABEL, formatWaktu } from '../konstanta';
import TombolPasang from '../components/TombolPasang';
import KakiMerek from '../components/KakiMerek';
import { LOGO_URL } from '../components/Logo';

export default function Pengaturan({ profil, onUbah, onKeluar }) {
  const s = useStatusSinkron();
  const [nama, setNama] = useState(profil.nama || '');
  const [kontak, setKontak] = useState(profil.kontak || '');

  async function simpan(e) {
    e.preventDefault();
    try { onUbah(await ubahProfil({ nama: nama.trim(), kontak: kontak.trim() || null })); alert('Profil disimpan.'); }
    catch (err) { alert('Gagal: ' + err.message); }
  }

  async function prosesKeluar() {
    if (s?.tertunda && !confirm(`${s.tertunda} data belum terkirim dan akan HILANG bila keluar. Tetap keluar?`)) return;
    if (!s?.tertunda && !confirm('Keluar dari aplikasi?')) return;
    await keluar();
    await Promise.all(db.tables.map((t) => t.clear())); // jangan tinggalkan data di perangkat bersama
    onKeluar();
  }

  const inisial = (profil.nama || '?').split(' ').filter(Boolean).map((k) => k[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div>
      <form className="kartu kartu-profil" onSubmit={simpan}>
        <div className="sampul-profil"><img src={LOGO_URL} alt="" aria-hidden="true" /></div>
        <div className="isi-profil">
          <div className="profil-kepala">
            <span className="avatar">{inisial}</span>
            <div><b>{profil.nama}</b><small className="redup">{profil.email}</small></div>
          </div>
          <span className="chip-peran kecil"><ShieldCheck size={13} />{LABEL.peran[profil.peran]}</span>
          <label>Nama<span className="input-ikon"><UserRound /><input required value={nama} onChange={(e) => setNama(e.target.value)} /></span></label>
          <label>Kontak (opsional)<span className="input-ikon"><Phone /><input value={kontak} inputMode="tel" onChange={(e) => setKontak(e.target.value)} placeholder="No. HP / WhatsApp" /></span></label>
          <button className="tombol"><Save /> Simpan profil</button>
        </div>
      </form>

      <KartuEmail profil={profil} onUbah={onUbah} />

      <section className="kartu">
        <div className="kepala-kartu"><RefreshCw /><h2>Sinkronisasi</h2></div>
        {s && (
          <ul className="daftar-info">
            <li>{s.online ? <Wifi /> : <WifiOff />}<span>Koneksi</span><b><i className={'titik' + (s.online ? '' : ' mati')} />{s.online ? 'Online' : 'Offline'}</b></li>
            <li><CloudUpload /><span>Menunggu dikirim</span><b>{s.tertunda}</b></li>
            <li><Clock /><span>Sinkron terakhir</span><b>{formatWaktu(s.terakhir)}</b></li>
          </ul>
        )}
        {s?.galat && <p className="peringatan"><TriangleAlert /><span>{s.galat}</span></p>}
        {<button className="tombol sekunder besar jarak" disabled={!s?.online || s?.berjalan} onClick={() => sinkronkan()}>
          <RefreshCw className={s?.berjalan ? 'berputar' : ''} />{s?.berjalan ? 'Menyinkron…' : 'Sinkron sekarang'}</button>}
      </section>

      <TombolPasang />

      <div className="baris-tombol">
        <button className="tombol bahaya" onClick={prosesKeluar}><LogOut /> Keluar</button>
      </div>
      <p className="tautan-hukum"><a href="/privasi">Kebijakan Privasi</a> · <a href="/ketentuan">Ketentuan Layanan</a></p>
      <KakiMerek versi="1.1" />
    </div>
  );
}

// Ganti email: kode verifikasi dikirim ke email baru, lalu dimasukkan di sini.
function KartuEmail({ profil, onUbah }) {
  const [baru, setBaru] = useState('');
  const [kode, setKode] = useState('');
  const [tahap, setTahap] = useState('isi'); // isi | kode
  const [pesan, setPesan] = useState(null);
  const [proses, setProses] = useState(false);

  async function jalankan(fn) {
    setPesan(null);
    if (!navigator.onLine) { setPesan({ jenis: 'peringatan', teks: 'Butuh koneksi internet.' }); return false; }
    setProses(true);
    try {
      const { error } = await fn();
      if (error) { setPesan({ jenis: 'peringatan', teks: terjemahGalat(error.message) }); return false; }
      return true;
    } finally { setProses(false); }
  }

  async function kirimKode(e) {
    e?.preventDefault();
    const email = baru.trim().toLowerCase();
    if (email === profil.email?.toLowerCase()) return setPesan({ jenis: 'peringatan', teks: 'Itu email Anda yang sekarang.' });
    if (await jalankan(() => mintaGantiEmail(email))) {
      setTahap('kode');
      setPesan({ jenis: 'info', teks: `Kode dikirim ke ${email}. Cek juga folder spam.` });
    }
  }

  async function konfirmasi(e) {
    e.preventDefault();
    const email = baru.trim().toLowerCase();
    if (await jalankan(() => konfirmasiGantiEmail(email, kode.trim()))) {
      onUbah({ ...profil, email });
      setTahap('isi'); setBaru(''); setKode('');
      setPesan({ jenis: 'info', teks: 'Email berhasil diganti.' });
    }
  }

  return (
    <section className="kartu">
      <div className="kepala-kartu"><Mail /><h2>Email akun</h2></div>
      <ul className="daftar-info"><li><Mail /><span>Email sekarang</span><b>{profil.email}</b></li></ul>
      {tahap === 'isi' ? (
        <form onSubmit={kirimKode}>
          <label>Email baru<span className="input-ikon"><Mail /><input type="email" required value={baru} onChange={(e) => setBaru(e.target.value)} placeholder="nama@email.com" /></span></label>
          <button className="tombol" disabled={proses}>{proses && <span className="putar" />}Kirim kode verifikasi</button>
        </form>
      ) : (
        <form onSubmit={konfirmasi}>
          <label>Kode verifikasi dari {baru.trim()}
            <span className="input-ikon"><KeyRound />
              <input inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6,10}" maxLength={10} value={kode} onChange={(e) => setKode(e.target.value.replace(/\D/g, ''))} placeholder="000000" autoFocus />
            </span>
          </label>
          <div className="baris-tombol">
            <button type="button" className="tombol garis" onClick={() => { setTahap('isi'); setPesan(null); setKode(''); }}>Batal</button>
            <button type="button" className="tombol garis" disabled={proses} onClick={kirimKode}>Kirim ulang</button>
            <button className="tombol" disabled={proses}>{proses && <span className="putar" />}Ganti email</button>
          </div>
        </form>
      )}
      {pesan && <p className={pesan.jenis} role="alert">{pesan.jenis === 'info' ? <CircleCheck /> : <TriangleAlert />}<span>{pesan.teks}</span></p>}
    </section>
  );
}
