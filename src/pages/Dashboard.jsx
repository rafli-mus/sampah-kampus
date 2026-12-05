import { useEffect, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { muatDashboard, unduhCSV } from '../data';
import { LABEL } from '../konstanta';
import { MODE_DEMO } from '../supabase';
import { SkeletonDashboard } from '../components/Skeleton';
import JudulHalaman from '../components/JudulHalaman';
import {
  ChartColumn, RefreshCw, Building2, Trash2, CircleCheck, Recycle, Tag, Gauge, Inbox, Hourglass, Timer,
  ClipboardCheck, Scale, Map as IkonPeta, Download, FileSpreadsheet, Trophy, Info, TriangleAlert
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
ChartJS.defaults.font.family = "'Plus Jakarta Sans Variable', system-ui, sans-serif";
ChartJS.defaults.color = '#5f6b65';
ChartJS.defaults.plugins.tooltip.backgroundColor = '#10201a';
ChartJS.defaults.plugins.tooltip.padding = 10;
ChartJS.defaults.plugins.tooltip.cornerRadius = 10;

// Palet kategori (urutan tetap) dan palet status — sudah divalidasi untuk buta warna.
const WARNA_KATEGORI = {
  organik: '#008a17', anorganik: '#257de0', kertas: '#f2a600',
  plastik: '#f47230', b3: '#ec4647', residu: '#6a4ce2'
};
const STATUS = { baik: '#0aac23', perhatian: '#fbb315', serius: '#f18a59', kritis: '#dc3c3d' };
const WARNA_KONDISI = { baik: STATUS.baik, bocor: STATUS.serius, rusak: STATUS.kritis, hilang: '#6b6b6b' };

function senin(tanggal) {
  const d = new Date(tanggal + 'T00:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const fmtTgl = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState('');
  const [rentang, setRentang] = useState(8); // minggu

  function muat() {
    setGalat('');
    muatDashboard().then(setD).catch((e) => setGalat(e.message));
  }
  useEffect(muat, []);

  const h = useMemo(() => d && hitung(d, rentang), [d, rentang]);

  if (galat) return <div className="kartu"><p className="peringatan"><TriangleAlert /><span>Gagal memuat dashboard: {galat}</span></p>
    <p className="redup">{navigator.onLine ? '' : 'Dashboard membutuhkan internet.'}</p>
    <button className="tombol" onClick={muat}><RefreshCw /> Coba lagi</button></div>;
  if (!h) return <SkeletonDashboard />;

  const opsiBar = (judulY, tumpuk = false, horizontal = false) => ({
    indexAxis: horizontal ? 'y' : 'x',
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: tumpuk ? 'index' : 'nearest', intersect: !tumpuk },
    plugins: { legend: { display: tumpuk, position: 'bottom', labels: { boxWidth: 12, boxHeight: 12 } } },
    scales: {
      x: { stacked: tumpuk, border: { display: false }, grid: { display: horizontal, color: '#edf1ee' }, title: { display: horizontal, text: judulY } },
      y: { stacked: tumpuk, beginAtZero: true, border: { display: false }, grid: { display: !horizontal, color: '#edf1ee' }, title: { display: !horizontal, text: judulY } }
    }
  });

  return (
    <div>
      <JudulHalaman Ikon={ChartColumn} judul="Dashboard" ket="Ringkasan kondisi sampah kampus UIMSYA">
        <button className="tombol garis kecil" onClick={muat} aria-label="Muat ulang"><RefreshCw /></button>
      </JudulHalaman>
      {MODE_DEMO && <p className="info kecil"><Info /><span>Mode demo: angka di bawah berasal dari data contoh.</span></p>}

      <div className="judul-bagian"><h2>Sarana</h2></div>
      <div className="grid-angka">
        <Angka Ikon={Building2} warna="hijau" nilai={h.jumlahLokasi} label="Lokasi terdata" />
        <Angka Ikon={Trash2} warna="hijau" nilai={h.jumlahTempat} label="Tempat sampah" />
        <Angka Ikon={CircleCheck} warna="biru" nilai={h.pctAda + '%'} persen={h.pctAda} label="Lokasi punya tempat sampah" />
        <Angka Ikon={Recycle} warna="biru" nilai={h.pctTerpilah + '%'} persen={h.pctTerpilah} label="Lokasi terpilah" />
        <Angka Ikon={Tag} warna="biru" nilai={h.pctBerlabel + '%'} persen={h.pctBerlabel} label="Lokasi berlabel" />
        <Angka Ikon={Gauge} warna="emas" nilai={h.penuh} label="Unit hampir penuh (≥80%)" status={h.penuh ? 'perhatian' : null} />
      </div>

      <div className="judul-bagian"><h2>Laporan warga</h2></div>
      <div className="grid-angka">
        <Angka Ikon={Inbox} warna="merah" nilai={h.lap.baru} label="Laporan baru" status={h.lap.baru ? 'serius' : null} />
        <Angka Ikon={Hourglass} warna="emas" nilai={h.lap.diproses} label="Sedang diproses" />
        <Angka Ikon={CircleCheck} warna="hijau" nilai={h.lap.selesai} label="Selesai" />
        <Angka Ikon={Timer} warna="toska" nilai={h.rataJam === null ? '-' : h.rataJam < 48 ? h.rataJam + ' jam' : Math.round(h.rataJam / 24) + ' hari'} label="Rata-rata penanganan" />
      </div>

      <section className="kartu">
        <div className="kepala-kartu"><ClipboardCheck /><h2>Kondisi tempat sampah</h2><small>Inspeksi terakhir</small></div>
        <div className="grafik pendek">
          <Bar data={{
            labels: h.kondisi.map(([k]) => LABEL.kondisi[k]),
            datasets: [{
              label: 'Jumlah unit', data: h.kondisi.map(([, n]) => n),
              backgroundColor: h.kondisi.map(([k]) => WARNA_KONDISI[k]), borderRadius: 4, barThickness: 22
            }]
          }} options={opsiBar('Jumlah unit', false, true)} />
        </div>
        <p className="catatan-grafik">{h.belumDiinspeksi} unit belum pernah diinspeksi · {h.salahPilah} unit terakhir ditemukan salah pilah.</p>
      </section>

      <section className="kartu">
        <div className="kepala-kartu">
          <Scale /><h2>Timbulan per minggu</h2>
          <select value={rentang} onChange={(e) => setRentang(Number(e.target.value))} className="kecil" aria-label="Rentang waktu" style={{ width: 'auto', padding: '7px 32px 7px 10px', backgroundPosition: 'right 8px center' }}>
            <option value={4}>4 minggu</option><option value={8}>8 minggu</option><option value={26}>6 bulan</option>
          </select>
        </div>
        <div className="grafik">
          <Bar data={{
            labels: h.minggu.map((m) => fmtTgl(m)),
            datasets: h.kategoriAda.map((k) => ({
              label: LABEL.kategori[k], data: h.minggu.map((m) => h.perMinggu[m]?.[k] || 0),
              backgroundColor: WARNA_KATEGORI[k], borderColor: '#fff', borderWidth: { top: 2 }, borderSkipped: false, maxBarThickness: 36
            }))
          }} options={opsiBar('kg', true)} />
        </div>
        <p className="catatan-grafik">
          <b style={{ color: 'var(--teks)' }}>Total {h.totalKg.toFixed(0)} kg</b> ·
          {' '}{h.komposisi.map(([k, kg]) => `${LABEL.kategori[k]} ${pct(kg, h.totalKg)}%`).join(' · ')}
        </p>
      </section>

      <section className="kartu">
        <div className="kepala-kartu"><Trophy /><h2>Lokasi sampah terbanyak</h2><small>{rentang} minggu</small></div>
        <div className="grafik" style={{ height: 40 + h.peringkat.length * 30 }}>
          <Bar data={{
            labels: h.peringkat.map(([n]) => n),
            datasets: [{ label: 'Berat (kg)', data: h.peringkat.map(([, kg]) => +kg.toFixed(1)), backgroundColor: '#0d8a43', borderRadius: 6, barThickness: 18 }]
          }} options={opsiBar('kg', false, true)} />
        </div>
      </section>

      <section className="kartu">
        <div className="kepala-kartu"><IkonPeta /><h2>Peta kondisi</h2></div>
        {h.titik.length ? (
          <>
            <MapContainer bounds={h.batasPeta} className="peta" scrollWheelZoom={false}>
              <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {h.titik.map((t) => (
                <CircleMarker key={t.id} center={[t.lat, t.lng]} radius={11}
                  pathOptions={{ color: '#fff', weight: 2, fillColor: STATUS[t.status], fillOpacity: 0.95 }}>
                  <Popup>
                    <b>{t.nama}</b><br />
                    {t.unit} unit · rata-rata isi {t.rataIsi}%<br />
                    {t.masalah ? `${t.masalah} unit bermasalah` : 'Semua unit baik'}
                    {t.laporanAktif ? <><br />{t.laporanAktif} laporan belum selesai</> : null}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
            <div className="legenda">
              <span><i style={{ background: STATUS.baik }} />✓ Baik</span>
              <span><i style={{ background: STATUS.perhatian }} />! Hampir penuh</span>
              <span><i style={{ background: STATUS.serius }} />!! Ada laporan</span>
              <span><i style={{ background: STATUS.kritis }} />✕ Rusak/hilang</span>
            </div>
          </>
        ) : <p className="redup">Isi koordinat latitude/longitude pada tabel lokasi untuk menampilkan peta.</p>}
      </section>

      <section className="kartu">
        <div className="kepala-kartu"><Download /><h2>Ekspor data</h2><small>CSV · bisa dibuka di Excel</small></div>
        <div className="grid-tombol">
          <Ekspor judul="Inspeksi terakhir" onClick={() => unduhCSV('inspeksi_terakhir.csv', d.inspeksiTerbaru)} />
          <Ekspor judul="Timbulan" onClick={() => unduhCSV('timbulan_sampah.csv', d.timbulan.map((t) => ({ ...t, lokasi: h.namaLokasi[t.lokasi_id] })))} />
          <Ekspor judul="Laporan" onClick={() => unduhCSV('laporan.csv', d.laporan.map((l) => ({ ...l, lokasi: h.namaLokasi[l.lokasi_id] })))} />
          <Ekspor judul="Survei lokasi" onClick={() => unduhCSV('survei_lokasi.csv', d.surveiTerbaru)} />
        </div>
      </section>
    </div>
  );
}

function Angka({ Ikon, warna, nilai, label, status, persen }) {
  return (
    <div className={'angka' + (status ? ' status-' + status : '')}>
      {Ikon && <span className={'ikon-bulat ' + warna}><Ikon /></span>}
      <b>{nilai}</b>
      {persen !== undefined && <span className="bar" aria-hidden="true"><i style={{ width: persen + '%' }} /></span>}
      <span>{label}</span>
    </div>
  );
}

function Ekspor({ judul, onClick }) {
  return (
    <button className="tombol sekunder tombol-ekspor" onClick={onClick}>
      <FileSpreadsheet /><span>{judul}<small>Unduh .csv</small></span>
    </button>
  );
}

function hitung(d, rentangMinggu) {
  const namaLokasi = Object.fromEntries(d.lokasi.map((l) => [l.id, l.nama]));
  const tempatAktif = d.tempat.filter((t) => !t.deleted_at);

  // Survei
  const s = d.surveiTerbaru;
  const pctAda = pct(s.filter((x) => x.ada_tempat_sampah).length, s.length);
  const pctTerpilah = pct(s.filter((x) => x.terpilah).length, s.length);
  const pctBerlabel = pct(s.filter((x) => x.berlabel).length, s.length);

  // Inspeksi
  const hitungKondisi = { baik: 0, bocor: 0, rusak: 0, hilang: 0 };
  d.inspeksiTerbaru.forEach((i) => { hitungKondisi[i.kondisi] = (hitungKondisi[i.kondisi] || 0) + 1; });
  const kondisi = Object.entries(hitungKondisi);
  const penuh = d.inspeksiTerbaru.filter((i) => i.tingkat_isi_persen >= 80).length;
  const salahPilah = d.inspeksiTerbaru.filter((i) => i.salah_pilah).length;
  const belumDiinspeksi = Math.max(0, tempatAktif.length - d.inspeksiTerbaru.length);

  // Laporan
  const lap = { baru: 0, diproses: 0, selesai: 0 };
  d.laporan.forEach((l) => { lap[l.status]++; });
  const durasi = d.laporan.filter((l) => l.status === 'selesai' && l.selesai_pada)
    .map((l) => (new Date(l.selesai_pada) - new Date(l.waktu)) / 3600000);
  const rataJam = durasi.length ? Math.round(durasi.reduce((a, b) => a + b, 0) / durasi.length) : null;

  // Timbulan
  const batas = senin(new Date(Date.now() - (rentangMinggu - 1) * 7 * 86400000).toISOString().slice(0, 10));
  const tb = d.timbulan.filter((t) => t.tanggal >= batas);
  const perMinggu = {}, perKategori = {}, perLokasi = {};
  tb.forEach((t) => {
    const m = senin(t.tanggal), kg = Number(t.berat_kg);
    perMinggu[m] = perMinggu[m] || {};
    perMinggu[m][t.kategori] = (perMinggu[m][t.kategori] || 0) + kg;
    perKategori[t.kategori] = (perKategori[t.kategori] || 0) + kg;
    perLokasi[t.lokasi_id] = (perLokasi[t.lokasi_id] || 0) + kg;
  });
  const minggu = [];
  for (let m = batas; m <= senin(new Date().toISOString().slice(0, 10));) {
    minggu.push(m);
    const x = new Date(m + 'T00:00:00'); x.setDate(x.getDate() + 7); m = x.toISOString().slice(0, 10);
  }
  const kategoriAda = Object.keys(WARNA_KATEGORI).filter((k) => perKategori[k]);
  const totalKg = Object.values(perKategori).reduce((a, b) => a + b, 0);
  const komposisi = kategoriAda.map((k) => [k, perKategori[k]]).sort((a, b) => b[1] - a[1]);
  const peringkat = Object.entries(perLokasi).map(([id, kg]) => [namaLokasi[id] || '?', kg]).sort((a, b) => b[1] - a[1]).slice(0, 8);

  // Peta: status terburuk per lokasi
  const aktifPerLokasi = {};
  d.laporan.filter((l) => l.status !== 'selesai').forEach((l) => { aktifPerLokasi[l.lokasi_id] = (aktifPerLokasi[l.lokasi_id] || 0) + 1; });
  const titik = d.lokasi.filter((l) => l.latitude && l.longitude && !l.deleted_at).map((l) => {
    const ins = d.inspeksiTerbaru.filter((i) => i.lokasi_id === l.id);
    const masalah = ins.filter((i) => i.kondisi !== 'baik').length;
    const rataIsi = ins.length ? Math.round(ins.reduce((a, i) => a + i.tingkat_isi_persen, 0) / ins.length) : 0;
    const laporanAktif = aktifPerLokasi[l.id] || 0;
    const status = masalah ? 'kritis' : laporanAktif ? 'serius' : ins.some((i) => i.tingkat_isi_persen >= 80) ? 'perhatian' : 'baik';
    return { id: l.id, nama: l.nama, lat: l.latitude, lng: l.longitude, unit: ins.length, masalah, rataIsi, laporanAktif, status };
  });
  const lat = titik.map((t) => t.lat), lng = titik.map((t) => t.lng);
  const batasPeta = titik.length ? [[Math.min(...lat) - 0.0005, Math.min(...lng) - 0.0005], [Math.max(...lat) + 0.0005, Math.max(...lng) + 0.0005]] : null;

  return {
    namaLokasi, jumlahLokasi: d.lokasi.length, jumlahTempat: tempatAktif.length,
    pctAda, pctTerpilah, pctBerlabel, kondisi, penuh, salahPilah, belumDiinspeksi,
    lap, rataJam, minggu, perMinggu, kategoriAda, totalKg, komposisi, peringkat, titik, batasPeta
  };
}
