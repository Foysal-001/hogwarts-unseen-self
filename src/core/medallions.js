import { medallions } from './assets.js';

const sigils = [];
function makeSigils() {
  for (let h = 0; h < 4; h++) {
    const c = document.createElement('canvas');
    c.width = c.height = 627;
    const g = c.getContext('2d');
    g.drawImage(medallions, (h % 2) * 627, Math.floor(h / 2) * 627, 627, 627, 0, 0, 627, 627);
    const im = g.getImageData(0, 0, 627, 627),
      px = im.data;
    // Unmatte the dark studio backdrop, preserving the metal in the interior.
    for (let y = 0; y < 627; y++)
      for (const side of [1, -1]) {
        let run = 0;
        for (let x = side > 0 ? 0 : 626; x >= 0 && x < 627; x += side) {
          const k = 4 * (627 * y + x),
            light = Math.max(px[k], px[k + 1], px[k + 2]);
          if (light > 42) {
            if (++run > 4) break;
          } else run = 0;
          if (light < 23) px[k + 3] = Math.max(0, light - 5) * 14;
        }
      }
    g.putImageData(im, 0, 0);
    sigils.push(c);
  }
}

export { sigils, makeSigils };
