import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { LABEL } from '../konstanta';

export default function PilihLokasi({ value, onChange }) {
  const lokasi = useLiveQuery(() => db.lokasi.orderBy('kode').toArray(), []);
  return (
    <label>Lokasi
      <select required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— pilih lokasi —</option>
        {lokasi?.filter((l) => !l.deleted_at).map((l) => (
          <option key={l.id} value={l.id}>{l.nama} ({LABEL.jenisLokasi[l.jenis]})</option>
        ))}
      </select>
    </label>
  );
}
