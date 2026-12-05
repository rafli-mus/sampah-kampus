import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { CameraOff } from 'lucide-react';

// Kamera hanya bisa dibuka di alamat HTTPS atau localhost.
export default function Pemindai({ onHasil }) {
  const [galat, setGalat] = useState('');
  const sudah = useRef(false);

  useEffect(() => {
    const pemindai = new Html5Qrcode('area-pindai', { verbose: false });
    let berhenti = false;
    pemindai
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (teks) => {
          if (sudah.current) return;
          sudah.current = true;
          if (navigator.vibrate) navigator.vibrate(80);
          pemindai.stop().catch(() => {}).finally(() => onHasil(teks));
        },
        () => {}
      )
      .then(() => { if (berhenti) pemindai.stop().catch(() => {}); })
      .catch(() => setGalat('Kamera tidak dapat dibuka. Izinkan akses kamera, atau ketik kode secara manual.'));
    return () => {
      berhenti = true;
      try { if (pemindai.isScanning) pemindai.stop().catch(() => {}); } catch { /* abaikan */ }
    };
  }, []);

  return (
    <div>
      <div id="area-pindai" className="area-pindai" />
      {galat && <div className="galat-kamera" role="alert"><CameraOff /><b>Kamera tidak dapat dibuka</b><span>Izinkan akses kamera, atau ketik kode di bawah.</span></div>}
    </div>
  );
}
