import { NavLink, useLocation } from 'react-router-dom';
import { Download, ChevronRight } from 'lucide-react';
import { menuUntuk, menuBawah } from '../menu';
import { LABEL } from '../konstanta';
import { usePasang } from '../pasang';
import StatusSinkron from './StatusSinkron';
import Logo from './Logo';

// Halaman yang memakai lebar penuh di desktop; sisanya (formulir) dibatasi agar mudah dibaca.
const HALAMAN_LEBAR = ['/', '/dashboard', '/laporan', '/data', '/pengguna', '/info'];

export const inisial = (nama) => (nama || '?').split(' ').filter(Boolean).map((k) => k[0]).slice(0, 2).join('').toUpperCase();

export default function Kerangka({ profil, children }) {
  const { pathname } = useLocation();
  const grup = menuUntuk(profil.peran);
  const aktif = grup.flatMap((g) => g.item.map((i) => ({ ...i, grup: g.grup }))).find((i) => i.ke === pathname);
  const lebar = HALAMAN_LEBAR.includes(pathname);

  return (
    <div className="aplikasi">
      <aside className="sidebar" aria-label="Menu utama">
        <NavLink to="/" className="sidebar-merek" aria-label="Beranda Sampah Kampus UIMSYA">
          <Logo ukuran={38} alt="" />
          <span><b>Sampah Kampus</b><small>UIMSYA Blokagung</small></span>
        </NavLink>

        <nav className="sidebar-nav">
          {grup.map((g) => (
            <div key={g.grup} className="sidebar-grup">
              <p className="sidebar-label">{g.grup}</p>
              {g.item.map(({ ke, label, ikon: Ikon }) => (
                <NavLink key={ke} to={ke} end={ke === '/'} title={label}>
                  <Ikon /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bawah">
          <ItemPasang />
          <NavLink to="/pengaturan" className="kartu-pengguna" title="Pengaturan akun">
            <span className="avatar kecil">{inisial(profil.nama)}</span>
            <span className="teks"><b>{profil.nama}</b><small>{LABEL.peran[profil.peran]}</small></span>
          </NavLink>
        </div>
      </aside>

      <div className="badan">
        <header className="topbar">
          <NavLink to="/" className="topbar-merek" aria-label="Beranda">
            <Logo ukuran={32} alt="" />
            <span><b>Sampah Kampus</b><small>UIMSYA Blokagung</small></span>
          </NavLink>
          <div className="remah" aria-label="Lokasi halaman">
            <span>{aktif?.grup || 'Utama'}</span><ChevronRight size={14} /><b>{aktif?.label || 'Beranda'}</b>
          </div>
          <div className="topbar-kanan">
            <StatusSinkron />
            <NavLink to="/pengaturan" className="topbar-avatar" title={profil.nama} aria-label="Pengaturan akun">
              <span className="avatar kecil">{inisial(profil.nama)}</span>
            </NavLink>
          </div>
        </header>

        <main key={pathname} className={'konten masuk-halaman' + (lebar ? '' : ' sempit')}>
          {children}
        </main>
      </div>

      <nav className="navigasi" aria-label="Navigasi utama">
        {menuBawah(profil.peran).map(({ ke, label, ikon: Ikon, utama }) => (
          <NavLink key={ke} to={ke} end={ke === '/'} className={utama ? 'tombol-pindai' : ''}>
            {utama ? <span className="lingkar"><Ikon /></span> : <Ikon />}<span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

// Tawaran pasang aplikasi yang ringkas di kaki sidebar (hanya bila browser menawarkan).
function ItemPasang() {
  const { bisa, terpasang, pasang } = usePasang();
  if (terpasang || !bisa) return null;
  return (
    <button type="button" className="item-pasang" onClick={pasang} title="Pasang aplikasi">
      <Download /><span>Pasang aplikasi</span>
    </button>
  );
}
