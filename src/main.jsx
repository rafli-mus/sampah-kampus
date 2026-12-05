import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Tanpa StrictMode: mode itu memasang komponen dua kali dan membuat kamera pemindai bentrok.
createRoot(document.getElementById('root')).render(<App />);
