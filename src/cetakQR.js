// Cetak stiker QR tempat sampah (2 per A4) langsung dari aplikasi.
// Lembar dibuat di <div id="area-cetak">; CSS @media print menyembunyikan sisa halaman.
import { gambarQR } from './qr';

const aman = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Satu stiker = setengah A4, isi hanya QR berlogo. daftar: [{ kode_qr }]
export function htmlStiker(daftar, gambar) {
  return daftar.map((t, i) => `<div class="stiker"><img class="qr" src="${gambar[i]}" alt="QR ${aman(t.kode_qr)}"></div>`).join('');
}

export async function cetakStiker(daftar) {
  if (!daftar.length) throw new Error('Tidak ada tempat sampah untuk dicetak.');
  const gambar = await Promise.all(daftar.map((t) => gambarQR(t.kode_qr, 1500)));

  document.getElementById('area-cetak')?.remove();
  const area = document.createElement('div');
  area.id = 'area-cetak';
  area.innerHTML = htmlStiker(daftar, gambar);
  document.body.appendChild(area);
  document.body.classList.add('cetak-qr');

  // Tunggu semua gambar siap agar tidak tercetak kosong
  await Promise.all([...area.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));

  const bersihkan = () => {
    document.body.classList.remove('cetak-qr');
    area.remove();
    window.removeEventListener('afterprint', bersihkan);
  };
  window.addEventListener('afterprint', bersihkan);
  window.print();
  // Beberapa browser HP tidak memicu afterprint
  setTimeout(() => { if (document.body.contains(area)) bersihkan(); }, 60000);
}
