import { createRoot } from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import './pasang'; // dipasang lebih awal agar tawaran pasang tidak terlewat
import App from './App';
import './styles.css';

// Saat ditampilkan di dalam bingkai (mis. mockup HP di portofolio), sembunyikan scrollbar;
// halaman tetap bisa digulir dengan roda mouse atau sentuhan.
try { if (window.self !== window.top) document.documentElement.classList.add('dalam-bingkai'); }
catch { document.documentElement.classList.add('dalam-bingkai'); }

// Tanpa StrictMode: mode itu memasang komponen dua kali dan membuat kamera pemindai bentrok.
createRoot(document.getElementById('root')).render(<App />);
