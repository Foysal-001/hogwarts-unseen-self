const $ = (id) => document.getElementById(id),
  tau = Math.PI * 2;
function toast(text) {
  $('status').textContent = text;
  clearTimeout(notice);
  notice = setTimeout(() => ($('status').textContent = ''), 3000);
}
function download(blob, name) {
  let a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const escapeHTML = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const btn = (id, text, primary = false) =>
  `<button id="${id}" class="${primary ? 'primary' : ''}">${text}</button>`;
function bind(map) {
  for (let [id, f] of Object.entries(map)) if ($(id)) $(id).onclick = f;
}
function pngFile(c, name) {
  c.toBlob((blob) => {
    if (blob) {
      download(blob, name);
      toast('PNG ready · ' + c.width + ' × ' + c.height);
    } else toast('Could not create the image. Please try again.');
  });
}

let notice;

export { toast, $, btn, bind, download, tau, pngFile, escapeHTML };
