import { tau } from './dom.js';
import { atlas } from './assets.js';
import { arms } from '../posters/crests.js';
import { cores, woods } from '../journey/wand.js';

const colors = ['#8c1d29', '#075640', '#15457c', '#906016'],
  metals = ['#ffcb73', '#c2dfd8', '#f2c48e', '#ffda85'],
  icons = [18, 19, 6, 16];
function canvas(c, w, h, scale = 2) {
  c.width = w * scale;
  c.height = h * scale;
  let g = c.getContext('2d');
  g.scale(scale, scale);
  g.imageSmoothingQuality = 'high';
  return g;
}
function circle(g, x, y, r, fill = false) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  if (fill) g.fill();
  else g.stroke();
}
function line(g, ...points) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.stroke();
}
function halo(g, x, y, r, col) {
  let t = g.createRadialGradient(x, y, 0, x, y, r);
  t.addColorStop(0, col);
  t.addColorStop(1, col.slice(0, 7) + '00');
  g.fillStyle = t;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function spirit(g, id, x, y, size) {
  g.save();
  g.globalCompositeOperation = 'screen';
  g.drawImage(
    atlas,
    (id % 4) * 256 + 2,
    Math.floor(id / 4) * 256 + 2,
    252,
    252,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
  g.restore();
}
function plate(c, h) {
  let g = canvas(c, 230, 300);
  g.clearRect(0, 0, 230, 300);
  arms(g, h, 20, 31, 190);
}
function drawWand(g, w) {
  const dark = ['#5c351b', '#402818', '#161216'][cores.indexOf(w.core)],
    bright = ['#ffe4ae', '#f7ad74', '#b9a8a2'][woods.indexOf(w.wood) % 3];
  g.translate(300, 110);
  g.rotate(-0.24);
  halo(g, 245, 0, 78, '#ffd18799');
  halo(g, 245, 0, 20, '#fffbea');
  let grad = g.createLinearGradient(0, -12, 0, 12);
  [dark, bright, dark, '#080508'].forEach((c, i) => grad.addColorStop(i / 3, c));
  g.fillStyle = grad;
  g.strokeStyle = '#e2bf86';
  g.fill(
    new Path2D(
      'M-264 0 Q-254-25-219-14 L-133-10 Q-119-23-104-8 L246 0 L-104 8 Q-119 23-133 10 L-219 14 Q-254 25-264 0',
    ),
  );
  for (let i = 0; i < 15; i++) {
    let x = -226 + i * 8;
    line(g, x, -12, x + 9, 12);
  }
  for (let x of [-240, -231, -130, -113, -105]) g.strokeRect(x, -14, 4, 28);
  g.fillStyle = metals[cores.indexOf(w.core)];
  circle(g, -249, 0, 8, true);
  for (let i = 0; i < 64; i++)
    circle(g, 240 + Math.sin(i * 7) * i * 0.75, Math.cos(i * 4) * i * 0.78, (i % 3) * 0.7, true);
}

export { canvas, line, halo, colors, metals, spirit, drawWand, circle };
