// Membuat ikon PNG aplikasi (tempat sampah putih di atas hijau) tanpa pustaka tambahan.
// Jalankan: node scripts/buat-ikon.js
import fs from 'fs';
import zlib from 'zlib';

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function ikon(n, maskable) {
  const px = Buffer.alloc(n * (n * 4 + 1));
  const S = n / 100; // koordinat dalam skala 0..100
  const r = maskable ? 0 : 22;
  const dalam = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  for (let j = 0; j < n; j++) {
    px[j * (n * 4 + 1)] = 0;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / S, y = (j + 0.5) / S;
      // latar hijau bersudut bulat
      const cx = Math.min(Math.max(x, r), 100 - r), cy = Math.min(Math.max(y, r), 100 - r);
      const latar = r === 0 || (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
      // tempat sampah: tutup, pegangan, badan meruncing, garis-garis
      const k = maskable ? 0.8 : 1, ox = 50 - 50 * k, oy = 50 - 50 * k;
      const X = (x - ox) / k, Y = (y - oy) / k;
      const tutup = dalam(X, Y, 26, 27, 74, 34);
      const pegangan = dalam(X, Y, 42, 21, 58, 27) && !dalam(X, Y, 46, 24, 54, 27);
      const lebar = 21 - (Y - 38) * 0.08;
      const badan = Y >= 38 && Y <= 80 && Math.abs(X - 50) <= lebar;
      const garis = badan && Y >= 45 && Y <= 73 && [40, 50, 60].some((g) => Math.abs(X - g) <= 2.2);
      const putih = (tutup || pegangan || badan) && !garis;
      const o = j * (n * 4 + 1) + 1 + i * 4;
      if (!latar) { px[o + 3] = 0; continue; }
      const [R, G, B] = putih ? [255, 255, 255] : [46, 125, 50];
      px[o] = R; px[o + 1] = G; px[o + 2] = B; px[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(n, 0); ihdr.writeUInt32BE(n, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(px)), chunk('IEND', Buffer.alloc(0))]);
}

const out = (f) => new URL('../public/' + f, import.meta.url);
fs.writeFileSync(out('icon-192.png'), ikon(192, false));
fs.writeFileSync(out('icon-512.png'), ikon(512, false));
fs.writeFileSync(out('icon-maskable-512.png'), ikon(512, true));
fs.writeFileSync(out('apple-touch-icon.png'), ikon(180, true));
console.log('Ikon dibuat di public/');
