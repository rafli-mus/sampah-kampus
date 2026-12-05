import { useState } from 'react';
import { useStatusSinkron } from '../components/StatusSinkron';
import { sinkronkan } from '../sinkron';
import { keluar, ubahProfil } from '../auth';
import { db } from '../db';
import { LABEL, formatWaktu } from '../konstanta';
import TombolPasang from '../components/TombolPasang';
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

  return (
    <div>
      <form className="kartu" onSubmit={simpan}>
        <h2>Profil</h2>
        <p className="redup kecil">{profil.email || ''} · {LABEL.peran[profil.peran]}</p>
        <label>Nama<input required value={nama} onChange={(e) => setNama(e.target.value)} /></label>
        <label>Kontak (opsional)<input value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="No. HP" /></label>
        <button className="tombol">Simpan profil</button>
      </form>

      <section className="kartu">
        <h2>Sinkronisasi</h2>
        {MODE_DEMO ? <p className="info">{ADA_SERVER ? 'Mode demo: data contoh, hanya di perangkat ini. Keluar untuk kembali ke login asli.' : 'Mode demo: data hanya tersimpan di perangkat ini. Hubungkan Supabase (lihat README) untuk memakai server.'}</p> : s && (
          <ul className="daftar">
            <li>Koneksi: <b>{s.online ? 'Online' : 'Offline'}</b></li>
            <li>Menunggu dikirim: <b>{s.tertunda}</b></li>
            <li>Sinkron terakhir: <b>{formatWaktu(s.terakhir)}</b></li>
            {s.galat && <li className="peringatan">{s.galat}</li>}
          </ul>
        )}
        {!MODE_DEMO && <button className="tombol sekunder" disabled={!s?.online || s?.berjalan} onClick={() => sinkronkan()}>
          {s?.berjalan ? 'Menyinkron…' : 'Sinkron sekarang'}</button>}
      </section>

      <section className="kartu">
        <h2>Pasang di HP</h2>
        <TombolPasang />
        <p className="kecil">Buka alamat aplikasi di Chrome → menu ⋮ → <b>Tambahkan ke layar utama</b> / <b>Instal aplikasi</b>. Setelah masuk sekali saat online, aplikasi bisa dipakai tanpa internet.</p>
      </section>

      <div className="baris-tombol">
        {MODE_DEMO && <button className="tombol sekunder" onClick={resetDemo}>Reset data demo</button>}
        <button className="tombol bahaya" onClick={prosesKeluar}>Keluar</button>
      </div>
      <p className="redup kecil tengah">Sampah Kampus UIMSYA v1.0</p>
    </div>
  );
}
