// Kerangka abu-abu berkilau saat data dimuat.
export function Blok({ t = 16, l = '100%', r = 8, gaya }) {
  return <span className="skeleton" style={{ height: t, width: l, borderRadius: r, ...gaya }} />;
}

export function SkeletonDashboard() {
  return (
    <div aria-busy="true" aria-label="Memuat dashboard">
      <Blok t={28} l="45%" gaya={{ margin: '4px 0 16px' }} />
      <div className="grid-angka">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="angka"><Blok t={26} l="50%" /><Blok t={12} l="80%" /></div>)}
      </div>
      {[180, 260, 220].map((t, i) => (
        <div key={i} className="kartu"><Blok t={18} l="60%" gaya={{ marginBottom: 14 }} /><Blok t={t} r={12} /></div>
      ))}
    </div>
  );
}
