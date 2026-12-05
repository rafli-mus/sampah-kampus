import { useEffect, useState } from 'react';
import PilihTempat from '../components/PilihTempat';
import { simpanLokal } from '../sinkron';
import { inspeksiTerakhir } from '../data';
import { LABEL, formatWaktu } from '../konstanta';
import { MODE_DEMO } from '../supabase';
import Sukses from '../components/Sukses';
import JudulHalaman from '../components/JudulHalaman';
import { ClipboardCheck, Trash2, History, CircleCheck, Wrench, Droplets, CircleHelp } from 'lucide-react';

const IKON_KONDISI = { baik: CircleCheck, rusak: Wrench, bocor: Droplets, hilang: CircleHelp };

export default function Inspeksi({ profil }) {
  const [tempat, setTempat] = useState(null);
  const [terakhir, setTerakhir] = useState(null);
  const [isi, setIsi] = useState(50);
  const [kondisi, setKondisi] = useState('baik');
  const [salahPilah, setSalahPilah] = useState(false);
  const [catatan, setCatatan] = useState('');
  const [selesai, setSelesai] = useState(null);

  useEffect(() => { if (tempat) inspeksiTerakhir(tempat.id).then(setTerakhir); }, [tempat]);

  function ulang() {
    setTempat(null); setTerakhir(null); setIsi(50); setKondisi('baik'); setSalahPilah(false); setCatatan('');
  }

  async function simpan(e) {
    e.preventDefault();
    await simpanLokal('inspeksi', {
      tempat_sampah_id: tempat.id,
      petugas_id: profil.id,
      waktu: new Date().toISOString(),
      tingkat_isi_persen: Number(isi),
      kondisi,
      salah_pilah: salahPilah,
      catatan: catatan.trim() || null
    });
    setSelesai(tempat.kode_qr);
    ulang();
  }

  const judul = <JudulHalaman Ikon={ClipboardCheck} judul="Inspeksi" ket="Catat tingkat isi dan kondisi tempat sampah" />;

  if (selesai) return (
    <>{judul}<Sukses judul="Inspeksi tersimpan">
      <p className="kode-besar">{selesai}</p>
      <p className="redup">{MODE_DEMO ? 'Tersimpan di perangkat (mode demo).' : navigator.onLine ? 'Sedang dikirim ke server.' : 'Akan dikirim otomatis saat online.'}</p>
      <button className="tombol besar" onClick={() => setSelesai(null)}>Pindai berikutnya</button>
    </Sukses></>
  );

  if (!tempat) return <>{judul}<PilihTempat judul="Pindai QR tempat sampah" onPilih={setTempat} /></>;

  return (
    <>{judul}
    <form className="kartu" onSubmit={simpan}>
      <InfoTempat tempat={tempat} />
      {terakhir && (
        <p className="info kecil">
          <History /><span>Inspeksi terakhir {formatWaktu(terakhir.waktu)} · isi {terakhir.tingkat_isi_persen}% · {LABEL.kondisi[terakhir.kondisi]}</span>
        </p>
      )}

      <div className="meter-isi" aria-hidden="true"><i style={{ width: isi + '%' }} className={isi >= 80 ? 'penuh' : isi >= 50 ? 'sedang' : ''} /><span>{isi}%</span></div>
      <label>Tingkat isi: <b>{isi}%</b>
        <input type="range" min="0" max="100" step="5" value={isi} onChange={(e) => setIsi(e.target.value)} />
      </label>
      <div className="pilihan-cepat persen">
        {[0, 25, 50, 75, 100].map((n) => (
          <button type="button" key={n} className={Number(isi) === n ? 'aktif' : ''} onClick={() => setIsi(n)}>{n}%</button>
        ))}
      </div>

      <fieldset>
        <legend>Kondisi fisik</legend>
        <div className="pilihan-ikon kecil-4">
          {Object.entries(LABEL.kondisi).map(([k, v]) => {
            const Ikon = IKON_KONDISI[k];
            return (
              <button type="button" key={k} aria-pressed={kondisi === k} className={(kondisi === k ? 'aktif' : '') + (k !== 'baik' ? ' buruk' : '')} onClick={() => setKondisi(k)}>
                <span><Ikon /></span>{v}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="sakelar">
        <input type="checkbox" checked={salahPilah} onChange={(e) => setSalahPilah(e.target.checked)} />
        <span>Ada sampah salah pilah<small>Contoh: plastik di tempat sampah organik</small></span>
        <i aria-hidden="true" />
      </label>

      <label>Catatan (opsional)
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} />
      </label>

      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={ulang}>Batal</button>
        <button className="tombol besar"><ClipboardCheck /> Simpan inspeksi</button>
      </div>
    </form>
    </>
  );
}

export function InfoTempat({ tempat }) {
  return (
    <div className="info-tempat">
      <span><Trash2 /></span>
      <div>
        <span className="nama">{tempat.lokasi?.nama}</span>
        <b>{tempat.kode_qr}</b>
        <span className="redup kecil">
          {LABEL.jenisTempat[tempat.jenis]}{tempat.kategori ? ' · ' + LABEL.kategori[tempat.kategori] : ''}{tempat.berlabel ? ' · berlabel' : ''}
        </span>
      </div>
    </div>
  );
}
