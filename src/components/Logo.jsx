import { useId } from 'react';

// Tanda merek: tempat sampah putih di kotak hijau bergradasi.
export default function Logo({ ukuran = 40 }) {
  const id = useId();
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 48 48" aria-hidden="true" className="logo">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38b25c" /><stop offset="1" stopColor="#176b32" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${id})`} />
      <path d="M14 18h20l-2 18a2 2 0 0 1-2 1.8H18a2 2 0 0 1-2-1.8z" fill="#fff" />
      <rect x="11.5" y="13.5" width="25" height="3.6" rx="1.8" fill="#fff" />
      <rect x="20.5" y="10" width="7" height="4.5" rx="1.5" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M21 22.5v11M27 22.5v11" stroke="#1f7a3a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M31 8c4-2 7-1 8 1-2 3-5 4-8 2 0 0-1-1.5 0-3z" fill="#a6f0b8" />
    </svg>
  );
}
