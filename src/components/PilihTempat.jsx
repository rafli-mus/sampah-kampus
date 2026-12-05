import { useState } from 'react';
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
      {kamera
        ? <Pemindai key={kunci} onHasil={cari} />
        : <button className="tombol sekunder" onClick={() => setKamera(true)}>Buka kamera</button>}
      <form className="baris-input" onSubmit={(e) => { e.preventDefault(); if (kode.trim()) cari(kode); }}>
        <input placeholder="Atau ketik kode, mis. KAMPUS-KANTIN-01-001" value={kode}
          onChange={(e) => setKode(e.target.value)} onFocus={() => setKamera(false)} />
        <button className="tombol">Cari</button>
      </form>
      {galat && <p className="peringatan">{galat}</p>}
    </div>
  );
}
