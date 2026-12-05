import { useEffect, useState } from 'react';
import { Users, UserPlus, RefreshCw, Mail, UserRound, TriangleAlert, Ban, CircleCheck } from 'lucide-react';
import { panggilAdmin } from '../pengguna';
import { LABEL, formatWaktu } from '../konstanta';
import JudulHalaman from '../components/JudulHalaman';
import Tabel, { AlatTabel } from '../components/Tabel';
import Kosong from '../components/Kosong';
import Dialog from '../components/Dialog';
import { inisial } from '../components/Kerangka';

const PERAN = ['mahasiswa', 'dosen', 'staf', 'petugas', 'pengelola', 'admin'];
const NAMA_PENYEDIA = { google: 'Google', email: 'Email' };

export default function Pengguna({ profil }) {
  const [daftar, setDaftar] = useState(null);
  const [galat, setGalat] = useState('');
  const [cari, setCari] = useState('');
  const [saringPeran, setSaringPeran] = useState('semua');
  const [tambah, setTambah] = useState(false);
  const [sibuk, setSibuk] = useState(null); // id baris yang sedang diproses

  async function muat() {
    setGalat('');
    try { setDaftar((await panggilAdmin('daftar')).pengguna); }
    catch (e) { setGalat(e.message); setDaftar([]); }
  }
  useEffect(() => { muat(); }, []);

  async function ubah(id, aksi, data = {}) {
    setSibuk(id);
    try { await panggilAdmin(aksi, { id, ...data }); await muat(); }
    catch (e) { alert(e.message); }
    finally { setSibuk(null); }
  }

  const q = cari.trim().toLowerCase();
  const tampil = daftar
    ?.filter((p) => (saringPeran === 'semua' || p.peran === saringPeran) && (!q || [p.nama, p.email].some((x) => x?.toLowerCase().includes(q))))
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const hitung = (peran) => daftar?.filter((p) => p.peran === peran).length ?? 0;

  return (
    <div>
      <JudulHalaman Ikon={Users} judul="Pengguna" ket="Kelola akun petugas, pengelola, dan admin">
        <button className="tombol garis kecil" onClick={muat} aria-label="Muat ulang"><RefreshCw /></button>
        <button className="tombol kecil" onClick={() => setTambah(true)}><UserPlus /> Tambah pengguna</button>
      </JudulHalaman>

      {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}

      <div className="ringkasan">
        <span>Total <b>{daftar?.length ?? '–'}</b></span>
        <span>Admin <b>{hitung('admin')}</b></span>
        <span>Pengelola <b>{hitung('pengelola')}</b></span>
        <span>Petugas <b>{hitung('petugas')}</b></span>
        <span>Nonaktif <b>{daftar?.filter((p) => !p.aktif).length ?? 0}</b></span>
      </div>

      <section className="kartu">
        <AlatTabel cari={cari} setCari={setCari} placeholder="Cari nama atau email">
          <select className="pilih-sel" value={saringPeran} onChange={(e) => setSaringPeran(e.target.value)} aria-label="Saring peran">
            <option value="semua">Semua peran</option>
            {PERAN.map((p) => <option key={p} value={p}>{LABEL.peran[p]}</option>)}
          </select>
        </AlatTabel>
        <Tabel
          baris={tampil}
          kosong={galat ? null : <Kosong Ikon={Users} judul="Tidak ada pengguna" ket={q || saringPeran !== 'semua' ? 'Tidak ada yang cocok dengan pencarian.' : 'Belum ada akun.'} />}
          kolom={[
            { kunci: 'nama', label: 'Pengguna', render: (p) => (
              <span className="sel-ikon">
                <span className="avatar kecil">{inisial(p.nama)}</span>
                <span><b>{p.nama}{p.id === profil.id && <span className="redup kecil"> (Anda)</span>}</b><small className="redup">{p.email}</small></span>
              </span>
            ) },
            { kunci: 'peran', label: 'Peran', lebar: 190, render: (p) => (
              p.id === profil.id
                ? <span className={'lencana-peran ' + p.peran}>{LABEL.peran[p.peran]}</span>
                : <select className="pilih-sel" value={p.peran} disabled={sibuk === p.id} aria-label={'Peran ' + p.nama}
                    onChange={(e) => ubah(p.id, 'ubah_peran', { peran: e.target.value })}>
                    {PERAN.map((x) => <option key={x} value={x}>{LABEL.peran[x]}</option>)}
                  </select>
            ) },
            { kunci: 'penyedia', label: 'Cara masuk', lebar: 150, render: (p) => (
              <span className="penyedia">{p.penyedia.length ? p.penyedia.map((x) => <span key={x}>{NAMA_PENYEDIA[x] || x}</span>) : <span>Belum pernah</span>}</span>
            ) },
            { kunci: 'terakhir', label: 'Terakhir masuk', lebar: 170, render: (p) => <span className="kecil">{p.terakhir_masuk ? formatWaktu(p.terakhir_masuk) : 'Belum pernah'}</span> },
            { kunci: 'status', label: 'Status', lebar: 110, render: (p) => <span className={'status ' + (p.aktif ? 'aktif' : 'nonaktif')}>{p.aktif ? 'Aktif' : 'Nonaktif'}</span> },
            { kunci: 'aksi', label: 'Tindakan', lebar: 150, kelas: 'kanan', render: (p) => (
              p.id === profil.id ? <span className="redup kecil">–</span>
                : p.aktif
                  ? <button className="tombol bahaya kecil" disabled={sibuk === p.id}
                      onClick={() => confirm(`Nonaktifkan ${p.nama}? Akun ini tidak bisa masuk sampai diaktifkan lagi.`) && ubah(p.id, 'nonaktifkan')}><Ban /> Nonaktifkan</button>
                  : <button className="tombol sekunder kecil" disabled={sibuk === p.id} onClick={() => ubah(p.id, 'aktifkan')}><CircleCheck /> Aktifkan</button>
            ) }
          ]}
        />
      </section>

      <DialogTambah buka={tambah} onTutup={() => setTambah(false)} onSelesai={() => { setTambah(false); muat(); }} />
    </div>
  );
}

function DialogTambah({ buka, onTutup, onSelesai }) {
  const [email, setEmail] = useState('');
  const [nama, setNama] = useState('');
  const [peran, setPeran] = useState('petugas');
  const [galat, setGalat] = useState('');
  const [proses, setProses] = useState(false);

  useEffect(() => { if (buka) { setEmail(''); setNama(''); setPeran('petugas'); setGalat(''); } }, [buka]);

  async function kirim(e) {
    e.preventDefault();
    setGalat(''); setProses(true);
    try { await panggilAdmin('tambah', { email: email.trim(), nama: nama.trim(), peran }); onSelesai(); }
    catch (err) { setGalat(err.message); }
    finally { setProses(false); }
  }

  return (
    <Dialog buka={buka} onTutup={onTutup} judul="Tambah pengguna" ket="Pengguna masuk dengan Google atau kode email memakai alamat ini. Tidak perlu kata sandi.">
      <form onSubmit={kirim}>
        <label>Email<span className="input-ikon"><Mail /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoFocus /></span></label>
        <label>Nama lengkap<span className="input-ikon"><UserRound /><input required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama sesuai KTP" /></span></label>
        <label>Peran
          <select value={peran} onChange={(e) => setPeran(e.target.value)}>
            {PERAN.map((p) => <option key={p} value={p}>{LABEL.peran[p]}</option>)}
          </select>
        </label>
        {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}
        <div className="baris-tombol">
          <button type="button" className="tombol garis" onClick={onTutup}>Batal</button>
          <button className="tombol" disabled={proses}>{proses && <span className="putar" />}Tambah pengguna</button>
        </div>
      </form>
    </Dialog>
  );
}
