import Logo from './Logo';

// Identitas kampus di bagian bawah halaman.
export default function KakiMerek({ versi }) {
  return (
    <footer className="kaki-merek">
      <Logo ukuran={34} alt="" />
      <span>
        <b>Universitas KH. Mukhtar Syafaat</b>
        <span>Blokagung, Banyuwangi{versi ? ` · SiBersih v${versi}` : ''}</span>
      </span>
    </footer>
  );
}
