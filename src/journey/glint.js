import { $, tau } from '../core/dom.js';
import { reduced } from '../core/session.js';
import { halo } from '../core/canvas.js';

function glint(h, tones) {
  document.getElementById('afterglow')?.remove();
  const target = $('shield'),
    c = document.createElement('canvas');
  c.id = 'afterglow';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const g = c.getContext('2d'),
    start = performance.now();
  const flecks = Array.from({ length: innerWidth < 700 ? 90 : 155 }, () => [
    Math.random() * tau,
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  let W, H;
  function frame(now) {
    if (!target.isConnected || !c.isConnected || reduced()) {
      c.remove();
      return;
    }
    if (W !== innerWidth || H !== innerHeight) {
      W = innerWidth;
      H = innerHeight;
      const k = Math.min(1.5, devicePixelRatio, Math.sqrt(2000000 / (W * H)));
      c.width = W * k;
      c.height = H * k;
      g.setTransform(k, 0, 0, k, 0, 0);
    }
    const t = (now - start) / 1000,
      r = target.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    const reach = Math.hypot(W, H) * 0.63;
    g.clearRect(0, 0, W, H);
    g.save();
    g.translate(x, y);
    g.globalCompositeOperation = 'lighter';
    const flare = Math.exp(-((t - 0.68) ** 2) / 0.062);
    if (t < 2.8) {
      g.globalAlpha = 0.67 * flare;
      halo(g, 0, 0, Math.min(W, H) * 0.61, tones[1] + 'bf');
      g.save();
      g.scale(1, 0.048);
      halo(g, 0, 0, W * 0.78, '#fff4c5e0');
      g.restore();
      const glow = g.createLinearGradient(0, 0, reach, 0);
      glow.addColorStop(0, tones[1] + '00');
      glow.addColorStop(0.17, tones[1] + '90');
      glow.addColorStop(1, tones[1] + '00');
      g.fillStyle = glow;
      for (let i = 0; i < 24; i++) {
        g.save();
        g.rotate(i * 2.4 + t * 0.06);
        g.globalAlpha = Math.sin((Math.PI * t) / 2.8) ** 2 * (0.035 + 0.1 * Math.cos(i * 71) ** 2);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(reach, reach * 0.042);
        g.lineTo(reach, -reach * 0.04);
        g.fill();
        g.restore();
      }
    }
    for (let [ang, s, v, m] of flecks) {
      const delay = 0.58 + s * 0.24,
        age = t - delay;
      let opacity, rad, theta;
      if (age < 0) {
        const f = t / delay;
        rad = reach * 0.68 * (1 - f) ** 2 + r.width * 0.28;
        theta = ang + f * 1.1;
        opacity = Math.sin(f * Math.PI) * 0.56;
      } else {
        const f = age / (2 + v * 2.9);
        if (f >= 1) continue;
        rad = r.width * 0.32 + reach * (0.12 + s * 0.95) * (1 - Math.exp(-4 * f));
        theta = ang + 0.32 * f;
        opacity = (1 - f) ** 1.8 * (0.74 + 0.26 * Math.sin(t * 12 + m * 7));
      }
      const dx = rad * Math.cos(theta),
        dy = rad * Math.sin(theta) * 0.74 + Math.max(0, age) * (-52 + age * 18);
      g.save();
      g.translate(dx, dy);
      g.rotate(theta + age * m);
      g.globalAlpha = opacity;
      g.fillStyle = m > 0.3 ? tones[1] : '#fff8e8';
      g.beginPath();
      g.ellipse(
        0,
        0,
        0.7 + m * 1.4 + (age > 0 ? 5 * Math.exp(-age * 5) : 0.8),
        0.38 + v,
        0,
        0,
        tau,
      );
      g.fill();
      if (m > 0.87) halo(g, 0, 0, 9, tones[1] + '65');
      g.restore();
    }
    g.restore();
    if (t < 5.8) requestAnimationFrame(frame);
    else c.remove();
  }
  requestAnimationFrame(frame);
}

export { glint };
