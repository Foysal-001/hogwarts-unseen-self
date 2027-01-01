import { badges } from '../core/assets.js';

// Traditional house arms, reproduced in a small printed plate.
// Source: https://png.klev.club/print%3Apage%2C1%2C17522-gerby-fakultetov-hogvartsa.html
let crestSprite = null;
function prepareCrests() {
  // Use a fresh transparent canvas. The previous implementation drew the
  // original JPEG first, then painted transparent cut-outs over it; that left
  // the white JPEG background visible underneath the crests.
  const c = document.createElement('canvas');
  c.width = badges.naturalWidth;
  c.height = badges.naturalHeight;
  const out = c.getContext('2d');
  const cells = [
    [0, 0],
    [208, 0],
    [0, 264],
    [208, 264],
  ];
  for (const [sx, sy] of cells) {
    const part = document.createElement('canvas');
    part.width = 199;
    part.height = 248;
    const pg = part.getContext('2d');
    pg.drawImage(badges, sx, sy, 199, 248, 0, 0, 199, 248);
    const im = pg.getImageData(0, 0, 199, 248),
      d = im.data,
      seen = new Uint8Array(199 * 248),
      queue = new Int32Array(199 * 248);
    const isBg = (i) => {
      const r = d[i * 4],
        g = d[i * 4 + 1],
        b = d[i * 4 + 2];
      return r > 207 && g > 207 && b > 207 && Math.max(r, g, b) - Math.min(r, g, b) < 42;
    };
    let head = 0,
      tail = 0;
    const push = (i) => {
      if (i >= 0 && i < seen.length && !seen[i] && isBg(i)) {
        seen[i] = 1;
        queue[tail++] = i;
      }
    };
    for (let x = 0; x < 199; x++) {
      push(x);
      push(247 * 199 + x);
    }
    for (let y = 0; y < 248; y++) {
      push(y * 199);
      push(y * 199 + 198);
    }
    while (head < tail) {
      const i = queue[head++],
        x = i % 199,
        y = (i / 199) | 0;
      d[i * 4 + 3] = 0;
      if (x) push(i - 1);
      if (x < 198) push(i + 1);
      if (y) push(i - 199);
      if (y < 247) push(i + 199);
    }
    // Reduce the pale JPEG fringe only where it touches the removed background.
    for (let i = 0; i < seen.length; i++) {
      if (seen[i]) continue;
      const x = i % 199,
        y = (i / 199) | 0;
      const edge =
        (x && seen[i - 1]) ||
        (x < 198 && seen[i + 1]) ||
        (y && seen[i - 199]) ||
        (y < 247 && seen[i + 199]);
      if (!edge) continue;
      const k = i * 4,
        r = d[k],
        g = d[k + 1],
        b = d[k + 2],
        hi = Math.max(r, g, b),
        lo = Math.min(r, g, b);
      if (lo > 178 && hi - lo < 55) {
        const alpha = Math.max(0, Math.min(255, Math.round((255 - lo) * 3.3)));
        if (alpha < 255) {
          d[k + 3] = alpha;
        }
      }
    }
    pg.putImageData(im, 0, 0);
    out.drawImage(part, sx, sy);
  }
  crestSprite = c;
}

const monoCache = new Map();
function monoSprite(mode) {
  if (monoCache.has(mode)) return monoCache.get(mode);
  const c = document.createElement('canvas');
  c.width = crestSprite.width;
  c.height = crestSprite.height;
  const g = c.getContext('2d');
  g.drawImage(crestSprite, 0, 0);
  const pixels = g.getImageData(0, 0, c.width, c.height),
    d = pixels.data;
  const [low, high] =
    mode === 'gold'
      ? [
          [38, 21, 5],
          [255, 227, 164],
        ]
      : mode === 'silver'
        ? [
            [19, 26, 37],
            [239, 248, 255],
          ]
        : [
            [0, 0, 0],
            [255, 255, 255],
          ];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = Math.pow((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255, 0.8);
    for (let k = 0; k < 3; k++) d[i + k] = low[k] + l * (high[k] - low[k]);
  }
  g.putImageData(pixels, 0, 0);
  monoCache.set(mode, c);
  return c;
}
function arms(g, h, x, y, w, sprite = crestSprite || badges) {
  let [a, b] = [
    [0, 0],
    [0, 264],
    [208, 264],
    [208, 0],
  ][h];
  g.save();
  g.drawImage(sprite, a, b, 199, 248, x, y, w, (w * 248) / 199);
  g.restore();
}

export { crestSprite, prepareCrests, arms, monoSprite };
