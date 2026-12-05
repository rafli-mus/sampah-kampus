import { useState } from 'react';
import { Wifi, WifiOff, CloudUpload, Clock, RefreshCw, LogOut, RotateCcw, Save, UserRound, Phone, TriangleAlert, Info, ShieldCheck } from 'lucide-react';
import { useStatusSinkron } from '../components/StatusSinkron';
import { sinkronkan } from '../sinkron';
import { keluar, ubahProfil } from '../auth';
import { db } from '../db';
import { LABEL, formatWaktu } from '../konstanta';
import TombolPasang from '../components/TombolPasang';
import KakiMerek from '../components/KakiMerek';
import { LOGO_URL } from '../components/Logo';
import { MODE_DEMO, ADA_SERVER, keluarModeDemo } from '../supabase';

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
    if (!MODE_DEMO) await Promise.all(db.tables.map((t) => t.clear())); // jangan tinggalkan data di perangkat bersama
    if (MODE_DEMO && ADA_SERVER) return keluarModeDemo(); // kembali ke login asli
    onKeluar();
  }

  async function resetDemo() {
    if (!confirm('Hapus semua data demo dan mulai ulang?')) return;
    await db.delete();
    await keluar();
    location.reload();
  }

  const inisial = (profil.nama || '?').split(' ').filter(Boolean).map((k) => k[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div>
      <form className="kartu kartu-profil" onSubmit={simpan}>
        <div className="sampul-profil"><img src={LOGO_URL} alt="" aria-hidden="true" /></div>
        <div className="isi-profil">
          <div className="profil-kepala">
            <span className="avatar">{inisial}</span>
            <div><b>{profil.nama}</b><small className="redup">{profil.email || 'Akun demo'}</small></div>
          </div>
          <span className="chip-peran kecil"><ShieldCheck size={13} />{LABEL.peran[profil.peran]}</span>
          <label>Nama<span className="input-ikon"><UserRound /><input required value={nama} onChange={(e) => setNama(e.target.value)} /></span></label>
          <label>Kontak (opsional)<span className="input-ikon"><Phone /><input value={kontak} inputMode="tel" onChange={(e) => setKontak(e.target.value)} placeholder="No. HP / WhatsApp" /></span></label>
          <button className="tombol"><Save /> Simpan profil</button>
        </div>
      </form>

      <section className="kartu">
        <div className="kepala-kartu"><RefreshCw /><h2>Sinkronisasi</h2></div>
        {MODE_DEMO ? (
          <p className="info" style={{ marginBottom: 0 }}><Info /><span>{ADA_SERVER ? 'Mode demo: data contoh, hanya di perangkat ini. Keluar untuk kembali ke login asli.' : 'Mode demo: data hanya tersimpan di perangkat ini. Hubungkan Supabase (lihat README) untuk memakai server.'}</span></p>
        ) : s && (
          <ul className="daftar-info">
            <li>{s.online ? <Wifi /> : <WifiOff />}<span>Koneksi</span><b><i className={'titik' + (s.online ? '' : ' mati')} />{s.online ? 'Online' : 'Offline'}</b></li>
            <li><CloudUpload /><span>Menunggu dikirim</span><b>{s.tertunda}</b></li>
            <li><Clock /><span>Sinkron terakhir</span><b>{formatWaktu(s.terakhir)}</b></li>
          </ul>
        )}
        {!MODE_DEMO && s?.galat && <p className="peringatan"><TriangleAlert /><span>{s.galat}</span></p>}
        {!MODE_DEMO && <button className="tombol sekunder besar jarak" disabled={!s?.online || s?.berjalan} onClick={() => sinkronkan()}>
          <RefreshCw className={s?.berjalan ? 'berputar' : ''} />{s?.berjalan ? 'Menyinkron…' : 'Sinkron sekarang'}</button>}
      </section>

      <TombolPasang />

      <div className="baris-tombol">
        {MODE_DEMO && <button className="tombol garis" onClick={resetDemo}><RotateCcw /> Reset demo</button>}
        <button className="tombol bahaya" onClick={prosesKeluar}><LogOut /> Keluar</button>
      </div>
      <KakiMerek versi="1.1" />
    </div>
  );
}
