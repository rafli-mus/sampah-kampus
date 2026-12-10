import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PilihTempat from '../components/PilihTempat';
import { InfoTempat } from './Inspeksi';
import { simpanLokal } from '../sinkron';
import { kecilkanFoto, simpanFotoAntrean, jalurFoto } from '../foto';
import { LABEL } from '../konstanta';
import Sukses from '../components/Sukses';
import JudulHalaman from '../components/JudulHalaman';
import { Megaphone, Trash2, Wrench, Sparkles, Recycle, Ellipsis, Send, Camera, X } from 'lucide-react';

const IKON_MASALAH = { penuh: Trash2, rusak: Wrench, berserakan: Sparkles, salah_pilah: Recycle, lainnya: Ellipsis };

export default function Lapor({ profil }) {
  const [tempat, setTempat] = useState(null);
  const [masalah, setMasalah] = useState('');
  const [catatan, setCatatan] = useState('');
  const [terkirim, setTerkirim] = useState(false);
  const [foto, setFoto] = useState(null); // { blob, url }
  const [prosesFoto, setProsesFoto] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  // Lepas pratinjau lama dari memori
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url); }, [foto]);

  async function pilihFoto(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProsesFoto(true);
    try {
        const blob = await kecilkanFoto(file);
        setFoto({ blob, url: URL.createObjectURL(blob) });
    } catch (err) { alert(err.message); }
    finally { setProsesFoto(false); }
  }

  function ulang() {
    setTerkirim(false); setTempat(null); setMasalah(''); setCatatan(''); setFoto(null);
  }

  async function kirim(e) {
    e.preventDefault();
    if (!masalah) return alert('Pilih jenis masalah.');
    setMengirim(true);
    try {
      const id = crypto.randomUUID();
      const jalur = foto ? jalurFoto(profil.id, id) : null;
      if (foto) await simpanFotoAntrean(id, jalur, foto.blob);
      await simpanLokal('laporan', {
        id,
        foto_url: jalur,
        tempat_sampah_id: tempat.id,
        lokasi_id: tempat.lokasi_id,
        pelapor_id: profil.id,
        waktu: new Date().toISOString(),
        jenis_masalah: masalah,
        catatan: catatan.trim() || null,
        status: 'baru'
      });
      setTerkirim(true);
    } catch (err) {
      alert('Laporan gagal disimpan: ' + err.message);
    } finally {
      setMengirim(false);
    }
  }

  const judul = <JudulHalaman Ikon={Megaphone} judul="Lapor masalah" ket="Laporan langsung diteruskan ke petugas kebersihan" />;

  if (terkirim) return (
    <>{judul}<Sukses judul="Terima kasih!">
      <p>Laporan Anda {navigator.onLine ? 'terkirim' : 'tersimpan dan akan dikirim saat online'}.</p>
      <div className="baris-tombol">
        <Link to="/laporan" className="tombol sekunder">Lihat laporan</Link>
        <button className="tombol" onClick={ulang}>Lapor lagi</button>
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
      <div className="isian-foto">
        <span className="label-foto">Foto bukti (opsional)</span>
        {foto ? (
          <div className="pratinjau-foto">
            <img src={foto.url} alt="Pratinjau foto laporan" />
            <button type="button" className="tombol-ikon" onClick={() => setFoto(null)} aria-label="Hapus foto"><X /></button>
          </div>
        ) : (
          <label className="tombol garis ambil-foto" aria-busy={prosesFoto}>
            {prosesFoto ? <span className="putar" /> : <Camera />} {prosesFoto ? 'Memproses foto…' : 'Ambil / pilih foto'}
            <input type="file" accept="image/*" capture="environment" onChange={pilihFoto} hidden />
          </label>
        )}
      </div>
      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={() => setTempat(null)}>Batal</button>
        <button className="tombol besar" disabled={mengirim || prosesFoto}>{mengirim ? <span className="putar" /> : <Send />} Kirim laporan</button>
      </div>
    </form>
    </>
  );
}
