// Menutup layar pembuka di index.html; tampil minimal sebentar agar animasinya terlihat utuh.
const MIN_MS = 1400;
let sudah = false;

export function tutupSplash() {
  if (sudah) return;
  sudah = true;
  const el = document.getElementById('splash');
  if (!el) return;
  const sisa = Math.max(0, MIN_MS - performance.now());
  setTimeout(() => {
    el.classList.add('tutup');
    setTimeout(() => el.remove(), 500);
  }, sisa);
}
