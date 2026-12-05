import { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { usePasang } from '../pasang';

const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

export default function TombolPasang() {
  const { bisa, terpasang, pasang } = usePasang();
  const [petunjuk, setPetunjuk] = useState(false);
  if (terpasang) return null;

  return (
    <div className="kotak-pasang">
      <span><Smartphone /></span>
      <div>
        <b>Pasang di HP</b>
        <span className="kecil redup">Buka seperti aplikasi biasa, tetap bisa dipakai offline.</span>
      </div>
      <button type="button" className="tombol kecil" onClick={() => (bisa ? pasang() : setPetunjuk(!petunjuk))}>Pasang</button>
      {petunjuk && (
        <p className="kecil petunjuk-pasang">
          {iOS
            ? 'Di Safari: ketuk tombol Bagikan (kotak dengan panah ke atas), lalu pilih "Tambah ke Layar Utama".'
            : 'Di Chrome: ketuk menu ⋮ di kanan atas, lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".'}
        </p>
      )}
    </div>
  );
}
