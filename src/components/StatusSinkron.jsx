import { useEffect, useState } from 'react';
import { pantauStatus, sinkronkan } from '../sinkron';
import { MODE_DEMO } from '../supabase';

export function useStatusSinkron() {
  const [s, setS] = useState(null);
  useEffect(() => pantauStatus(setS), []);
  return s;
}

export default function StatusSinkron() {
  const s = useStatusSinkron();
  if (!s) return null;
  let kelas = 'ok', teks = 'Tersinkron';
  if (MODE_DEMO) { kelas = 'demo'; teks = 'Mode demo'; }
  else if (!s.online) { kelas = 'offline'; teks = s.tertunda ? `Offline · ${s.tertunda} menunggu` : 'Offline'; }
  else if (s.berjalan) { kelas = 'proses'; teks = 'Menyinkron…'; }
  else if (s.galat) { kelas = 'galat'; teks = 'Gagal sinkron'; }
  else if (s.tertunda) { kelas = 'proses'; teks = `${s.tertunda} menunggu sinkron`; }
  return (
    <button className={'status-sinkron ' + kelas} onClick={() => sinkronkan()} title={s.galat || 'Ketuk untuk sinkron sekarang'}>
      <span className="titik" />{teks}
    </button>
  );
}
