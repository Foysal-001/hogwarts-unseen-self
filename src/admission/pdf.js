function sheetPDF(c) {
  const raw = atob(c.toDataURL('image/jpeg', 0.97).split(',')[1]);
  const jpg = Uint8Array.from(raw, (v) => v.charCodeAt(0));
  const parts = [],
    offset = [0];
  let length = 0;
  function add(x) {
    const a = typeof x === 'string' ? new TextEncoder().encode(x) : x;
    parts.push(a);
    length += a.length;
  }
  function obj(n, s) {
    offset[n] = length;
    add(n + ' 0 obj\n' + s + '\n');
  }
  add('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj');
  obj(2, '<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj');
  obj(
    3,
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /PageArt 4 0 R >> >> /Contents 5 0 R >>\nendobj',
  );
  obj(
    4,
    '<< /Type /XObject /Subtype /Image /Width ' +
      c.width +
      ' /Height ' +
      c.height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      jpg.length +
      ' >>\nstream',
  );
  add(jpg);
  add('\nendstream\nendobj\n');
  const stream = 'q 595.28 0 0 841.89 0 0 cm /PageArt Do Q\n';
  obj(5, '<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream\nendobj');
  const start = length;
  add('xref\n0 6\n0000000000 65535 f \n');
  for (let n = 1; n <= 5; n++) add(String(offset[n]).padStart(10, '0') + ' 00000 n \n');
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}

export { sheetPDF };
