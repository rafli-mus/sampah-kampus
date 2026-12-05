import { useState } from 'react';
import { Link } from 'react-router-dom';
import PilihTempat from '../components/PilihTempat';
import { InfoTempat } from './Inspeksi';
import { simpanLokal } from '../sinkron';
import { LABEL } from '../konstanta';
import { MODE_DEMO } from '../supabase';
import Sukses from '../components/Sukses';
import JudulHalaman from '../components/JudulHalaman';
import { Megaphone, Trash2, Wrench, Sparkles, Recycle, Ellipsis, Send } from 'lucide-react';

const IKON_MASALAH = { penuh: Trash2, rusak: Wrench, berserakan: Sparkles, salah_pilah: Recycle, lainnya: Ellipsis };

export default function Lapor({ profil }) {
  const [tempat, setTempat] = useState(null);
  const [masalah, setMasalah] = useState('');
  const [catatan, setCatatan] = useState('');
  const [terkirim, setTerkirim] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    if (!masalah) return alert('Pilih jenis masalah.');
    await simpanLokal('laporan', {
      tempat_sampah_id: tempat.id,
      lokasi_id: tempat.lokasi_id,
      pelapor_id: profil.id,
      waktu: new Date().toISOString(),
      jenis_masalah: masalah,
      catatan: catatan.trim() || null,
      status: 'baru'
    });
    setTerkirim(true);
  }

  const judul = <JudulHalaman Ikon={Megaphone} judul="Lapor masalah" ket="Laporan langsung diteruskan ke petugas kebersihan" />;

  if (terkirim) return (
    <>{judul}<Sukses judul="Terima kasih!">
      <p>Laporan Anda {MODE_DEMO ? 'tersimpan' : navigator.onLine ? 'terkirim' : 'tersimpan dan akan dikirim saat online'}.</p>
      <div className="baris-tombol">
        <Link to="/laporan" className="tombol sekunder">Lihat laporan</Link>
        <button className="tombol" onClick={() => { setTerkirim(false); setTempat(null); setMasalah(''); setCatatan(''); }}>Lapor lagi</button>
      </div>
    </Sukses></>
  );

  if (!tempat) return <>{judul}<PilihTempat judul="Pindai QR tempat sampah yang bermasalah" onPilih={setTempat} /></>;

  return (
    <>{judul}
    <form className="kartu" onSubmit={kirim}>
      <InfoTempat tempat={tempat} />
      <fieldset>
        <legend>Apa masalahnya?</legend>
        <div className="pilihan-ikon">
          {Object.entries(LABEL.masalah).map(([k, v]) => {
            const Ikon = IKON_MASALAH[k];
            return (
              <button type="button" key={k} aria-pressed={masalah === k} className={masalah === k ? 'aktif' : ''} onClick={() => setMasalah(k)}>
                <span><Ikon /></span>{v}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label>Keterangan (opsional)
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: tutup patah, sampah meluber ke lantai" />
      </label>
      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={() => setTempat(null)}>Batal</button>
        <button className="tombol besar"><Send /> Kirim laporan</button>
      </div>
    </form>
    </>
  );
}
