import { defaults } from './catalog.js';
import { roomImage, artwork, scenes } from '../core/assets.js';

// Clip in the destination frame. Compute the projected extent at the current
// rotation so even a rotated portrait cannot expose an empty corner.
function picture(g, h, e, pic, x, y, w, H) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, H);
  g.clip();
  const id = e.scene === 'auto' ? defaults[+e.theme] : +e.scene,
    novel = id < 9;
  let user = !!(e.personal && pic),
    img = user ? pic : id === 13 ? roomImage(h) : novel ? artwork : scenes;
  let W = user || id === 13 ? img.width : novel ? 406 : 506,
    T = user || id === 13 ? img.height : novel ? 406 : 760,
    rad = user ? (Number(e.rotate || 0) * Math.PI) / 180 : 0;
  const sx = user || id === 13 ? 0 : novel ? (id % 3) * 418 + 6 : ((id - 9) % 2) * 512 + 3,
    sy =
      user || id === 13
        ? 0
        : novel
          ? Math.floor(id / 3) * 418 + 6
          : Math.floor((id - 9) / 2) * 768 + 4;
  let cos = Math.abs(Math.cos(rad)),
    sin = Math.abs(Math.sin(rad));
  let u = w * cos + H * sin,
    v = H * cos + w * sin,
    z = Math.max(u / W, v / T) * (user ? +e.zoom : 1);
  let dx = user ? e.x / 100 : 0,
    dy = user ? e.y / 100 : -0.18;
  g.translate(x + w / 2, y + H / 2);
  g.rotate(rad);
  g.drawImage(
    img,
    sx,
    sy,
    W,
    T,
    ((W * z - u) * dx) / 2 - (W * z) / 2,
    ((T * z - v) * dy) / 2 - (T * z) / 2,
    W * z,
    T * z,
  );
  g.restore();
}

export { picture };
