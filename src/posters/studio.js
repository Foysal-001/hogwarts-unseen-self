import { panel, bindLayers } from './layers.js';
import { crestSprite, prepareCrests } from './crests.js';
import { trait, houses } from '../journey/questions.js';
import { sceneNames, layoutOrder, themes, defaults } from './catalog.js';
import { escapeHTML, $, toast, download } from '../core/dom.js';
import { show } from '../core/ui.js';
import { renderPoster } from './render.js';
import { state } from '../core/session.js';
import { asset } from '../core/assets.js';
import { go } from '../core/navigation.js';

let photo = null,
  editor,
  uploading = false,
  uploadId = 0;
function resetPoster(clear = false) {
  editor = null;
  if (clear) {
    photo = null;
    uploadId++;
    uploading = false;
  }
}
function studio(p) {
  if (!crestSprite) prepareCrests();
  const typeDefaults = {
    face: 0,
    align: 0,
    nameSize: 100,
    titleSize: 100,
    quoteSize: 100,
    spacing: 0,
    showName: true,
    strong: false,
    caps: false,
    tint: false,
    inkColor: '#efd192',
    crest: true,
    traitText: p.top.slice(0, 3).map(trait).join('   /   '),
  };
  const e = (editor ??= {
    ...typeDefaults,
    finish: 'original',
    positions: {},
    layers: {},
    scene: 'auto',
    theme: layoutOrder[0],
    name: p.name,
    title: p.title,
    quote: p.quote,
    details: true,
    traits: true,
    date: false,
    stamp: new Date().toLocaleDateString(undefined, { dateStyle: 'long' }),
    personal: false,
    x: 0,
    y: 0,
    rotate: 0,
    zoom: 1,
  });
  const range = (k, l, min = -100, max = 100, step = 1) =>
    `<label>${l}<input type="range" id="${k}" min="${min}" max="${max}" step="${step}" value="${e[k]}"></label>`;
  const field = (k, l, n) =>
    `<label>${l}<input maxlength="${n}" id="${k}" value="${escapeHTML(e[k] ?? '')}"></label>`;
  show(
    `<div class="preview"><canvas id="poster" aria-label="Live poster preview"></canvas><span id="crestGrip" title="Drag to move the house crest" aria-hidden="true"></span></div><div><small>Hogwarts · Atelier</small><h2>Poster studio</h2>
 <label>Portrait<select id="mode"><option>Magical portrait</option><option ${e.personal ? 'selected' : ''}>Personal portrait</option></select></label>
 <label id="sceneLabel" ${e.personal ? 'hidden' : ''}>Artwork<select id="scene"><option value="auto">Match artwork to layout</option>${sceneNames.map((s, i) => `<option value="${i}" ${e.scene == i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
 <div id="styles"  role="group" aria-label="Poster layout">${layoutOrder.map((i) => `${i === layoutOrder[0] ? '<span class="collection">Editorial editions</span>' : i === 0 ? '<span class="collection">Classic editions</span>' : ''}<button id="design${i}" aria-label="${themes[p.h][i]}"><canvas id="mini${i}"></canvas>${themes[p.h][i].split('/')[0]}</button>`).join('')}</div>
 <label><span id="edition"></span><select id="theme">${layoutOrder.map((i) => `<option value="${i}" ${e.theme == i ? 'selected' : ''}>${themes[p.h][i]}</option>`).join('')}</select></label>
 <div id="crop" ${e.personal ? '' : 'hidden'}><label>Choose or replace photo<input id="file" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <div id="sliders" ${photo ? '' : 'hidden'}>${range('zoom', 'Zoom', 1, 4, 0.01)}${range('x', 'Horizontal position')}${range('y', 'Vertical position')}${range('rotate', 'Rotation', -180, 180)}<button id="resetPhoto">Reset crop</button><button id="remove">Remove photo</button></div></div>
 ${field('artName', 'Name', 32)}${field('title', 'Magical title', 46)}${field('quote', 'Quotation', 100)}
 ${panel}<details id="placement"><summary>House crest &amp; position</summary>
 <label>Crest finish<select id="finish">${[
   ['original', 'Original colors'],
   ['mono', 'Monochrome'],
   ['silver', 'Silver'],
   ['gold', 'Antique gold'],
 ]
   .map(
     ([k, label]) => `<option value="${k}" ${e.finish === k ? 'selected' : ''}>${label}</option>`,
   )
   .join('')}</select></label>
 <p id="moveHint" class="note">Drag the crest on the preview or use the sliders. Positions apply to the current layout.</p>
 <div class="typegrid">
 <label>Horizontal position<input id="markX" type="range" step="1"></label>
 <label>Vertical position<input id="markY" type="range" step="1"></label>
 </div>
 <button id="defaultMark">Reset position</button>
 </details>
 <details id="typography"><summary>Text &amp; styling</summary>
 <div class="typegrid">
 <label>Typeface<select id="face">${['Classic serif', 'Modern sans', 'Typewriter', 'Book italic'].map((s, i) => `<option value="${i}" ${e.face == i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
 <label>Alignment<select id="align">${['Layout default', 'Left', 'Center', 'Right'].map((s, i) => `<option value="${i}" ${e.align == i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
 ${range('nameSize', 'Name size (%)', 55, 110)}${range('titleSize', 'Title size (%)', 60, 110)}
 ${range('quoteSize', 'Quote size (%)', 65, 106)}${range('spacing', 'Letter spacing', 0, 4, 0.25)}
 <label><input id="strong" type="checkbox" ${e.strong ? 'checked' : ''}> Bold name</label>
 <label><input id="caps" type="checkbox" ${e.caps ? 'checked' : ''}> Uppercase name</label>
 <label><input id="tint" type="checkbox" ${e.tint ? 'checked' : ''}> Custom text color</label>
 <label>Text color<input id="inkColor" type="color" value="${e.inkColor}"></label>
 <label><input id="crest" type="checkbox" ${e.crest ? 'checked' : ''}> House crest</label>
 <label><input id="showName" type="checkbox" ${e.showName ? 'checked' : ''}> Show name</label>
 </div>
 ${field('traitText', 'Trait line', 65)}
 <button id="resetType">Reset typography</button></details>
 <div class="actions">${['traits', 'details', 'date'].map((k, i) => `<label><input type="checkbox" id="${k}" ${e[k] ? 'checked' : ''}>${['Traits', 'Patronus & wand', 'Date'][i]}</label>`).join('')}</div>
 <div class="actions"><button class="primary" id="large">PNG · 2400 × 3600</button><button id="social">PNG · 1080 × 1620</button><button id="share">Share</button></div><p class="note" id="message" role="status"></p><button id="return">← Return to dossier</button></div>`,
    'editor',
  );
  $('artName').value = e.name;
  const preview = $('poster'),
    grip = $('crestGrip');
  let drag = null,
    frame = 0,
    settle,
    redraw = false;
  const syncText = bindLayers(preview, e, () => queue(false));
  function queue(full) {
    redraw ||= full;
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!preview.isConnected) return;
        if (redraw) {
          redraw = false;
          draw();
        } else {
          preview.compose();
          syncMark();
          syncText();
        }
      });
    clearTimeout(settle);
    const id = e.theme;
    settle = setTimeout(() => {
      if (preview.isConnected) renderPoster($('mini' + id), p, { ...e, theme: id }, photo, 0.32);
    }, 170);
  }

  function syncMark() {
    const { x, y, rx, ry } = preview.mark;
    const w = preview.offsetWidth / 600,
      h = preview.offsetHeight / 900;
    Object.assign(grip.style, {
      left: preview.offsetLeft + x * w + 'px',
      top: preview.offsetTop + y * h + 'px',
      width: Math.max(42, rx * 2 * w) + 'px',
      height: Math.max(42, ry * 2 * h) + 'px',
    });
    grip.hidden = !e.crest;
    for (const [key, margin, max, val] of [
      ['markX', rx, 600, x],
      ['markY', ry, 900, y],
    ]) {
      Object.assign($(key), { min: margin, max: max - margin, value: val, disabled: !e.crest });
    }
    $('defaultMark').disabled = !e.crest || !e.positions[e.theme];
    $('finish').disabled = !e.crest;
    $('moveHint').textContent = e.crest
      ? 'Drag the crest on the preview or use the sliders. Positions apply to the current layout.'
      : 'Turn on House crest under Text & styling to use these controls.';
  }
  function moveMark(x, y) {
    const { rx, ry } = preview.mark;
    e.positions[e.theme] = {
      x: Math.round(Math.max(rx, Math.min(600 - rx, x))),
      y: Math.round(Math.max(ry, Math.min(900 - ry, y))),
    };
    queue(false);
  }
  $('markX').oninput = $('markY').oninput = () => moveMark(+$('markX').value, +$('markY').value);
  $('defaultMark').onclick = () => {
    delete e.positions[e.theme];
    draw();
    thumbs();
  };
  $('finish').onchange = () => {
    e.finish = $('finish').value;
    draw();
    thumbs();
  };
  grip.onpointerdown = (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return;
    ev.preventDefault();
    const box = preview.getBoundingClientRect();
    drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, box, mark: preview.mark };
    grip.setPointerCapture(ev.pointerId);
  };
  grip.onpointermove = (ev) => {
    if (drag?.id !== ev.pointerId) return;
    moveMark(
      drag.mark.x + ((ev.clientX - drag.x) * 600) / drag.box.width,
      drag.mark.y + ((ev.clientY - drag.y) * 900) / drag.box.height,
    );
  };
  grip.onlostpointercapture = () => {
    drag = null;
  };
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(() => {
      if (!preview.isConnected) {
        observer.disconnect();
        return;
      }
      syncMark();
    });
    observer.observe(preview);
    observer.observe(preview.parentElement);
  }

  function draw() {
    $('edition').textContent = e.personal
      ? 'Personal portrait'
      : sceneNames[e.scene === 'auto' ? defaults[+e.theme] : +e.scene];
    $('message').textContent =
      e.personal && !photo
        ? 'Choose a photo to see your portrait. The illustration is a preview.'
        : '';
    renderPoster(preview, p, e, photo, 1.5, true);
    syncText();
    syncMark();
    for (let i = 0; i < themes[p.h].length; i++)
      $('design' + i).setAttribute('aria-pressed', i === +e.theme);
  }
  let refresh,
    thumbFrame = 0;
  function thumbs() {
    cancelAnimationFrame(thumbFrame);
    const order = [...layoutOrder];
    function batch() {
      if (!preview.isConnected) return;
      const start = performance.now();
      do {
        const i = order.shift();
        renderPoster($('mini' + i), p, { ...e, theme: i }, photo, 0.32);
      } while (order.length && performance.now() - start < 5);
      if (order.length) thumbFrame = requestAnimationFrame(batch);
    }
    thumbFrame = requestAnimationFrame(batch);
  }
  for (const i of layoutOrder) {
    $('design' + i).onclick = () => {
      e.theme = i;
      $('theme').value = String(i);
      draw();
    };
  }
  thumbs();
  $('mode').onchange = () => {
    e.personal = !!$('mode').selectedIndex;
    $('crop').hidden = !e.personal;
    $('sceneLabel').hidden = e.personal;
    draw();
    thumbs();
  };
  $('resetType').onclick = () => {
    Object.assign(e, typeDefaults);
    for (let k in typeDefaults) {
      let el = $(k);
      if (el.type === 'checkbox') el.checked = e[k];
      else el.value = e[k];
    }
    draw();
    thumbs();
  };
  for (let k of [
    ...Object.keys(typeDefaults),
    'scene',
    'theme',
    'artName',
    'title',
    'quote',
    'traits',
    'details',
    'date',
    'x',
    'y',
    'rotate',
    'zoom',
  ])
    $(k).oninput = (ev) => {
      let t = ev.target;
      if (k === 'inkColor') $('tint').checked = e.tint = true;
      e[k === 'artName' ? 'name' : k] =
        t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
      if (t.type === 'range') queue(true);
      else draw();
      if (k !== 'theme') {
        clearTimeout(refresh);
        refresh = setTimeout(() => {
          if (preview.isConnected && editor === e) thumbs();
        }, 200);
      }
    };
  $('file').onchange = async (ev) => {
    let file = ev.target.files[0];
    if (!file) return;
    let token = ++uploadId,
      url = URL.createObjectURL(file),
      img = asset(url);
    uploading = true;
    try {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error();
      await img.decode();
      if (editor !== e || token !== uploadId) return;
      if (photo) Object.assign(e, { x: 0, y: 0, zoom: 1, rotate: 0 });
      photo = img;
      if (state.page === 'studio') {
        $('sliders').hidden = false;
        for (let k of ['zoom', 'x', 'y', 'rotate']) $(k).value = e[k];
        draw();
        thumbs();
      }
    } catch {
      toast('Choose a readable JPEG, PNG or WebP file.');
    } finally {
      URL.revokeObjectURL(url);
      if (token === uploadId) uploading = false;
    }
  };
  $('resetPhoto').onclick = () => {
    Object.assign(e, { x: 0, y: 0, zoom: 1, rotate: 0 });
    for (let k of ['zoom', 'x', 'y', 'rotate']) $(k).value = e[k];
    $('sliders').hidden = !photo;
    draw();
    thumbs();
  };
  $('remove').onclick = () => {
    uploadId++;
    uploading = false;
    photo = null;
    Object.assign(e, { x: 0, y: 0, zoom: 1, rotate: 0 });
    for (let k of ['zoom', 'x', 'y', 'rotate']) $(k).value = e[k];
    $('sliders').hidden = !photo;
    draw();
    thumbs();
  };
  $('return').onclick = () => go('record');
  async function output(scale, share) {
    let msg = $('message');
    if (uploading || (e.personal && !photo)) {
      msg.textContent = 'Choose a photo and wait for its preview.';
      return;
    }
    try {
      msg.textContent = 'Preparing your poster…';
      await document.fonts.ready;
      let c = document.createElement('canvas');
      renderPoster(c, p, e, photo, scale);
      let blob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
      if (!blob) throw Error('PNG unavailable');
      let file = new File([blob], 'Hogwarts-' + houses[p.h] + '.png', { type: 'image/png' });
      if (share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          msg.textContent = 'Poster shared.';
          return;
        } catch (err) {
          if (err.name === 'AbortError') throw err;
        }
      }
      download(blob, file.name);
      msg.textContent =
        (share ? 'Sharing unavailable. ' : '') +
        'PNG ready · ' +
        c.width +
        ' × ' +
        c.height +
        ' · Download started.';
    } catch (err) {
      msg.textContent =
        err.name === 'AbortError'
          ? 'Sharing cancelled.'
          : 'Export failed. Try the smaller social PNG.';
    }
  }
  $('large').onclick = () => output(4);
  $('social').onclick = () => output(1.8);
  $('share').onclick = () => output(1.8, true);
  draw();
}

export { studio, resetPoster };
