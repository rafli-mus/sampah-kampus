// Gambar QR tempat sampah dengan logo UIMSYA di tengah.
// Koreksi galat tingkat H (±30%) membuat QR tetap terbaca meski bagian tengah tertutup logo.
import urlLogo from './assets/logo-uimsya.png';

export const WARNA_QR = '#08401f';
// Lebar logo terhadap lebar QR. 22% menutup ±5% luas: jauh di bawah batas tingkat H.
export const PORSI_LOGO = 0.22;

let logo = null;
function muatLogo() {
  logo = logo || new Promise((ok, gagal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => gagal(new Error('Logo UIMSYA tidak dapat dimuat.'));
    img.src = urlLogo;
  });
  return logo;
}

// Pustaka QR dimuat hanya saat dibutuhkan agar aplikasi tetap ringan.
const pustaka = () => import('qrcode').then((m) => m.default || m);

// Kotak tempat logo: di tengah, sisi = PORSI_LOGO × ukuran (dibulatkan).
export function kotakLogo(ukuran, porsi = PORSI_LOGO) {
  const sisi = Math.round(ukuran * porsi);
  const xy = Math.round((ukuran - sisi) / 2);
  return { x: xy, y: xy, sisi };
}

// Menghasilkan <canvas> berisi QR + logo. `ukuran` dalam piksel.
export async function kanvasQR(kode, ukuran = 800) {
  const [QRCode, img] = await Promise.all([pustaka(), muatLogo()]);
  const kanvas = document.createElement('canvas');
  await QRCode.toCanvas(kanvas, kode, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: ukuran,
    color: { dark: WARNA_QR, light: '#ffffff' }
  });
  const ctx = kanvas.getContext('2d');
  const { x, y, sisi } = kotakLogo(kanvas.width);
  // Alas putih bulat dengan cincin emas, lalu logo
  const pusat = kanvas.width / 2;
  const jari = sisi / 2 + kanvas.width * 0.018;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(pusat, pusat, jari, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cd9a33';
  ctx.lineWidth = Math.max(2, kanvas.width * 0.008);
  ctx.beginPath(); ctx.arc(pusat, pusat, jari - ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
  const skala = Math.min(sisi / img.width, sisi / img.height);
  const w = img.width * skala, h = img.height * skala;
  ctx.drawImage(img, x + (sisi - w) / 2, y + (sisi - h) / 2, w, h);
  return kanvas;
}

export async function gambarQR(kode, ukuran) {
  return (await kanvasQR(kode, ukuran)).toDataURL('image/png');
}

export async function unduhQR(kode) {
  const a = document.createElement('a');
  a.href = await gambarQR(kode, 1000);
  a.download = `QR-${kode}.png`;
  a.click();
}
