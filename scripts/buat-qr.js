// Membuat gambar QR untuk setiap tempat sampah + halaman siap cetak (stiker).
// Jalankan: node scripts/buat-qr.js
// Hasil: folder qr/ berisi PNG per kode dan qr/cetak.html (buka di browser lalu Cetak).
// Sumber kode: src/dataContoh.js. Untuk data asli, ekspor tabel tempat_sampah dari
// Supabase sebagai CSV lalu jalankan: node scripts/buat-qr.js tempat_sampah.csv
import fs from 'fs';
import QRCode from 'qrcode';
import { TEMPAT_SAMPAH, LOKASI } from '../src/dataContoh.js';

let daftar;
const csv = process.argv[2];
if (csv) {
  const [kepala, ...baris] = fs.readFileSync(csv, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
  const kolom = kepala.split(',');
  const iKode = kolom.indexOf('kode_qr');
  if (iKode < 0) throw new Error('CSV harus punya kolom kode_qr');
  daftar = baris.map((b) => ({ kode: b.split(',')[iKode].replace(/"/g, ''), lokasi: '' }));
} else {
  const nama = Object.fromEntries(LOKASI.map((l) => [l.id, l.nama]));
  daftar = TEMPAT_SAMPAH.map((t) => ({ kode: t.kode_qr, lokasi: nama[t.lokasi_id] }));
}

const keluar = new URL('../qr/', import.meta.url);
fs.mkdirSync(keluar, { recursive: true });
fs.copyFileSync(new URL('../public/logo-uimsya.png', import.meta.url), new URL('logo-uimsya.png', keluar));
const kartu = [];
for (const { kode, lokasi } of daftar) {
  await QRCode.toFile(new URL(kode + '.png', keluar).pathname, kode, { width: 400, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#08401f' } });
  kartu.push(`<div class="stiker">
  <header><img src="logo-uimsya.png" alt=""><span><b>Sampah Kampus</b><small>Universitas KH. Mukhtar Syafaat</small></span></header>
  <img class="qr" src="${kode}.png" alt="QR ${kode}">
  <code>${kode}</code>
  ${lokasi ? `<span class="lokasi">${lokasi}</span>` : ''}
  <footer>Penuh, rusak, atau berserakan? <b>Pindai &amp; laporkan</b></footer>
</div>`);
}
fs.writeFileSync(new URL('cetak.html', keluar), `<!doctype html><html lang="id"><meta charset="utf-8"><title>Stiker QR · Sampah Kampus UIMSYA</title>
<style>
@page{size:A4;margin:10mm}
*{box-sizing:border-box}
body{font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;margin:0;color:#10201a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.petunjuk{margin:10mm 10mm 0;padding:10px 14px;border-radius:10px;background:#e6f4ec;color:#0f6735;font-size:13px}
@media print{.petunjuk{display:none}}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;padding:10mm}
@media print{.grid{padding:0}}
.stiker{border:1.5px solid #0f6735;border-radius:4mm;overflow:hidden;text-align:center;break-inside:avoid;display:flex;flex-direction:column;align-items:center;background:#fff}
.stiker header{display:flex;align-items:center;gap:2.5mm;width:100%;padding:2.5mm 3mm;background:#0a5029;color:#fff;text-align:left;border-bottom:1.2mm solid #cd9a33}
.stiker header img{width:9mm;height:9mm;object-fit:contain;background:#fff;border-radius:50%;padding:.8mm}
.stiker header span{display:flex;flex-direction:column;line-height:1.15}
.stiker header b{font-size:10pt}
.stiker header small{font-size:5.6pt;letter-spacing:.06em;text-transform:uppercase;color:#f0d595;font-weight:700}
.stiker .qr{width:40mm;height:40mm;margin:3mm 0 1.5mm}
.stiker code{font-family:ui-monospace,Menlo,monospace;font-size:8.5pt;font-weight:700;color:#0f6735;background:#e6f4ec;padding:.6mm 2mm;border-radius:1.5mm}
.stiker .lokasi{font-size:8pt;color:#3c4a43;margin-top:1mm;font-weight:600}
.stiker footer{width:100%;margin-top:auto;padding:2mm;font-size:6.5pt;color:#3c4a43;background:#f2faf5;border-top:1px solid #e2e8e4;margin-top:2.5mm}
.stiker footer b{color:#0f6735}
</style>
<p class="petunjuk">Tekan Ctrl+P (atau menu Cetak) untuk mencetak. Gunakan kertas stiker A4; aktifkan "Grafik latar belakang".</p>
<div class="grid">${kartu.join('')}</div></html>`);
console.log('Selesai: ' + daftar.length + ' QR dibuat di folder qr/ (buka qr/cetak.html untuk mencetak)');
