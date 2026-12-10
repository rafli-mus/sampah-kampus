// Menu navigasi per peran. Dipakai sidebar (desktop/tablet) dan menu bawah (HP).
import { House, Inbox, ScanLine, Megaphone, CalendarDays, Scale, ClipboardList, ChartColumn, Database, QrCode, Users, Settings } from 'lucide-react';
import { STAF, PENGELOLA } from './konstanta';

export function menuUntuk(peran) {
  const staf = STAF.includes(peran);
  const pengelola = PENGELOLA.includes(peran);
  const grup = [
    {
      grup: 'Utama',
      item: [
        { ke: '/', label: 'Beranda', ikon: House },
        { ke: '/laporan', label: 'Laporan', ikon: Inbox },
        staf
          ? { ke: '/inspeksi', label: 'Inspeksi', ikon: ScanLine, utama: true }
          : { ke: '/lapor', label: 'Lapor masalah', ikon: Megaphone, utama: true },
        { ke: '/info', label: 'Jadwal & info', ikon: CalendarDays }
      ]
    }
  ];
  if (staf) grup.push({
    grup: 'Lapangan',
    item: [
      { ke: '/timbulan', label: 'Timbulan sampah', ikon: Scale },
      { ke: '/survei', label: 'Survei lokasi', ikon: ClipboardList }
    ]
  });
  if (pengelola) grup.push({
    grup: 'Pengelolaan',
    item: [
      { ke: '/dashboard', label: 'Dashboard', ikon: ChartColumn },
      { ke: '/data', label: 'Data kampus', ikon: Database },
      { ke: '/qr', label: 'QR tempat sampah', ikon: QrCode },
      ...(peran === 'admin' ? [{ ke: '/pengguna', label: 'Pengguna', ikon: Users }] : [])
    ]
  });
  grup.push({ grup: 'Akun', item: [{ ke: '/pengaturan', label: 'Pengaturan akun', ikon: Settings }] });
  return grup;
}

// Menu bawah HP: maksimal 5 tombol, tombol pindai di tengah.
export function menuBawah(peran) {
  const semua = menuUntuk(peran).flatMap((g) => g.item);
  const cari = (ke) => semua.find((i) => i.ke === ke);
  const utama = semua.find((i) => i.utama);
  const keempat = cari('/dashboard') || cari('/timbulan') || cari('/info');
  return [cari('/'), cari('/laporan'), utama, keempat, { ...cari('/pengaturan'), label: 'Akun' }];
}
