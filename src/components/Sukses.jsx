// Layar berhasil dengan centang beranimasi.
export default function Sukses({ judul, children }) {
  return (
    <div className="kartu sukses">
      <svg className="centang-animasi" viewBox="0 0 52 52" width="84" height="84" aria-hidden="true">
        <circle cx="26" cy="26" r="24" />
        <path d="M15 27l7 7 15-16" />
      </svg>
      <h2>{judul}</h2>
      {children}
    </div>
  );
}
