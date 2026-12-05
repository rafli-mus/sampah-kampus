import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// Dialog modal memakai elemen <dialog> bawaan browser (Esc menutup, fokus terkunci).
export default function Dialog({ buka, judul, ket, onTutup, children, lebar = 520 }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);

  return (
    <dialog ref={ref} className="dialog" style={{ maxWidth: lebar }} onClose={onTutup}
      onClick={(e) => { if (e.target === ref.current) onTutup(); }}>
      {buka && (
        <div className="dialog-isi">
          <header className="dialog-kepala">
            <div><h2>{judul}</h2>{ket && <p className="redup kecil">{ket}</p>}</div>
            <button type="button" className="tombol-ikon" onClick={onTutup} aria-label="Tutup"><X /></button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
