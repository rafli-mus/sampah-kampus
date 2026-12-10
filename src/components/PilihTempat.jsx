import { lazy, Suspense, useState } from 'react';
import { Camera, Keyboard, Search, TriangleAlert } from 'lucide-react';
// Pustaka pemindai kamera besar (±350 KB): dimuat hanya saat halaman pindai dibuka.
const Pemindai = lazy(() => import('./Pemindai'));
import { cariTempatByKode } from '../data';

// Pindai QR atau ketik kode; mengembalikan tempat sampah beserta lokasinya.
export default function PilihTempat({ judul, onPilih }) {
  const [kamera, setKamera] = useState(true);
  const [kode, setKode] = useState('');
  const [galat, setGalat] = useState('');
  const [kunci, setKunci] = useState(0);

  async function cari(k) {
    setGalat('');
    const t = await cariTempatByKode(k);
    if (!t) {
      setGalat('Kode "' + k + '" tidak ditemukan. Pastikan data sudah tersinkron.');
      setKunci((x) => x + 1); // nyalakan ulang pemindai
      return;
    }
    onPilih(t);
  }

  return (
    <div className="kartu">
      <div className="kepala-kartu"><Camera /><h2>{judul}</h2></div>
      {kamera ? (
        <div className="bingkai-pindai">
          <Suspense fallback={<div className="area-pindai" />}><Pemindai key={kunci} onHasil={cari} /></Suspense>
          <span className="sudut kiri-atas" /><span className="sudut kanan-atas" /><span className="sudut kiri-bawah" /><span className="sudut kanan-bawah" />
          <span className="garis-pindai" />
          <span className="petunjuk-pindai">Arahkan ke stiker QR di tempat sampah</span>
        </div>
      ) : (
        <button className="tombol sekunder besar" onClick={() => setKamera(true)}><Camera /> Buka kamera</button>
      )}
      <div className="pemisah"><span><Keyboard size={14} /> atau ketik kode</span></div>
      <form className="baris-input" onSubmit={(e) => { e.preventDefault(); if (kode.trim()) cari(kode); }}>
        <input placeholder="mis. KAMPUS-KANTIN-01-001" value={kode} autoCapitalize="characters" aria-label="Kode tempat sampah"
          onChange={(e) => setKode(e.target.value)} onFocus={() => setKamera(false)} />
        <button className="tombol" aria-label="Cari"><Search /></button>
      </form>
      {galat && <p className="peringatan" role="alert"><TriangleAlert /><span>{galat}</span></p>}
    </div>
  );
}
