import { $ } from './dom.js';
import { halo } from './canvas.js';
import { loch } from './assets.js';
import { reduced } from './session.js';

const lakeCanvas = $('lake'),
  water = lakeCanvas.getContext('2d', { alpha: false });
// The lake surface is continuous. Sample the existing reflected light along
// intersecting wave trains, with shorter wavelengths toward the far bank.
const sceneCache = document.createElement('canvas'),
  bankLight = sceneCache.getContext('2d');
const vapour = document.createElement('canvas');
vapour.width = 1300;
vapour.height = 300;
{
  const g = vapour.getContext('2d');
  for (let i = 0; i < 530; i++) {
    g.save();
    g.translate(200 + Math.random() * 900, 139 + Math.sin(i * 0.71) * 28);
    g.scale(1.9, 0.2 + Math.random() * 0.8);
    halo(g, 0, 0, 30 + 65 * Math.random(), '#afd6ef14');
    g.restore();
  }
  g.globalCompositeOperation = 'destination-in';
  const mask = g.createRadialGradient(650, 150, 0, 650, 150, 650);
  mask.addColorStop(0, 'black');
  mask.addColorStop(1, 'transparent');
  g.fillStyle = mask;
  g.fillRect(0, 0, 1300, 300);
}
let lakeOn = false,
  tick = 0,
  lastTime = 0,
  lakeTime = 0,
  shore = 0,
  viewW = 0,
  viewH = 0,
  crop,
  answerTime = -10,
  chapter = 0;
function fitLake() {
  const ratio = Math.min(devicePixelRatio, 1.4, Math.sqrt(1500000 / (innerWidth * innerHeight)));
  viewW = lakeCanvas.width = Math.round(innerWidth * ratio);
  viewH = lakeCanvas.height = Math.round(innerHeight * ratio);
  const w = Math.max(viewW, (viewH * 1672) / 941),
    H = (w * 941) / 1672;
  const x = (viewW - w) * (innerWidth < 760 ? 0.78 : 0.54),
    y = (viewH - H) * 0.42;
  crop = { x, y, w, H };
  shore = y + H * 0.592;
  sceneCache.width = viewW + 64;
  sceneCache.height = viewH + 24;
  bankLight.drawImage(loch, x + 32, y + 12, w, H);
  bankLight.drawImage(sceneCache, 32, 12, 1, viewH, 0, 12, 32, viewH);
  bankLight.drawImage(sceneCache, viewW + 31, 12, 1, viewH, viewW + 32, 12, 32, viewH);
  bankLight.drawImage(sceneCache, 0, viewH + 11, viewW + 64, 1, 0, viewH + 12, viewW + 64, 12);
}
function lakeFrame(now, force = false) {
  tick = 0;
  if (!lakeOn || document.hidden) return;
  if (!reduced()) tick = requestAnimationFrame(lakeFrame);

  lakeTime += Math.max(0, Math.min(0.04, (now - lastTime) / 1000));
  lastTime = now;
  const t = lakeTime,
    g = water,
    W = viewW,
    H = viewH,
    { x, y, w, H: fh } = crop;
  g.drawImage(sceneCache, -32, -12);
  if (reduced()) return;
  const start = Math.max(0, Math.floor(shore)),
    left = Math.max(0, Math.round(x + w * 0.155));
  const step = Math.max(2, Math.ceil((H - start) / 160));
  for (let i = start; i < H; i += step) {
    const strip = Math.min(step, H - i);
    const d = (i - shore) / fh,
      weight = Math.min(1, Math.max(0, d * 23));
    const phase = Math.log(1 + Math.max(0, d) * 14) * 42;
    const a = Math.sin(phase * 2.18 - t * 2.85),
      b = Math.sin(phase * 1.27 + t * 1.64),
      c = Math.sin(phase * 0.64 - t * 1.36);
    const dx =
      (a * 0.28 + b * 0.5 + c * 0.72) * Math.min(14, fh * 0.012) * weight * (0.2 + 1.8 * d);
    const dy = (a * 0.72 + b * 0.32) * weight * (0.43 + d * 4.5);
    const inset = left ? Math.min(Math.round(W * 0.09), W - left) : 0;
    if (inset) g.drawImage(sceneCache, 32 + left, i + 12, inset + dx, strip, left, i, inset, strip);
    g.drawImage(
      sceneCache,
      32 + left + inset + dx,
      i + 12 + dy,
      W - left - inset,
      strip,
      left + inset,
      i,
      W - left - inset,
      strip,
    );
  }
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.42 + 0.1 * Math.sin(t * 0.35);
  g.drawImage(
    vapour,
    x + w * (-0.18 + 0.14 * Math.sin(t * 0.11)),
    shore - fh * 0.192,
    w * 1.16,
    fh * 0.35,
  );
  g.globalAlpha = 0.31;
  g.drawImage(
    vapour,
    x + w * (0.25 + 0.11 * Math.cos(t * 0.16)),
    shore - fh * 0.17,
    w * 0.94,
    fh * 0.27,
  );
  g.globalAlpha = 0.32 + 0.1 * Math.cos(t * 0.63);
  halo(g, x + 0.218 * w, y + 0.127 * fh, fh * 0.2, '#ffdda49c');
  for (let i = 0; i < 6; i++) {
    const u = [0.643, 0.695, 0.745, 0.786, 0.845, 0.913][i];
    g.globalAlpha = 0.28 + 0.2 * Math.sin(t * 1.9 + i) * Math.cos(t * 2.2 - i);
    halo(
      g,
      x + w * u,
      y + fh * [0.291, 0.275, 0.261, 0.286, 0.241, 0.251][i],
      fh * 0.067,
      '#ffa13e73',
    );
  }
  const age = now / 1000 - answerTime;
  if (age > 0 && age < 2.6) {
    const f = age / 2.6;
    g.globalAlpha = 0.54 * Math.sin(Math.PI * f) ** 2;
    halo(g, x + w * 0.76, shore - 0.28 * fh, fh * (0.17 + f * 0.44), '#ffe4acbd');
  }
  g.restore();
}
function refreshLake() {
  cancelAnimationFrame(tick);
  tick = 0;
  if (!lakeOn || document.hidden) return;
  fitLake();
  lakeFrame(performance.now(), true);
}
document.addEventListener('visibilitychange', refreshLake);
addEventListener('resize', refreshLake);

function backdrop(page, index, tone) {
  const on = ['house', 'pat', 'houseReveal', 'spirit', 'wand', 'hat'].includes(page);
  document.body.classList.toggle('travel', on);
  document.body.classList.toggle('sorting', page === 'house');
  document.body.classList.toggle('awarded', page === 'houseReveal' && tone != null);
  document.body.classList.toggle('thinking', page === 'houseReveal' && tone == null);
  chapter = page === 'house' ? index : 0;
  if (!on) {
    lakeOn = false;
    cancelAnimationFrame(tick);
    tick = 0;
    return;
  }
  if (!lakeOn) {
    lakeOn = true;
    refreshLake();
  } else if (reduced()) {
    cancelAnimationFrame(tick);
    lakeFrame(performance.now(), true);
  } else if (!tick) refreshLake();
}

document.onpointermove = (e) => {
  if (document.body.classList.contains('home') && !reduced() && e.pointerType === 'mouse')
    $('sky').style.transform =
      'translate(' +
      (e.clientX / innerWidth - 0.5) * 10 +
      'px,' +
      (e.clientY / innerHeight - 0.5) * 8 +
      'px)';
};
function ripple() {
  answerTime = performance.now() / 1000;
}

export { refreshLake, backdrop, ripple };
