// Layouts describe text in logical coordinates. Capture each run once, including
// its rotation. Preview drags only composite the artwork and replay this list.
export const labels = {
  name: 'Name',
  title: 'Magical title',
  quote: 'Quotation',
  traits: 'Traits',
  house: 'House heading',
  details: 'Patronus & wand',
  date: 'Date',
  labels: 'Edition labels',
};
export function lettering(g, e, scale) {
  const groups = {},
    runs = [];
  function write(key, text, x, y, max) {
    if (!text.trim()) return;
    const m = g.measureText(text),
      matrix = g.getTransform(),
      ratio = Math.min(1, max / Math.max(1, m.width));
    const bounds = () => ({ left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
    const group = (groups[key] ??= { ...bounds(), lines: [] });
    const line = bounds();
    group.lines.push(line);
    for (const u of [x - m.actualBoundingBoxLeft * ratio, x + m.actualBoundingBoxRight * ratio]) {
      for (const v of [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent]) {
        const px = (matrix.a * u + matrix.c * v + matrix.e) / scale,
          py = (matrix.b * u + matrix.d * v + matrix.f) / scale;
        for (const box of [line, group]) {
          box.left = Math.min(px, box.left);
          box.right = Math.max(px, box.right);
          box.top = Math.min(py, box.top);
          box.bottom = Math.max(py, box.bottom);
        }
      }
    }
    const { font, fillStyle, textAlign, letterSpacing, globalAlpha } = g;
    runs.push({
      key,
      text,
      x,
      y,
      max,
      matrix,
      style: { font, fillStyle, textAlign, letterSpacing, globalAlpha },
    });
  }
  function paint(ctx) {
    const config = e.layers?.[e.theme] || {};
    for (const [key, b] of Object.entries(groups)) {
      const pos = config[key] || {};
      b.minX = Math.ceil(5 - b.left);
      b.maxX = Math.floor(595 - b.right);
      b.minY = Math.ceil(5 - b.top);
      b.maxY = Math.floor(895 - b.bottom);
      b.x = Math.max(b.minX, Math.min(b.maxX, pos.x || 0));
      b.y = Math.max(b.minY, Math.min(b.maxY, pos.y || 0));
      b.hidden = !!pos.hidden || !!config.hideAll;
    }
    for (const r of runs) {
      const b = groups[r.key];
      if (b.hidden) continue;
      ctx.save();
      const m = r.matrix;
      ctx.setTransform(m.a, m.b, m.c, m.d, m.e + b.x * scale, m.f + b.y * scale);
      Object.assign(ctx, r.style);
      ctx.fillText(r.text, r.x, r.y, r.max);
      ctx.restore();
    }
  }
  return { write, paint, groups };
}
export const panel = `<details id="layers"><summary>Move or hide text</summary>
<p class="note">Choose a layer or drag its text on the poster. Keep this panel open to drag on a phone. Changes apply to this layout.</p>
<label>Text layer<select id="layer"></select></label>
<div class="typegrid">
<label>Horizontal<input type="range" id="textX"></label>
<label>Vertical<input type="range" id="textY"></label>
<label><input type="checkbox" id="layerOff"> Hide layer</label>
<label><input type="checkbox" id="allOff"> Hide all text</label>
</div>
<div class="actions"><button id="restoreLine">Reset layer</button><button id="restoreAll">Reset layout text</button></div>
</details>`;
export function bindLayers(c, e, update) {
  const $ = (id) => document.getElementById(id);
  const select = $('layer'),
    panel = $('layers');
  const config = () => (e.layers[e.theme] ??= {});
  const current = () => (config()[select.value] ??= {});
  function sync() {
    const keys = Object.keys(labels).filter((k) => c.groups[k]);
    if (select.dataset.keys !== keys.join()) {
      const old = select.value;
      select.replaceChildren(...keys.map((k) => new Option(labels[k], k)));
      if (keys.includes(old)) select.value = old;
      select.dataset.keys = keys.join();
    }
    const b = c.groups[select.value];
    $('allOff').checked = !!config().hideAll;
    $('layerOff').checked = !!current().hidden;
    for (const a of ['X', 'Y']) {
      const input = $('text' + a);
      input.disabled = !b || b.hidden;
      if (b)
        Object.assign(input, { min: b['min' + a], max: b['max' + a], value: b[a.toLowerCase()] });
    }
  }
  select.onchange = sync;
  for (const a of ['X', 'Y'])
    $('text' + a).oninput = (ev) => {
      current()[a.toLowerCase()] = +ev.target.value;
      update();
    };
  $('layerOff').onchange = (ev) => {
    current().hidden = ev.target.checked;
    update();
  };
  $('allOff').onchange = (ev) => {
    config().hideAll = ev.target.checked;
    update();
  };
  $('restoreLine').onclick = () => {
    delete config()[select.value];
    update();
  };
  $('restoreAll').onclick = () => {
    delete e.layers[e.theme];
    update();
  };
  let drag;
  function hit(ev) {
    const box = c.getBoundingClientRect(),
      x = ((ev.clientX - box.left) * 600) / box.width,
      y = ((ev.clientY - box.top) * 900) / box.height;
    const key = Object.keys(c.groups)
      .filter((k) => {
        const b = c.groups[k];
        return (
          !b.hidden &&
          b.lines.some(
            (line) =>
              x >= line.left + b.x - 5 &&
              x <= line.right + b.x + 5 &&
              y >= line.top + b.y - 5 &&
              y <= line.bottom + b.y + 5,
          )
        );
      })
      .sort((a, b) => {
        const area = (k) => {
          const r = c.groups[k];
          return (r.right - r.left) * (r.bottom - r.top);
        };
        return area(a) - area(b);
      })[0];
    return { key, box };
  }
  panel.ontoggle = () => c.classList.toggle('movingText', panel.open);
  c.onpointerdown = (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return;
    const { key, box } = hit(ev);
    if (!key) return;
    ev.preventDefault();
    select.value = key;
    sync();
    const b = c.groups[key];
    drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, startX: b.x, startY: b.y, box };
    c.setPointerCapture(ev.pointerId);
  };
  c.onpointermove = (ev) => {
    if (!drag) {
      if (ev.pointerType === 'mouse') c.style.cursor = hit(ev).key ? 'grab' : '';
      return;
    }
    if (ev.pointerId !== drag.id) return;
    Object.assign(current(), {
      x: Math.round(drag.startX + ((ev.clientX - drag.x) * 600) / drag.box.width),
      y: Math.round(drag.startY + ((ev.clientY - drag.y) * 900) / drag.box.height),
    });
    update();
  };
  c.onlostpointercapture = () => (drag = null);
  return sync;
}
