import logo from '../assets/logo-uimsya.png';

// Logo resmi Universitas KH. Mukhtar Syafaat (UIMSYA), Blokagung, Banyuwangi.
export const LOGO_URL = logo;

export default function Logo({ ukuran = 40, className = 'logo', alt = 'Logo UIMSYA' }) {
  return <img src={logo} width={ukuran} height={ukuran} alt={alt} className={className} style={{ objectFit: 'contain' }} />;
}

// Logo di atas lingkaran putih berbingkai emas, dipakai di latar hijau gelap.
export function LencanaLogo({ ukuran = 84 }) {
  return (
    <span className="lencana-logo" style={{ width: ukuran, height: ukuran }}>
      <Logo ukuran={Math.round(ukuran * 0.72)} />
    </span>
  );
}

// Logo putih samar sebagai hiasan latar.
export function TandaAir({ className = '' }) {
  return <img src={logo} alt="" aria-hidden="true" className={'tanda-air ' + className} />;
}
