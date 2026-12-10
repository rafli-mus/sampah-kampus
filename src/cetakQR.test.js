import { describe, it, expect } from 'vitest';
import { htmlStiker } from './cetakQR';
import { kotakLogo } from './qr';

describe('htmlStiker', () => {
  it('satu stiker per kode, hanya gambar QR, alt diloloskan', () => {
    const html = htmlStiker([{ kode_qr: 'A<1>' }, { kode_qr: 'B' }], ['x', 'y']);
    expect(html.match(/class="stiker"/g)).toHaveLength(2);
    expect(html).toContain('alt="QR A&lt;1&gt;"');
    expect(html).not.toMatch(/<header|<footer|<code/);
  });
});

describe('kotakLogo', () => {
  it('logo di tengah dengan lebar 22% QR', () => {
    expect(kotakLogo(1000)).toEqual({ x: 390, y: 390, sisi: 220 });
  });
});
