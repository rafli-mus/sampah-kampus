import { useEffect, useState } from 'react';
import PilihTempat from '../components/PilihTempat';
import { simpanLokal } from '../sinkron';
import { inspeksiTerakhir } from '../data';
import { LABEL, formatWaktu } from '../konstanta';
import { MODE_DEMO } from '../supabase';
import Sukses from '../components/Sukses';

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

  if (selesai) return (
    <Sukses judul="Inspeksi tersimpan">
      <p className="kode-besar">{selesai}</p>
      <p className="redup">{MODE_DEMO ? 'Tersimpan di perangkat (mode demo).' : navigator.onLine ? 'Sedang dikirim ke server.' : 'Akan dikirim otomatis saat online.'}</p>
      <button className="tombol besar" onClick={() => setSelesai(null)}>Pindai berikutnya</button>
    </Sukses>
  );

  if (!tempat) return <PilihTempat judul="Pindai QR tempat sampah" onPilih={setTempat} />;

  return (
    <form className="kartu" onSubmit={simpan}>
      <h2>Inspeksi</h2>
      <InfoTempat tempat={tempat} />
      {terakhir && (
        <p className="info kecil">
          Terakhir: {formatWaktu(terakhir.waktu)} · isi {terakhir.tingkat_isi_persen}% · {LABEL.kondisi[terakhir.kondisi]}
        </p>
      )}

      <div className="meter-isi" aria-hidden="true"><i style={{ width: isi + '%' }} className={isi >= 80 ? 'penuh' : isi >= 50 ? 'sedang' : ''} /><span>{isi}%</span></div>
      <label>Tingkat isi: <b>{isi}%</b>
        <input type="range" min="0" max="100" step="5" value={isi} onChange={(e) => setIsi(e.target.value)} />
      </label>
      <div className="pilihan-cepat">
        {[0, 25, 50, 75, 100].map((n) => (
          <button type="button" key={n} className={Number(isi) === n ? 'aktif' : ''} onClick={() => setIsi(n)}>{n}%</button>
        ))}
      </div>

      <fieldset>
        <legend>Kondisi</legend>
        <div className="pilihan-cepat">
          {Object.entries(LABEL.kondisi).map(([k, v]) => (
            <button type="button" key={k} className={kondisi === k ? 'aktif' : ''} onClick={() => setKondisi(k)}>{v}</button>
          ))}
        </div>
      </fieldset>

      <label className="centang">
        <input type="checkbox" checked={salahPilah} onChange={(e) => setSalahPilah(e.target.checked)} />
        Ada sampah salah pilah
      </label>

      <label>Catatan (opsional)
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} />
      </label>

      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={ulang}>Batal</button>
        <button className="tombol besar">Simpan inspeksi</button>
      </div>
    </form>
  );
}

export function InfoTempat({ tempat }) {
  return (
    <div className="info-tempat">
      <b>{tempat.kode_qr}</b>
      <span>{tempat.lokasi?.nama}</span>
      <span className="redup kecil">
        {LABEL.jenisTempat[tempat.jenis]}{tempat.kategori ? ' · ' + LABEL.kategori[tempat.kategori] : ''}{tempat.berlabel ? ' · berlabel' : ''}
      </span>
    </div>
  );
}
