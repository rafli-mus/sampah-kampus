import { useEffect, useState } from 'react';
import { CloudCheck, CloudUpload, WifiOff, RefreshCw, TriangleAlert } from 'lucide-react';
import { pantauStatus, sinkronkan } from '../sinkron';

export function useStatusSinkron() {
  const [s, setS] = useState(null);
  useEffect(() => pantauStatus(setS), []);
  return s;
}

export default function StatusSinkron() {
  const s = useStatusSinkron();
  if (!s) return null;
  let kelas = 'ok', teks = 'Tersinkron', Ikon = CloudCheck;
  if (!s.online) { kelas = 'offline'; teks = s.tertunda ? `Offline · ${s.tertunda}` : 'Offline'; Ikon = WifiOff; }
  else if (s.berjalan) { kelas = 'proses'; teks = 'Menyinkron'; Ikon = RefreshCw; }
  else if (s.galat) { kelas = 'galat'; teks = 'Gagal sinkron'; Ikon = TriangleAlert; }
  else if (s.tertunda) { kelas = 'proses'; teks = `${s.tertunda} menunggu`; Ikon = CloudUpload; }
  return (
    <button className={'status-sinkron ' + kelas} onClick={() => sinkronkan()} title={s.galat || 'Ketuk untuk sinkron sekarang'}>
      <Ikon size={15} className={s.berjalan ? 'berputar' : ''} />{teks}
    </button>
  );
}
