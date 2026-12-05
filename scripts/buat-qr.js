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
const kartu = [];
for (const { kode, lokasi } of daftar) {
  await QRCode.toFile(new URL(kode + '.png', keluar).pathname, kode, { width: 400, margin: 2, errorCorrectionLevel: 'M' });
  kartu.push(`<div class="stiker"><img src="${kode}.png"><b>${kode}</b><small>${lokasi}</small><em>Pindai untuk lapor · Sampah Kampus UIMSYA</em></div>`);
}
fs.writeFileSync(new URL('cetak.html', keluar), `<!doctype html><meta charset="utf-8"><title>Stiker QR</title>
<style>body{font-family:sans-serif;margin:10mm}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}
.stiker{border:1px dashed #999;padding:4mm;text-align:center;break-inside:avoid;display:flex;flex-direction:column;align-items:center}
.stiker img{width:45mm}.stiker b{font-size:11pt}.stiker small{color:#444}.stiker em{font-size:7pt;color:#2e7d32;margin-top:2mm}</style>
<div class="grid">${kartu.join('')}</div>`);
console.log('Selesai: ' + daftar.length + ' QR dibuat di folder qr/ (buka qr/cetak.html untuk mencetak)');
