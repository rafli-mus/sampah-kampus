// Judul halaman yang seragam: ikon, judul, keterangan singkat, dan aksi opsional di kanan.
export default function JudulHalaman({ Ikon, judul, ket, children }) {
  return (
    <header className="judul-halaman">
      {Ikon && <span className="ikon-judul"><Ikon /></span>}
      <div>
        <h1>{judul}</h1>
        {ket && <p>{ket}</p>}
      </div>
      {children}
    </header>
  );
}
