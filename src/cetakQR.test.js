import { describe, it, expect } from 'vitest';
import { htmlStiker } from './cetakQR';
import { kotakLogo } from './qr';

describe('htmlStiker', () => {
  it('menampilkan kode, lokasi, posisi dan meloloskan karakter HTML', () => {
    const html = htmlStiker([{ kode_qr: 'KAMPUS-A-001', lokasi: 'Kantin <utama>', posisi: 'Dekat "pintu"' }], ['data:image/png;base64,x']);
    expect(html).toContain('KAMPUS-A-001');
    expect(html).toContain('Kantin &lt;utama&gt;');
    expect(html).toContain('Dekat &quot;pintu&quot;');
    expect(html).not.toContain('<utama>');
  });
  it('tanpa posisi tidak membuat baris kosong', () => {
    expect(htmlStiker([{ kode_qr: 'K', lokasi: 'L' }], ['x'])).not.toContain('class="posisi"');
  });
});

describe('kotakLogo', () => {
  it('logo di tengah dengan lebar 22% QR', () => {
    expect(kotakLogo(1000)).toEqual({ x: 390, y: 390, sisi: 220 });
  });
});
