import { useEffect, useMemo, useState } from 'react';
import { Database, Building2, Trash2, CalendarDays, Bell, Plus, Pencil, TriangleAlert, RefreshCw, QrCode, Printer, Download, LocateFixed } from 'lucide-react';
import { ISIAN, muat, simpan, hapus, kodeQRBerikutnya } from '../dataKampus';
import { gambarQR, unduhQR } from '../qr';
import { cetakStiker } from '../cetakQR';
import { LABEL, HARI, formatWaktu } from '../konstanta';
import JudulHalaman from '../components/JudulHalaman';
import Tabel, { AlatTabel } from '../components/Tabel';
import Kosong from '../components/Kosong';
import Dialog from '../components/Dialog';

const TAB = [
  { tabel: 'lokasi', label: 'Lokasi', tunggal: 'lokasi', Ikon: Building2 },
  { tabel: 'tempat_sampah', label: 'Tempat sampah', tunggal: 'tempat sampah', Ikon: Trash2 },
  { tabel: 'jadwal_angkut', label: 'Jadwal angkut', tunggal: 'jadwal', Ikon: CalendarDays },
  { tabel: 'pengumuman', label: 'Pengumuman', tunggal: 'pengumuman', Ikon: Bell }
];

export default function DataKampus() {
  const [aktif, setAktif] = useState('lokasi');
  const [data, setData] = useState({}); // { lokasi: [...], zona: [...], ... }
  const [galat, setGalat] = useState('');
  const [cari, setCari] = useState('');
  const [ubah, setUbah] = useState(null); // null | {} (baru) | baris
  const [qr, setQr] = useState(null); // baris tempat sampah yang QR-nya dilihat
  const [filterLokasi, setFilterLokasi] = useState('');
  const [mencetak, setMencetak] = useState(false);
  const online = navigator.onLine;

  async function muatSemua() {
    setGalat('');
    try {
      const [lokasi, tempat_sampah, jadwal_angkut, pengumuman, zona] = await Promise.all(
        ['lokasi', 'tempat_sampah', 'jadwal_angkut', 'pengumuman', 'zona'].map((t) => muat(t).catch((e) => (t === 'zona' ? [] : Promise.reject(e))))
      );
      setData({ lokasi, tempat_sampah, jadwal_angkut, pengumuman, zona });
    } catch (e) { setGalat(online ? e.message : 'Butuh koneksi internet untuk membuka data kampus.'); setData({}); }
  }
  useEffect(() => { muatSemua(); }, []);

  const nama = useMemo(() => ({
    lokasi: Object.fromEntries((data.lokasi || []).map((l) => [l.id, l.nama])),
    zona: Object.fromEntries((data.zona || []).map((z) => [z.id, z.nama]))
  }), [data]);

  const tab = TAB.find((t) => t.tabel === aktif);
  const q = cari.trim().toLowerCase();
  const baris = data[aktif]?.filter((b) =>
    (aktif !== 'tempat_sampah' || !filterLokasi || b.lokasi_id === filterLokasi) &&
    (!q || JSON.stringify(b).toLowerCase().includes(q) || (b.lokasi_id && nama.lokasi[b.lokasi_id]?.toLowerCase().includes(q))));

  async function cetak(daftar) {
    setMencetak(true);
    try { await cetakStiker(daftar.map((t) => ({ ...t, lokasi: nama.lokasi[t.lokasi_id] }))); }
    catch (e) { alert(e.message); }
    finally { setMencetak(false); }
  }

  async function hapusBaris(b) {
    const label = b.nama || b.kode_qr || b.judul || `${HARI[b.hari]} ${b.jam?.slice(0, 5)}`;
    if (!confirm(`Hapus ${tab.tunggal} "${label}"? Data lama yang merujuknya tetap tersimpan.`)) return;
    try { await hapus(aktif, b.id); await muatSemua(); }
    catch (e) { alert(e.message); }
  }

  const aksi = {
    kunci: 'aksi', label: 'Tindakan', lebar: aktif === 'tempat_sampah' ? 160 : 120, kelas: 'kanan', render: (b) => (
      <span className="aksi-baris">
        {aktif === 'tempat_sampah' && <button className="tombol-ikon" onClick={() => setQr(b)} aria-label="Lihat QR" title="Lihat / cetak QR"><QrCode /></button>}
        <button className="tombol-ikon" onClick={() => setUbah(b)} aria-label="Ubah" title="Ubah" disabled={!online}><Pencil /></button>
        <button className="tombol-ikon bahaya" onClick={() => hapusBaris(b)} aria-label="Hapus" title="Hapus" disabled={!online}><Trash2 /></button>
      </span>
    )
  };

  const KOLOM = {
    lokasi: [
      { kunci: 'nama', label: 'Lokasi', render: (b) => <span className="sel-tumpuk"><b className="teks-utama">{b.nama}</b><code>{b.kode}</code></span> },
      { kunci: 'jenis', label: 'Jenis', lebar: 150, render: (b) => LABEL.jenisLokasi[b.jenis] },
      { kunci: 'unit', label: 'Tempat sampah', lebar: 140, render: (b) => (data.tempat_sampah || []).filter((t) => t.lokasi_id === b.id).length + ' unit' },
      { kunci: 'koordinat', label: 'Koordinat', lebar: 190, render: (b) => b.latitude != null ? <span className="kecil">{b.latitude}, {b.longitude}</span> : <span className="redup kecil">Belum diisi</span> },
      aksi
    ],
    tempat_sampah: [
      { kunci: 'kode_qr', label: 'Kode QR', render: (b) => <code>{b.kode_qr}</code> },
      { kunci: 'lokasi', label: 'Lokasi', render: (b) => <span className="sel-tumpuk"><span>{nama.lokasi[b.lokasi_id] || '–'}</span>{b.posisi && <small className="redup">{b.posisi}</small>}</span> },
      { kunci: 'jenis', label: 'Jenis', lebar: 160, render: (b) => LABEL.jenisTempat[b.jenis] + (b.kategori ? ` · ${LABEL.kategori[b.kategori]}` : '') },
      { kunci: 'kapasitas', label: 'Kapasitas', lebar: 110, render: (b) => b.kapasitas_liter ? b.kapasitas_liter + ' L' : '–' },
      { kunci: 'berlabel', label: 'Label', lebar: 100, render: (b) => <span className={'status ' + (b.berlabel ? 'aktif' : 'nonaktif')}>{b.berlabel ? 'Ada' : 'Belum'}</span> },
      aksi
    ],
    jadwal_angkut: [
      { kunci: 'hari', label: 'Hari & jam', lebar: 180, render: (b) => <span className="sel-ikon"><span className="jam">{b.jam?.slice(0, 5)}</span><b className="teks-utama">{HARI[b.hari]}</b></span> },
      { kunci: 'tempat', label: 'Lokasi / zona', render: (b) => nama.lokasi[b.lokasi_id] || nama.zona[b.zona_id] || 'Seluruh kampus' },
      { kunci: 'keterangan', label: 'Keterangan', render: (b) => b.keterangan || '–' },
      aksi
    ],
    pengumuman: [
      { kunci: 'judul', label: 'Pengumuman', render: (b) => <span className="sel-tumpuk"><b className="teks-utama">{b.judul}</b><small className="redup potong">{b.isi}</small></span> },
      { kunci: 'created_at', label: 'Dibuat', lebar: 180, render: (b) => <span className="kecil">{formatWaktu(b.created_at)}</span> },
      aksi
    ]
  };

  return (
    <div>
      <JudulHalaman Ikon={Database} judul="Data kampus" ket="Kelola lokasi, tempat sampah, jadwal angkut, dan pengumuman">
        <button className="tombol garis kecil" onClick={muatSemua} aria-label="Muat ulang"><RefreshCw /></button>
        {aktif === 'tempat_sampah' && (
          <button className="tombol garis kecil" onClick={() => cetak(baris || [])} disabled={mencetak || !baris?.length}>
            {mencetak ? <span className="putar gelap" /> : <Printer />} Cetak QR{baris?.length ? ` (${baris.length})` : ''}
          </button>
        )}
        <button className="tombol kecil" onClick={() => setUbah({})} disabled={!online}><Plus /> Tambah {tab.tunggal}</button>
      </JudulHalaman>

      {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}

      <div className="tab-data" role="tablist">
        {TAB.map(({ tabel, label, Ikon }) => (
          <button key={tabel} role="tab" aria-selected={aktif === tabel} className={aktif === tabel ? 'aktif' : ''} onClick={() => { setAktif(tabel); setCari(''); }}>
            <Ikon /><span>{label}</span><em>{data[tabel]?.length ?? '–'}</em>
          </button>
        ))}
      </div>

      <section className="kartu">
        <AlatTabel cari={cari} setCari={setCari} placeholder={'Cari ' + tab.label.toLowerCase()}>
          {aktif === 'tempat_sampah' && (
            <select value={filterLokasi} onChange={(e) => setFilterLokasi(e.target.value)} aria-label="Saring lokasi">
              <option value="">Semua lokasi</option>
              {(data.lokasi || []).map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}
            </select>
          )}
        </AlatTabel>
        <Tabel
          baris={galat ? [] : baris}
          kolom={KOLOM[aktif]}
          kosong={galat ? null : <Kosong Ikon={tab.Ikon} judul={q ? 'Tidak ada yang cocok' : `Belum ada ${tab.tunggal}`} ket={q ? 'Coba kata kunci lain.' : `Tekan "Tambah ${tab.tunggal}" untuk memulai.`} />}
        />
      </section>

      <DialogQR tempat={qr} lokasi={qr && nama.lokasi[qr.lokasi_id]} onTutup={() => setQr(null)} onCetak={() => cetak([qr])} />
      <DialogUbah tabel={aktif} tab={tab} baris={ubah} data={data} onTutup={() => setUbah(null)} onSelesai={() => { setUbah(null); muatSemua(); }} />
    </div>
  );
}

function DialogUbah({ tabel, tab, baris, data, onTutup, onSelesai }) {
  const [nilai, setNilai] = useState({});
  const [galat, setGalat] = useState('');
  const [proses, setProses] = useState(false);
  const baru = baris && !baris.id;

  useEffect(() => {
    if (!baris) return;
    const awal = { ...baris };
    for (const f of ISIAN[tabel]) {
      if (awal[f.kunci] == null) awal[f.kunci] = f.tipe === 'ya_tidak' ? false : f.tipe === 'pilih' && f.wajib ? Object.keys(LABEL[f.pilihan])[0] : f.tipe === 'hari' ? '1' : '';
      if (f.tipe === 'jam' && awal[f.kunci]) awal[f.kunci] = String(awal[f.kunci]).slice(0, 5);
    }
    setNilai(awal); setGalat('');
  }, [baris, tabel]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setNilai((n) => {
      const hasil = { ...n, [k]: v };
      // Tempat sampah baru: usulkan kode QR dari lokasi bila kode belum diisi sendiri
      if (tabel === 'tempat_sampah' && baru && k === 'lokasi_id' && (!n.kode_qr || n.kode_qr === n._kodeOtomatis)) {
        const lok = (data.lokasi || []).find((l) => l.id === v);
        const kode = lok ? kodeQRBerikutnya(lok.kode, (data.tempat_sampah || []).map((t) => t.kode_qr)) : '';
        hasil.kode_qr = kode; hasil._kodeOtomatis = kode;
      }
      return hasil;
    });
  };

  const [cariGPS, setCariGPS] = useState(false);
  function pakaiLokasiSaya() {
    if (!navigator.geolocation) return setGalat('Perangkat ini tidak mendukung GPS.');
    setCariGPS(true); setGalat('');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setNilai((n) => ({ ...n, latitude: p.coords.latitude.toFixed(6), longitude: p.coords.longitude.toFixed(6) }));
        setCariGPS(false);
      },
      () => { setGalat('Lokasi tidak didapat. Izinkan akses lokasi lalu coba lagi.'); setCariGPS(false); },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function kirim(e) {
    e.preventDefault();
    setGalat(''); setProses(true);
    try { await simpan(tabel, nilai); onSelesai(); }
    catch (err) { setGalat(err.message); }
    finally { setProses(false); }
  }

  return (
    <Dialog buka={Boolean(baris)} onTutup={onTutup} judul={(baru ? 'Tambah ' : 'Ubah ') + tab.tunggal} lebar={640}>
      <form onSubmit={kirim}>
        <div className="grid-form dua">
          {ISIAN[tabel].map((f) => <Isian key={f.kunci} f={f} nilai={nilai[f.kunci]} set={set(f.kunci)} data={data} />)}
        </div>
        {tabel === 'lokasi' && (
          <button type="button" className="tombol garis kecil" onClick={pakaiLokasiSaya} disabled={cariGPS}>
            {cariGPS ? <span className="putar gelap" /> : <LocateFixed />} Pakai lokasi saya saat ini
          </button>
        )}
        {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}
        <div className="baris-tombol">
          <button type="button" className="tombol garis" onClick={onTutup}>Batal</button>
          <button className="tombol" disabled={proses}>{proses && <span className="putar" />}{baru ? 'Tambah' : 'Simpan perubahan'}</button>
        </div>
      </form>
    </Dialog>
  );
}

function Isian({ f, nilai, set, data }) {
  const label = f.label + (f.wajib ? '' : ' (opsional)');
  if (f.tipe === 'ya_tidak') {
    return (
      <label className="sakelar penuh">
        <span>{f.label}</span>
        <input type="checkbox" checked={Boolean(nilai)} onChange={set} /><i />
      </label>
    );
  }
  let input;
  if (f.tipe === 'pilih') {
    input = (
      <select value={nilai ?? ''} onChange={set} required={f.wajib}>
        {!f.wajib && <option value="">Tidak ada</option>}
        {Object.entries(LABEL[f.pilihan]).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    );
  } else if (f.tipe === 'rujukan') {
    input = (
      <select value={nilai ?? ''} onChange={set} required={f.wajib}>
        <option value="">{f.wajib ? 'Pilih…' : 'Tidak ada'}</option>
        {(data[f.tabel] || []).map((r) => <option key={r.id} value={r.id}>{r.nama}</option>)}
      </select>
    );
  } else if (f.tipe === 'hari') {
    input = <select value={nilai ?? '1'} onChange={set} required>{HARI.slice(1).map((h, i) => <option key={h} value={i + 1}>{h}</option>)}</select>;
  } else if (f.tipe === 'paragraf') {
    input = <textarea value={nilai ?? ''} onChange={set} required={f.wajib} rows={5} />;
  } else {
    const tipe = f.tipe === 'jam' ? 'time' : f.tipe === 'angka' || f.tipe === 'bulat' ? 'number' : 'text';
    input = (
      <input type={tipe} value={nilai ?? ''} onChange={set} required={f.wajib} placeholder={f.contoh}
        step={f.tipe === 'angka' ? 'any' : f.tipe === 'bulat' ? 1 : undefined} min={f.tipe === 'bulat' ? 0 : undefined}
        style={f.tipe === 'kode' ? { textTransform: 'uppercase' } : undefined} />
    );
  }
  const lebar = ['paragraf'].includes(f.tipe) || f.kunci === 'nama' || f.kunci === 'judul' || f.kunci === 'keterangan';
  return <label className={lebar ? 'penuh' : ''}>{label}{input}</label>;
}

function DialogQR({ tempat, lokasi, onTutup, onCetak }) {
  const [src, setSrc] = useState('');
  const [galat, setGalat] = useState('');
  useEffect(() => {
    if (!tempat) return;
    let batal = false;
    setSrc(''); setGalat('');
    gambarQR(tempat.kode_qr, 800).then((u) => { if (!batal) setSrc(u); }).catch((e) => { if (!batal) setGalat(e.message); });
    return () => { batal = true; };
  }, [tempat]);

  return (
    <Dialog buka={Boolean(tempat)} onTutup={onTutup} judul="QR tempat sampah" ket={[lokasi, tempat?.posisi].filter(Boolean).join(' · ')} lebar={440}>
      <div className="pratinjau-qr">
        {src ? <img src={src} alt={'QR ' + tempat?.kode_qr} /> : !galat && <span className="skeleton" />}
        <code>{tempat?.kode_qr}</code>
      </div>
      {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}
      <div className="baris-tombol">
        <button type="button" className="tombol garis" onClick={() => unduhQR(tempat.kode_qr).catch((e) => alert(e.message))} disabled={!src}><Download /> Unduh PNG</button>
        <button type="button" className="tombol" onClick={() => { onTutup(); onCetak(); }} disabled={!src}><Printer /> Cetak stiker</button>
      </div>
    </Dialog>
  );
}
