import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ScanLine, Megaphone, Scale, Database, Users, MapPin, ChartColumn, Inbox, ChevronRight, CalendarDays, Bell, Plus, Truck, Clock, Info as IkonInfo
} from 'lucide-react';
import { db } from '../db';
import { STAF, PENGELOLA, HARI, LABEL, STATUS_TUTUP, formatWaktu } from '../konstanta';
import { buatPengumuman } from '../data';
import { useStatusSinkron } from '../components/StatusSinkron';
import JudulHalaman from '../components/JudulHalaman';
import Kosong from '../components/Kosong';
import KakiMerek from '../components/KakiMerek';
import { TandaAir } from '../components/Logo';

function salam() {
  const j = new Date().getHours();
  return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
}

const awalHariIni = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };

export default function Beranda({ profil }) {
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const s = useStatusSinkron();

  const angka = useLiveQuery(async () => {
    const lap = (await db.laporan.toArray()).filter((l) => !l.deleted_at && (staf || l.pelapor_id === profil.id));
    return {
      aktif: lap.filter((l) => !STATUS_TUTUP.includes(l.status)).length,
      baru: lap.filter((l) => l.status === 'baru').length,
      selesai: lap.filter((l) => l.status === 'selesai').length,
      total: lap.length,
      inspeksiHariIni: await db.inspeksi.where('waktu').aboveOrEqual(awalHariIni()).count()
    };
  }, [staf, profil.id]);

  const tanggal = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div>
      <section className="hero">
        <TandaAir />
        <div className="hero-atas">
          <div>
            <p className="hero-tanggal">{tanggal}</p>
            <h1>{salam()}, {profil.nama?.split(' ')[0]}</h1>
            <p className="hero-ket">{staf ? 'Mari jaga kampus tetap bersih.' : 'Terima kasih ikut menjaga kebersihan kampus.'}</p>
          </div>
          <span className="chip-peran">{LABEL.peran[profil.peran]}</span>
        </div>
        <div className="hero-angka">
          {staf ? (
            <>
              <Statistik nilai={angka?.aktif} label="Laporan aktif" />
              <Statistik nilai={angka?.inspeksiHariIni} label="Inspeksi hari ini" />
              <Statistik nilai={s?.tertunda ?? 0} label="Belum terkirim" />
            </>
          ) : (
            <>
              <Statistik nilai={angka?.total} label="Laporan saya" />
              <Statistik nilai={angka?.aktif} label="Sedang ditangani" />
              <Statistik nilai={angka?.selesai} label="Selesai" />
            </>
          )}
        </div>
      </section>

      <Link to={staf ? '/inspeksi' : '/lapor'} className="aksi-utama">
        <span className="ikon-aksi"><ScanLine /></span>
        <span className="teks-aksi">
          <b>{staf ? 'Mulai inspeksi' : 'Lapor masalah sampah'}</b>
          <small>{staf ? 'Pindai QR di tempat sampah' : 'Pindai QR di tempat sampah yang penuh atau rusak'}</small>
        </span>
        <ChevronRight className="panah" />
      </Link>

      <div className="judul-bagian menu-beranda"><h2>Menu</h2></div>
      <div className="grid-menu menu-beranda">
        {staf && <Menu ke="/lapor" Ikon={Megaphone} warna="merah" judul="Lapor masalah" ket="Tempat sampah bermasalah" />}
        {staf && <Menu ke="/timbulan" Ikon={Scale} warna="biru" judul="Timbulan" ket="Catat berat sampah" />}
        {staf && <Menu ke="/survei" Ikon={MapPin} warna="toska" judul="Survei lokasi" ket="Ketersediaan & pilah" />}
        {pengelola && <Menu ke="/dashboard" Ikon={ChartColumn} warna="hijau" judul="Dashboard" ket="Ringkasan & peta" />}
        {pengelola && <Menu ke="/data" Ikon={Database} warna="toska" judul="Data kampus" ket="Lokasi, tempat sampah, jadwal" />}
        {profil.peran === 'admin' && <Menu ke="/pengguna" Ikon={Users} warna="biru" judul="Pengguna" ket="Akun & peran" />}
        <Menu ke="/laporan" Ikon={Inbox} warna="emas" judul={staf ? 'Laporan masuk' : 'Laporan saya'} ket={staf ? 'Tindak lanjut laporan' : 'Pantau status laporan'} lencana={staf ? angka?.baru : 0} />
        {!staf && <Menu ke="/info" Ikon={CalendarDays} warna="biru" judul="Jadwal & info" ket="Jadwal angkut sampah" />}
      </div>

      <div className="grid-dua">
        <Jadwal />
        <Pengumuman pengelola={pengelola} />
      </div>
      <KakiMerek />
    </div>
  );
}

// Halaman Info untuk mahasiswa: jadwal angkut & pengumuman
export function Info({ profil }) {
  return (
    <div>
      <JudulHalaman Ikon={CalendarDays} judul="Jadwal & info" ket="Jadwal angkut dan pengumuman dari pengelola" />
      <Jadwal />
      <Pengumuman pengelola={PENGELOLA.includes(profil.peran)} />
    </div>
  );
}

function Statistik({ nilai, label }) {
  return <div className="stat"><b>{nilai ?? '–'}</b><span>{label}</span></div>;
}

function Menu({ ke, Ikon, warna, judul, ket, lencana }) {
  return (
    <Link to={ke} className="menu-ubin">
      <span className={'ikon-bulat ' + warna}><Ikon /></span>
      <span className="teks-ubin"><b>{judul}</b>{ket && <small>{ket}</small>}</span>
      {lencana ? <span className="lencana">{lencana}</span> : null}
    </Link>
  );
}

function Jadwal() {
  const jadwal = useLiveQuery(async () => {
    const [j, z] = await Promise.all([db.jadwal_angkut.toArray(), db.zona.toArray()]);
    const nz = Object.fromEntries(z.map((x) => [x.id, x.nama]));
    return j.filter((x) => !x.deleted_at).sort((a, b) => a.hari - b.hari || a.jam.localeCompare(b.jam))
      .map((x) => ({ ...x, zona: nz[x.zona_id] }));
  }, []);
  const hariIni = ((new Date().getDay() + 6) % 7) + 1;
  const adaHari = new Set(jadwal?.map((j) => j.hari));
  const hariIniSaja = jadwal?.filter((j) => j.hari === hariIni) || [];

  return (
    <section className="kartu">
      <div className="kepala-kartu"><Truck /><h2>Jadwal angkut</h2><small>Pekan ini</small></div>
      <div className="minggu">
        {HARI.slice(1).map((h, i) => (
          <div key={h} className={'hari' + (i + 1 === hariIni ? ' ini' : '') + (adaHari.has(i + 1) ? ' ada' : '')}>
            <span>{h.slice(0, 3)}</span><i />
          </div>
        ))}
      </div>
      {hariIniSaja.length > 0 && (
        <p className="info kecil"><IkonInfo /><span>Hari ini: {hariIniSaja.map((j) => `${j.jam.slice(0, 5)} · ${j.keterangan || j.zona}`).join(', ')}</span></p>
      )}
      {jadwal?.length ? (
        <ul className="daftar">
          {jadwal.map((j) => (
            <li key={j.id} className={'baris-jadwal' + (j.hari === hariIni ? ' sorot' : '')}>
              <span className="jam">{j.jam.slice(0, 5)}</span>
              <span><b>{HARI[j.hari]}</b><small className="redup">{j.keterangan || j.zona}</small></span>
            </li>
          ))}
        </ul>
      ) : <Kosong Ikon={Truck} judul="Belum ada jadwal" ket="Jadwal angkut akan muncul di sini." />}
    </section>
  );
}

function Pengumuman({ pengelola }) {
  const daftar = useLiveQuery(() => db.pengumuman.orderBy('created_at').reverse().limit(5).toArray(), []);
  return (
    <section className="kartu">
      <div className="kepala-kartu"><Bell /><h2>Pengumuman</h2></div>
      {pengelola && <FormPengumuman />}
      {daftar?.length ? daftar.map((p) => (
        <article key={p.id} className="pengumuman">
          <h3>{p.judul}</h3>
          <p>{p.isi}</p>
          <small className="redup"><Clock size={13} />{formatWaktu(p.created_at)}</small>
        </article>
      )) : <Kosong Ikon={Bell} judul="Belum ada pengumuman" />}
    </section>
  );
}

function FormPengumuman() {
  const [buka, setBuka] = useState(false);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  if (!buka) return <button className="tombol sekunder kecil" onClick={() => setBuka(true)}><Plus size={16} /> Buat pengumuman</button>;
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
