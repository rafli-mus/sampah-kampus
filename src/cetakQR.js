// Cetak stiker QR tempat sampah (A4, 3 kolom) langsung dari aplikasi.
// Lembar dibuat di <div id="area-cetak">; CSS @media print menyembunyikan sisa halaman.
import { gambarQR } from './qr';
import urlLogo from './assets/logo-uimsya.png';

const aman = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// daftar: [{ kode_qr, lokasi, posisi }]
export function htmlStiker(daftar, gambar) {
  return daftar.map((t, i) => `<div class="stiker">
  <header><img src="${urlLogo}" alt=""><span><b>SiBersih</b><small>Universitas KH. Mukhtar Syafaat</small></span></header>
  <img class="qr" src="${gambar[i]}" alt="QR ${aman(t.kode_qr)}">
  <code>${aman(t.kode_qr)}</code>
  ${t.lokasi ? `<span class="lokasi">${aman(t.lokasi)}</span>` : ''}
  ${t.posisi ? `<span class="posisi">${aman(t.posisi)}</span>` : ''}
  <footer>Penuh, rusak, atau berserakan? <b>Pindai &amp; laporkan</b></footer>
</div>`).join('');
}

export async function cetakStiker(daftar) {
  if (!daftar.length) throw new Error('Tidak ada tempat sampah untuk dicetak.');
  const gambar = await Promise.all(daftar.map((t) => gambarQR(t.kode_qr, 600)));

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
