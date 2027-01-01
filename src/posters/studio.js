import { panel, bindLayers } from './layers.js';
import { crestSprite, prepareCrests, arms, monoSprite } from './crests.js';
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
// The native range is still the value, focus and keyboard control.
// On desktop, align mouse coordinates to a known 16px thumb and capture
// the pointer. One drag keeps its initial geometry and grab point.
function desktopRanges(pane, hold, release) {
  const css = document.createElement('style');
  css.textContent = `
    @media (any-pointer:fine) {
      .editor input[type=range].mouseRange {
        appearance:none; box-sizing:border-box; display:block; height:28px;
        border:0; background:transparent; padding:0; cursor:grab;
        user-select:none; -webkit-user-select:none;
      }
      .editor .mouseRange:active{cursor:grabbing}
      .editor .mouseRange:disabled{opacity:.5;cursor:default}
      .mouseRange::-webkit-slider-runnable-track {
        height:5px;border-radius:4px;background:linear-gradient(to right,var(--gold) var(--fill),#595b62 var(--fill));
      }
      .mouseRange::-webkit-slider-thumb {
        appearance:none;width:16px;height:16px;border-radius:50%;margin-top:-5.5px;background:var(--gold);
      }
      .mouseRange::-moz-range-track {height:5px;border-radius:4px;background:#595b62}
      .mouseRange::-moz-range-progress {height:5px;border-radius:4px;background:var(--gold)}
      .mouseRange::-moz-range-thumb {width:16px;height:16px;border:0;border-radius:50%;background:var(--gold)}
    }
  `;
  pane.append(css);
  const ranges = [...pane.querySelectorAll('input[type=range]')];
  const fraction = (input) =>
    (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min) || 1);
  function paint(input) {
    const fill = 100 * fraction(input) + '%';
    if (input.style.getPropertyValue('--fill') !== fill) input.style.setProperty('--fill', fill);
  }
  function sync() {
    for (const input of ranges) paint(input);
  }
  for (const input of ranges) {
    input.classList.add('mouseRange');
    input.addEventListener('input', () => paint(input));
    let mouse;
    function move(ev) {
      if (ev.pointerId !== mouse?.id) return;
      const ratio = Math.max(0, Math.min(1, (ev.clientX - mouse.left - mouse.offset) / mouse.span));
      const value = input.value;
      input.valueAsNumber = mouse.min + ratio * mouse.range;
      if (input.value !== value) input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function end(ev) {
      if (!mouse || (ev.pointerId != null && ev.pointerId !== mouse.id)) return;
      if (ev.type === 'pointerup') move(ev);
      const { id, initial } = mouse;
      mouse = null;
      window.removeEventListener('blur', end);
      if (input.hasPointerCapture(id)) input.releasePointerCapture(id);
      release(id);
      if (initial !== input.value) input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    input.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'mouse' || !ev.isPrimary || ev.button !== 0 || input.disabled) return;
      const box = input.getBoundingClientRect(),
        span = box.width - 16;
      if (span <= 0) return;
      ev.preventDefault();
      input.focus({ preventScroll: true });
      const left = box.left + 8,
        delta = ev.clientX - (left + span * fraction(input));
      mouse = {
        id: ev.pointerId,
        left,
        span,
        offset: Math.abs(delta) <= 8 ? delta : 0,
        min: +input.min,
        range: input.max - input.min,
        initial: input.value,
      };
      hold(ev.pointerId);
      input.setPointerCapture(ev.pointerId);
      window.addEventListener('blur', end);
      if (mouse.offset === 0) move(ev);
    });
    input.addEventListener('pointermove', move);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      input.addEventListener(event, end);
  }
  return sync;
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
 <div id="sliders" ${photo ? '' : 'hidden'}>${range('zoom', 'Zoom', 1, 4, 0.001)}${range('x', 'Horizontal position', -100, 100, 0.1)}${range('y', 'Vertical position', -100, 100, 0.1)}${range('rotate', 'Rotation', -180, 180, 0.1)}<button id="resetPhoto">Reset crop</button><button id="remove">Remove photo</button></div></div>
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
 ${range('nameSize', 'Name size (%)', 55, 110, 0.1)}${range('titleSize', 'Title size (%)', 60, 110, 0.1)}
 ${range('quoteSize', 'Quote size (%)', 65, 106, 0.1)}${range('spacing', 'Letter spacing', 0, 4, 0.01)}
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

  // Keep the export model exact. A separate, fixed-size crest bitmap moves
  // over the preview via a compositor transform, without repainting the art.
  const badge = document.createElement('canvas');
  badge.width = 199;
  badge.height = 248;
  badge.style.cssText = 'display:block;pointer-events:none';
  grip.append(badge);
  Object.assign(grip.style, {
    left: '0',
    top: '0',
    display: 'grid',
    placeItems: 'center',
    willChange: 'transform',
  });
  const markX = $('markX'),
    markY = $('markY');
  const screen = Object.create(e, { crest: { value: false } });
  let drag = null,
    frame = 0,
    settle,
    redraw = false,
    draft = false,
    paused = false,
    pendingGallery = false;
  let sx = 1,
    sy = 1,
    originX = 0,
    originY = 0,
    lastFinish;
  let source = null,
    small = null;
  let syncRequired = false,
    rangeInput = false;
  const syncText = bindLayers(preview, e, () => {
    syncRequired ||= !rangeInput;
    queue(false);
  });
  // The native thumb already tracks input. Avoid writing the same value
  // back during a drag, especially on touch devices.
  for (const input of [$('textX'), $('textY')]) {
    const handler = input.oninput;
    input.oninput = (ev) => {
      rangeInput = true;
      try {
        handler(ev);
      } finally {
        rangeInput = false;
      }
    };
  }
  const editorPane = preview.closest('.editor');
  for (const slider of editorPane.querySelectorAll('input[type=range]')) {
    slider.style.touchAction = 'pan-y';
    slider.style.paddingInline = '0';
    // Longer tracks give small pointer movements finer positional control.
    slider.closest('label').style.gridColumn = '1 / -1';
    if (['textX', 'textY', 'markX', 'markY'].includes(slider.id)) slider.step = '0.1';
  }
  // An idle pointer is still a live drag. Never restore high resolution
  // or start a gallery batch until its button actually comes up.
  let held = null;
  const syncRanges = desktopRanges(
    editorPane,
    (id) => {
      held = id;
      deferWork();
    },
    (id) => {
      if (held === id) {
        held = null;
        deferWork();
      }
    },
  );
  $('layer').addEventListener('change', syncRanges);
  for (const el of [grip, preview]) {
    el.addEventListener('gotpointercapture', (ev) => {
      held = ev.pointerId;
      deferWork();
    });
    el.addEventListener('lostpointercapture', (ev) => {
      if (held === ev.pointerId) {
        held = null;
        deferWork();
      }
    });
  }
  // Keep the interaction texture modest even for multi-megapixel uploads.
  function proxy() {
    if (!photo || !e.personal) return null;
    if (source === photo) return small;
    source = photo;
    const k = Math.min(1, 1024 / Math.max(photo.width, photo.height));
    if (k === 1) return (small = photo);
    small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(photo.width * k));
    small.height = Math.max(1, Math.round(photo.height * k));
    small.getContext('2d').drawImage(photo, 0, 0, small.width, small.height);
    return small;
  }
  const dirtyLayouts = new Set();
  function deferWork() {
    dirtyLayouts.add(+e.theme);
    if (!paused) {
      paused = true;
      if (thumbFrame) {
        cancelAnimationFrame(thumbFrame);
        thumbFrame = 0;
        pendingGallery = true;
      }
    }
    clearTimeout(settle);
    if (held !== null) return;
    settle = setTimeout(() => {
      if (!preview.isConnected) return;
      paused = false;
      if (draft) draw();
      else syncRanges();
      if (pendingGallery) {
        pendingGallery = false;
        thumbs();
      } else
        for (const theme of dirtyLayouts)
          renderPoster($('mini' + theme), p, { ...e, theme }, proxy(), 0.32);
      dirtyLayouts.clear();
    }, 220);
  }
  function queue(full) {
    redraw ||= full;
    deferWork();
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!preview.isConnected) return;
      if (redraw) {
        redraw = false;
        draft = true;
        renderPoster(
          preview,
          p,
          screen,
          proxy(),
          Math.min(held === null ? 0.8 : 0.6, Math.max(0.4, Math.ceil(sx * 10) / 10)),
          true,
        );
      } else {
        preview.compose();
        if (syncRequired) {
          syncText();
          syncRanges();
        }
        syncRequired = false;
      }
    });
  }
  function translateMark() {
    const { x, y } = preview.mark;
    grip.style.transform =
      'translate3d(' +
      (originX + x * sx) +
      'px,' +
      (originY + y * sy) +
      'px,0) translate(-50%,-50%)';
  }
  function measureMark() {
    if (!preview.mark) return;
    const { rx, ry, size } = preview.mark;
    const box = preview.getBoundingClientRect(),
      parent = preview.offsetParent.getBoundingClientRect();
    sx = box.width / 600;
    sy = box.height / 900;
    originX = box.left - parent.left;
    originY = box.top - parent.top;
    grip.style.width = Math.max(42, rx * 2 * sx) + 'px';
    grip.style.height = Math.max(42, ry * 2 * sy) + 'px';
    badge.style.width = size * 0.92 * sx + 'px';
    badge.style.height = ((size * 0.92 * 248) / 199) * sy + 'px';
    translateMark();
  }
  function syncMark() {
    const { x, y, rx, ry } = preview.mark;
    if (lastFinish !== e.finish) {
      const ctx = badge.getContext('2d');
      ctx.clearRect(0, 0, 199, 248);
      arms(ctx, p.h, 0, 0, 199, e.finish === 'original' ? crestSprite : monoSprite(e.finish));
      lastFinish = e.finish;
    }
    grip.style.display = e.crest ? 'grid' : 'none';
    measureMark();
    Object.assign(markX, { min: rx, max: 600 - rx, value: x, disabled: !e.crest });
    Object.assign(markY, { min: ry, max: 900 - ry, value: y, disabled: !e.crest });
    $('defaultMark').disabled = !e.crest || !e.positions[e.theme];
    $('finish').disabled = !e.crest;
    $('moveHint').textContent = e.crest
      ? 'Drag the crest on the preview or use the sliders. Positions apply to the current layout.'
      : 'Turn on House crest under Text & styling to use these controls.';
  }
  function moveMark(x, y) {
    const { rx, ry } = preview.mark;
    const position = {
      x: Math.max(rx, Math.min(600 - rx, x)),
      y: Math.max(ry, Math.min(900 - ry, y)),
    };
    e.positions[e.theme] = position;
    preview.mark = { ...preview.mark, ...position };
    translateMark();
    if (drag) {
      markX.value = position.x;
      markY.value = position.y;
      syncRanges();
    }
    if ($('defaultMark').disabled) $('defaultMark').disabled = false;
    deferWork();
  }
  markX.oninput = markY.oninput = () => moveMark(+markX.value, +markY.value);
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
      measureMark();
    });
    observer.observe(preview);
    observer.observe(preview.parentElement);
  }

  function draw() {
    syncRequired = false;
    $('edition').textContent = e.personal
      ? 'Personal portrait'
      : sceneNames[e.scene === 'auto' ? defaults[+e.theme] : +e.scene];
    $('message').textContent =
      e.personal && !photo
        ? 'Choose a photo to see your portrait. The illustration is a preview.'
        : '';
    cancelAnimationFrame(frame);
    frame = 0;
    redraw = false;
    draft = false;
    if (!photo) {
      source = null;
      small = null;
    }
    renderPoster(preview, p, screen, photo, 1.5, true);
    syncText();
    syncMark();
    syncRanges();
    for (let i = 0; i < themes[p.h].length; i++)
      $('design' + i).setAttribute('aria-pressed', i === +e.theme);
  }
  let refresh,
    thumbFrame = 0;
  function thumbs() {
    if (paused) {
      pendingGallery = true;
      return;
    }
    cancelAnimationFrame(thumbFrame);
    const order = [...layoutOrder];
    function batch() {
      thumbFrame = 0;
      if (!preview.isConnected) return;
      const start = performance.now();
      do {
        const i = order.shift();
        renderPoster($('mini' + i), p, { ...e, theme: i }, proxy(), 0.32);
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
      if (t.type === 'range') {
        clearTimeout(refresh);
        pendingGallery = true;
        queue(true);
        return;
      } else draw();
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
