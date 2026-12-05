// Tabel data yang rapi di desktop dan berubah menjadi daftar kartu di layar kecil.
// kolom: [{ kunci, label, render?(baris), lebar?, kelas? }]
export default function Tabel({ kolom, baris, kosong, kunciBaris = 'id' }) {
  if (!baris) return <div className="tabel-muat"><span className="skeleton" style={{ height: 180, borderRadius: 12 }} /></div>;
  if (!baris.length) return kosong || null;
  return (
    <div className="tabel-bungkus">
      <table className="tabel">
        <thead>
          <tr>{kolom.map((k) => <th key={k.kunci} style={k.lebar ? { width: k.lebar } : undefined} className={k.kelas}>{k.label}</th>)}</tr>
        </thead>
        <tbody>
          {baris.map((b) => (
            <tr key={b[kunciBaris]}>
              {kolom.map((k) => (
                <td key={k.kunci} data-label={k.label} className={k.kelas}>{k.render ? k.render(b) : b[k.kunci] ?? '–'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Baris alat di atas tabel: pencarian di kiri, aksi di kanan.
export function AlatTabel({ cari, setCari, placeholder = 'Cari…', children }) {
  return (
    <div className="alat-tabel">
      {setCari && (
        <input type="search" className="cari" value={cari} onChange={(e) => setCari(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      )}
      <div className="alat-kanan">{children}</div>
    </div>
  );
}
