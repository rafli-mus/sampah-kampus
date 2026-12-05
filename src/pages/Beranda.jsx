import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { STAF, PENGELOLA, HARI, LABEL, formatWaktu } from '../konstanta';
import { buatPengumuman } from '../data';
import TombolPasang from '../components/TombolPasang';

export default function Beranda({ profil }) {
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const pengumuman = useLiveQuery(() => db.pengumuman.orderBy('created_at').reverse().limit(5).toArray(), []);
  const jadwal = useLiveQuery(async () => {
    const [j, z] = await Promise.all([db.jadwal_angkut.toArray(), db.zona.toArray()]);
    const nz = Object.fromEntries(z.map((x) => [x.id, x.nama]));
    return j.filter((x) => !x.deleted_at).sort((a, b) => a.hari - b.hari || a.jam.localeCompare(b.jam))
      .map((x) => ({ ...x, zona: nz[x.zona_id] }));
  }, []);
  const laporanBaru = useLiveQuery(() => db.laporan.where('status').equals('baru').count(), []);
  const hariIni = ((new Date().getDay() + 6) % 7) + 1;

  return (
    <div>
      <div className="sapaan">
        <h1>Halo, {profil.nama?.split(' ')[0]}</h1>
        <p className="redup">{LABEL.peran[profil.peran]}</p>
      </div>

      <TombolPasang />

      <div className="grid-menu">
        {staf && <Link to="/inspeksi" className="menu-besar hijau"><span>📋</span>Inspeksi</Link>}
        <Link to="/lapor" className="menu-besar oranye"><span>📣</span>Lapor masalah</Link>
        {staf && <Link to="/timbulan" className="menu-besar biru"><span>⚖️</span>Timbulan</Link>}
        {staf && <Link to="/survei" className="menu-besar ungu"><span>📍</span>Survei lokasi</Link>}
        {pengelola && <Link to="/dashboard" className="menu-besar gelap"><span>📊</span>Dashboard</Link>}
        {staf
          ? <Link to="/laporan" className="menu-besar abu"><span>📨</span>Laporan masuk{laporanBaru ? <b className="lencana">{laporanBaru}</b> : null}</Link>
          : <Link to="/laporan" className="menu-besar abu"><span>📨</span>Laporan saya</Link>}
      </div>

      <section className="kartu">
        <h2>Jadwal angkut</h2>
        {jadwal?.length ? (
          <ul className="daftar">
            {jadwal.map((j) => (
              <li key={j.id} className={j.hari === hariIni ? 'sorot' : ''}>
                <b>{HARI[j.hari]}</b> {j.jam.slice(0, 5)} · {j.keterangan || j.zona}
                {j.hari === hariIni && <span className="lencana-teks">Hari ini</span>}
              </li>
            ))}
          </ul>
        ) : <p className="redup">Belum ada jadwal.</p>}
      </section>

      <section className="kartu">
        <h2>Pengumuman</h2>
        {pengelola && <FormPengumuman />}
        {pengumuman?.length ? pengumuman.map((p) => (
          <article key={p.id} className="pengumuman">
            <h3>{p.judul}</h3>
            <p>{p.isi}</p>
            <small className="redup">{formatWaktu(p.created_at)}</small>
          </article>
        )) : <p className="redup">Belum ada pengumuman.</p>}
      </section>
    </div>
  );
}

function FormPengumuman() {
  const [buka, setBuka] = useState(false);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  if (!buka) return <button className="tombol sekunder kecil" onClick={() => setBuka(true)}>+ Buat pengumuman</button>;
  return (
    <form className="form-kecil" onSubmit={async (e) => {
      e.preventDefault();
      try { await buatPengumuman(judul, isi); setJudul(''); setIsi(''); setBuka(false); }
      catch (err) { alert('Gagal: ' + err.message + (navigator.onLine ? '' : ' (butuh internet)')); }
    }}>
      <input required placeholder="Judul" value={judul} onChange={(e) => setJudul(e.target.value)} />
      <textarea required placeholder="Isi pengumuman" value={isi} onChange={(e) => setIsi(e.target.value)} />
      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={() => setBuka(false)}>Batal</button>
        <button className="tombol">Terbitkan</button>
      </div>
    </form>
  );
}
