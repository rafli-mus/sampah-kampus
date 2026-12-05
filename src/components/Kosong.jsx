// Tampilan saat daftar kosong.
export default function Kosong({ Ikon, judul, ket }) {
  return (
    <div className="kosong">
      {Ikon && <span><Ikon /></span>}
      <b>{judul}</b>
      {ket && <p>{ket}</p>}
    </div>
  );
}
