// Menangkap tawaran pasang aplikasi dari Chrome agar bisa dipicu lewat tombol sendiri.
import { useEffect, useState } from 'react';

let tawaran = null;
const pendengar = new Set();
const kabari = () => pendengar.forEach((fn) => fn());

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  tawaran = e;
  kabari();
});
window.addEventListener('appinstalled', () => { tawaran = null; kabari(); });

export const sudahTerpasang = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

export function usePasang() {
  const [, render] = useState(0);
  useEffect(() => {
    const fn = () => render((x) => x + 1);
    pendengar.add(fn);
    return () => pendengar.delete(fn);
  }, []);
  return {
    bisa: Boolean(tawaran),
    terpasang: sudahTerpasang(),
    async pasang() {
      if (!tawaran) return false;
      tawaran.prompt();
      const { outcome } = await tawaran.userChoice;
      if (outcome === 'accepted') tawaran = null;
      kabari();
      return outcome === 'accepted';
    }
  };
}
