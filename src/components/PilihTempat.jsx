import { useState } from 'react';
import { Camera, Keyboard, Search } from 'lucide-react';
import Pemindai from './Pemindai';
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
      <h2>{judul}</h2>
      <p className="redup kecil">Arahkan kamera ke stiker QR di tempat sampah.</p>
      {kamera ? (
        <div className="bingkai-pindai">
          <Pemindai key={kunci} onHasil={cari} />
          <span className="sudut kiri-atas" /><span className="sudut kanan-atas" /><span className="sudut kiri-bawah" /><span className="sudut kanan-bawah" />
          <span className="garis-pindai" />
        </div>
      ) : (
        <button className="tombol sekunder besar" onClick={() => setKamera(true)}><Camera size={18} /> Buka kamera</button>
      )}
      <div className="pemisah"><span><Keyboard size={14} /> atau ketik kode</span></div>
      <form className="baris-input" onSubmit={(e) => { e.preventDefault(); if (kode.trim()) cari(kode); }}>
        <input placeholder="mis. KAMPUS-KANTIN-01-001" value={kode} autoCapitalize="characters"
          onChange={(e) => setKode(e.target.value)} onFocus={() => setKamera(false)} />
        <button className="tombol" aria-label="Cari"><Search size={18} /></button>
      </form>
      {galat && <p className="peringatan">{galat}</p>}
    </div>
  );
}
