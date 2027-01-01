import { lettering } from './layers.js';
import { canvas, metals, line, circle, drawWand } from '../core/canvas.js';
import { houses } from '../journey/questions.js';
import { monoSprite, crestSprite, arms } from './crests.js';
import { animals } from '../journey/patronus.js';
import { offset } from './catalog.js';
import { drawEdition } from './editorial.js';
import { picture } from './photo.js';
import { editions } from './editions.js';
import { tau } from '../core/dom.js';

function renderPoster(c, p, e, pic, scale, cache = false) {
  const surface = cache ? document.createElement('canvas') : c;
  const g = canvas(surface, 600, 900, scale),
    h = p.h,
    t = +e.theme,
    paper = '#f5eddd',
    ink = ['#420f15', '#082e24', '#0d223e', '#33230f'][h],
    accent = ['#ffb198', '#a2dbb8', '#bad7fe', '#f7ca76'][h];
  const name = e.name.trim() || p.name,
    house = houses[h],
    traits = e.traitText;
  function rect(x, y, w, l, col) {
    g.fillStyle = col;
    g.fillRect(x, y, w, l);
  }
  const text = lettering(g, e, scale);
  c.groups = text.groups;
  let mark;
  function houseMark(x, y, size) {
    mark = { x, y, size, rx: Math.ceil(size * 0.46) + 5, ry: Math.ceil(size * 0.574) + 5 };
  }
  function compose() {
    const ctx = c.getContext('2d');
    if (cache) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(surface, 0, 0);
      ctx.scale(scale, scale);
    }
    text.paint(ctx);
    const { x, y, size } = (c.mark = { ...mark, ...e.positions?.[t] });
    if (e.crest)
      arms(
        ctx,
        h,
        x - size * 0.46,
        y - size * 0.573,
        size * 0.92,
        e.finish && e.finish !== 'original' ? monoSprite(e.finish) : crestSprite,
      );
  }
  function styled(
    s,
    x,
    y,
    size,
    max,
    col,
    style = '',
    family = 'Georgia, serif',
    central = false,
    kind = '',
  ) {
    g.save();
    if (kind) {
      const id = kind === 'name' ? 0 : kind === 'title' ? 1 : 2;
      if (!id && !e.showName) {
        g.restore();
        return;
      }
      if (!id && e.caps) s = s.toUpperCase();
      size *= [e.nameSize, e.titleSize, e.quoteSize][id] / 100;
      family = ['Georgia,serif', 'Arial,sans-serif', 'Courier New,monospace', 'Georgia,serif'][
        +e.face
      ];
      if (e.face == 3) style = 'italic';
      if (!id && e.strong) style += ' bold';
      if (e.tint) col = e.inkColor;
      if ('letterSpacing' in g) g.letterSpacing = e.spacing + 'px';
    }
    const align =
      kind && +e.align ? ['', 'left', 'center', 'right'][e.align] : central ? 'center' : 'left';
    x = (central ? x - max / 2 : x) + (align === 'center' ? max / 2 : align === 'right' ? max : 0);
    g.fillStyle = col;
    g.textAlign = align;
    g.font = style + ' ' + size + 'px ' + family;
    const width = g.measureText(s).width;
    if (width > max) g.font = style + ' ' + (size * max) / width + 'px ' + family;
    const compact = (v) => v.replace(/\s/g, '').toLowerCase();
    const key =
      kind ||
      (compact(s) === compact(house)
        ? 'house'
        : compact(s) === compact(traits)
          ? 'traits'
          : s === e.stamp
            ? 'date'
            : y >= 760
              ? 'details'
              : 'labels');
    text.write(key, s, x, y, max);
    g.restore();
  }
  function txt(
    s,
    x,
    y,
    size,
    max,
    color = paper,
    style = '',
    family = 'Georgia, serif',
    kind = '',
  ) {
    styled(
      s,
      x,
      y,
      size,
      max,
      color,
      style,
      family,
      false,
      kind ||
        ([641, 623, 697, 636].includes(y) && s === name
          ? 'name'
          : [553, 659, 734, 674].includes(y) && s === e.title
            ? 'title'
            : ''),
    );
  }

  function tag(s, x, y, max, color = paper, n = 12) {
    txt(s.toUpperCase().split('').join(' '), x, y, n, max, color, 'bold', 'Arial, sans-serif');
  }
  function quote(x, y, max, color, n) {
    let s = e.quote.trim();
    if (!s) return;
    g.font = 'italic ' + n + 'px Georgia, serif';
    let words = s.split(/\s+/),
      lines = [''];
    for (let word of words) {
      let v = lines.at(-1);
      if (v && g.measureText(v + ' ' + word).width > max) lines.push(word);
      else lines[lines.length - 1] = (v + ' ' + word).trim();
    }
    if (lines.length > 1) {
      let cuts = [...s.matchAll(/\s/g)].map((m) => m.index),
        k =
          cuts.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0] ||
          Math.floor(s.length / 2);
      lines = [s.slice(0, k), s.slice(k).trim()];
    }
    lines.forEach((v, i) =>
      txt(v, x, y + i * (n + 5), n, max, color, 'italic', 'Georgia', 'quote'),
    );
  }
  function footer(col) {
    if (e.date) txt(e.stamp, 36, 875, 12, 240, col, '', 'Arial');
  }
  function data(x, y, w, col) {
    if (!e.details) return;
    tag('Patronus', x, y, w * 0.32, col, 10);
    tag('Wand', x + w * 0.36, y, w * 0.63, col, 10);
    txt(animals[p.animal], x, y + 30, 24, w * 0.32, col);
    txt(
      p.w.wood + ' / ' + p.w.core + ' / ' + p.w.length + ' / ' + p.w.flex,
      x + w * 0.36,
      y + 29,
      18,
      w * 0.64,
      col,
    );
  }
  function shade(y, end, from, to) {
    let grad = g.createLinearGradient(0, y, 0, end);
    grad.addColorStop(0, from);
    grad.addColorStop(1, to);
    rect(0, y, 600, end - y, grad);
  }
  if (t >= offset) {
    drawEdition(
      {
        g,
        h,
        e,
        p,
        house,
        name,
        traits,
        rect,
        shade,
        styled,
        write: text.write,
        personal: !!(e.personal && pic),
        houseMark,
        image: (...box) => picture(g, h, e, pic, ...box),
      },
      editions[t - offset],
    );
  } else if (t === 0) {
    rect(0, 0, 600, 900, '#080910');
    if (e.personal && pic) picture(g, h, e, pic, 0, 162, 600, 345);
    else picture(g, h, e, pic, 0, 0, 600, 900);
    shade(0, 260, '#04080ef0', '#04080e00');
    shade(300, 600, '#08091000', '#080910ea');
    rect(0, 600, 600, 148, '#080910ea');
    rect(0, 748, 600, 152, '#080910f5');
    tag('Hogwarts   /   The unseen self', 35, 49, 395);
    txt(house, 30, 136, 91, 416);
    houseMark(520, 89, 100, accent);
    txt(e.title, 37, 553, 27, 524, accent, 'italic');
    txt(name, 31, 641, 70, 535);
    if (e.traits) tag(traits, 37, 677, 521, accent, 11);
    quote(37, 720, 523, paper, 22);
    if (e.details) rect(36, 773, 527, 1, '#f5eddd88');
    data(37, 801, 524, paper);
    footer(paper);
  } else if (t === 1) {
    rect(0, 0, 600, 900, paper);
    tag('The unseen self', 34, 48, 265, ink);
    tag('Hogwarts', 439, 48, 124, ink);
    rect(34, 65, 531, 2, ink);
    txt(house.toUpperCase(), 30, 145, 83, 535, ink);
    picture(g, h, e, pic, 34, 171, 532, 371);
    rect(34, 556, 531, 1, ink);
    houseMark(510, 634, 94, ink);
    txt(name, 31, 623, 54, 416, ink);
    txt(e.title, 35, 659, 26, 406, ink, 'italic');
    if (e.traits) tag(traits, 36, 697, 402, ink, 10);
    quote(35, 743, 530, ink, 23);
    rect(35, 790, 530, 1, ink);
    data(36, 814, 528, ink);
    footer(ink);
  } else if (t === 2) {
    rect(0, 0, 600, 900, ink);
    picture(g, h, e, pic, 133, 0, 467, 592);
    g.save();
    g.translate(97, 486);
    g.rotate(-Math.PI / 2);
    txt(house, 0, 0, 111, 460, paper);
    g.restore();
    houseMark(66, 548, 65, accent);
    tag('Hogwarts    /    The unseen self', 35, 629, 337, accent, 10);
    txt(name, 32, 697, 61, 533);
    txt(e.title, 36, 734, 25, 523, accent, 'italic');
    if (e.traits) txt(traits, 36, 770, 17, 285, paper, '', 'Arial');
    quote(36, 805, 282, paper, 18);
    if (e.details) {
      rect(340, 752, 1, 92, accent);
      tag('Patronus', 361, 767, 190, accent, 10);
      txt(animals[p.animal], 361, 790, 21, 197);
      tag('Wand', 361, 811, 198, accent, 10);
      txt(p.w.wood + ' / ' + p.w.core, 361, 831, 16, 205);
      txt(p.w.length + ' / ' + p.w.flex, 361, 849, 15, 193);
    }
    footer(paper);
  } else {
    const dark = [4, 6, 7, 9, 10, 12, 13, 15].includes(t),
      base = dark ? (t === 9 ? ink : '#091323') : paper,
      fg = dark ? paper : ink,
      metal = dark ? metals[h] : ink;
    rect(0, 0, 600, 900, base);
    function center(s, y, n, max = 490, col = fg, style = '') {
      styled(
        s,
        300,
        y,
        n,
        max,
        col,
        style,
        'Georgia,serif',
        true,
        y === 639 ? 'name' : y === 678 ? 'title' : [751, 776, 757].includes(y) ? 'quote' : '',
      );
    }
    function frame(x, y, w, H) {
      g.strokeStyle = metal;
      g.lineWidth = 1.3;
      g.strokeRect(x, y, w, H);
    }

    function arch() {
      g.beginPath();
      g.arc(300, 286, 201, Math.PI, 2 * Math.PI);
      g.lineTo(501, 525);
      g.lineTo(99, 525);
      g.closePath();
    }
    if (t === 3) {
      rect(0, 0, 600, 159, ink);
      tag('Hogwarts   /   Archive', 36, 49, 352, paper);
      txt(house, 32, 122, 68, 390, paper);
      houseMark(507, 80, 105);
      picture(g, h, e, pic, 36, 188, 528, 359);
    } else if (t === 4) {
      frame(22, 22, 556, 856);
      tag('Hogwarts   /   Field study', 48, 68, 315, metal);
      txt(house, 46, 130, 52, 354);
      houseMark(490, 95, 89);
      picture(g, h, e, pic, 48, 167, 504, 380);
    } else if (t === 5) {
      frame(24, 24, 552, 852);
      frame(31, 31, 538, 838);
      tag('Ministry of Magic  /  Educational records', 53, 74, 491, ink);
      rect(53, 94, 494, 1, ink);
      txt('Student Registry', 49, 156, 55, 502, ink);
      picture(g, h, e, pic, 53, 196, 273, 341);
      houseMark(439, 315, 143);
      txt(house, 350, 459, 32, 198, ink);
      tag('Hogwarts', 368, 494, 152, ink);
    } else if (t === 6) {
      frame(22, 22, 556, 856);
      picture(g, h, e, pic, 57, 62, 486, 392);
      frame(49, 54, 502, 408);
      houseMark(300, 506, 102);
      txt(house, 54, 524, 33, 176, metal, 'italic');
      tag('Hogwarts', 392, 521, 152, metal);
    } else if (t === 7) {
      frame(26, 26, 548, 848);
      tag('Restricted collection    /    07-0' + (h + 1), 51, 75, 377, metal);
      txt('THE UNSEEN', 48, 145, 52, 345);
      txt('SELF', 48, 211, 69, 350);
      houseMark(483, 136, 104);
      txt(house, 245, 205, 30, 168, metal, 'italic');
      picture(g, h, e, pic, 50, 244, 500, 303);
    } else if (t === 8) {
      frame(27, 27, 546, 846);
      tag('Hogwarts  /  Personal correspondence', 55, 77, 485, ink);
      txt('An invitation', 51, 148, 52, 485, ink, 'italic');
      picture(g, h, e, pic, 54, 190, 282, 339);
      houseMark(450, 289, 112);
      txt('Welcome to', 363, 426, 25, 180, ink, 'italic');
      txt(house, 361, 471, 32, 184, ink);
    } else if (t === 9) {
      center('H O G W A R T S', 56, 16, 380, metal);
      g.save();
      arch();
      g.clip();
      picture(g, h, e, pic, 99, 85, 402, 440);
      g.restore();
      arch();
      g.strokeStyle = metal;
      g.lineWidth = 3;
      g.stroke();
      for (let x of [60, 540]) {
        line(g, x, 112, x, 276);
        line(g, x, 340, x, 524);
      }
      houseMark(300, 511, 113);
    } else if (t === 10) {
      center(house, 96, 66, 480, metal);
      g.save();
      g.beginPath();
      g.arc(300, 326, 172, 0, tau);
      g.clip();
      picture(g, h, e, pic, 128, 154, 344, 344);
      g.restore();
      g.strokeStyle = metal;
      circle(g, 300, 326, 183);
      g.save();
      g.translate(300, 326);
      g.rotate(-0.49);
      g.beginPath();
      g.ellipse(0, 0, 275, 194, 0, 0, tau);
      g.stroke();
      g.restore();

      houseMark(300, 509, 110);
    } else if (t === 12) {
      frame(21, 21, 558, 858);
      center(house, 94, 59, 472, metal);
      g.strokeStyle = metal;
      for (let i = 0; i < 72; i++) {
        let a = (i * tau) / 72,
          r = i % 6 ? 201 : 217;
        line(
          g,
          300 + 186 * Math.cos(a),
          337 + 186 * Math.sin(a),
          300 + r * Math.cos(a),
          337 + r * Math.sin(a),
        );
      }
      circle(g, 300, 337, 180);
      g.save();
      g.beginPath();
      g.arc(300, 337, 173, 0, tau);
      g.clip();
      picture(g, h, e, pic, 127, 164, 346, 346);
      g.restore();
      houseMark(300, 519, 94);
    } else if (t === 13) {
      rect(0, 0, 600, 900, ink);
      g.save();
      g.beginPath();
      g.moveTo(90, 0);
      g.lineTo(510, 0);
      g.lineTo(510, 368);
      g.lineTo(300, 466);
      g.lineTo(90, 368);
      g.closePath();
      g.clip();
      picture(g, h, e, pic, 90, 0, 420, 466);
      g.restore();
      g.strokeStyle = metal;
      g.lineWidth = 2;
      for (let d of [0, 7])
        line(g, 80 - d, 0, 80 - d, 375 + d, 300, 479 + d, 520 + d, 375 + d, 520 + d, 0);
      houseMark(300, 441, 104);
      center(house, 552, 45, 490, metal);
    } else if (t === 14) {
      frame(23, 23, 554, 854);
      frame(30, 30, 540, 840);
      center('H O G W A R T S', 78, 17, 420, ink);
      g.save();
      g.beginPath();
      g.ellipse(300, 291, 142, 184, 0, 0, tau);
      g.clip();
      picture(g, h, e, pic, 158, 107, 284, 368);
      g.restore();
      for (let d of [6, 10]) {
        g.beginPath();
        g.ellipse(300, 291, 142 + d, 184 + d, 0, 0, tau);
        g.stroke();
      }
      for (let x of [91, 509]) {
        line(g, x, 122, x, 263);
        line(g, x, 319, x, 460);
        circle(g, x, 291, 8);
      }
      houseMark(300, 469, 78);
      center(house, 565, 55, 460, ink, 'italic');
    } else if (t === 15) {
      if (e.personal && pic) picture(g, h, e, pic, 0, 125, 600, 360);
      else picture(g, h, e, pic, 0, 0, 600, 534);
      shade(0, 180, '#030714ef', '#03071400');
      shade(342, 534, '#09132300', base);
      center(house, 95, 65, 516, paper);
      g.strokeStyle = metal;
      line(g, 40, 504, 227, 504);
      line(g, 373, 504, 560, 504);
      houseMark(300, 504, 116);
    } else {
      rect(0, 0, 600, 12, ink);
      txt(house.toUpperCase(), 38, 110, 72, 520, ink);
      g.save();
      g.beginPath();
      g.rect(42, 196, 137, 295);
      g.rect(189, 152, 222, 383);
      g.rect(421, 196, 137, 295);
      g.clip();
      picture(g, h, e, pic, 42, 152, 516, 383);
      g.restore();
      houseMark(300, 511, 101);
    }
    const left = t < 9,
      margin = 52;
    if (left) {
      txt(name, 49, 636, 58, 501, fg);
      txt(e.title, 52, 674, 24, 496, metal, 'italic');
      if (e.traits) tag(traits, 52, 711, 496, metal, 11);
      quote(52, e.traits ? 745 : 730, 495, fg, 21);
    } else {
      center(name, 639, 57);
      center((t === 9 ? house + '   ·   ' : '') + e.title, 678, 25, 493, metal, 'italic');
      if (e.traits) center(traits.toUpperCase(), 714, 15, 485);
      const s = e.quote.trim();
      if (s) {
        g.font = 'italic 21px Georgia';
        let k = [...s.matchAll(/\s/g)]
          .map((m) => m.index)
          .sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0];
        if (g.measureText(s).width > 488 && k) {
          center(s.slice(0, k), 751, 21, 488, fg, 'italic');
          center(s.slice(k + 1), 776, 21, 488, fg, 'italic');
        } else center(s, 757, 21, 488, fg, 'italic');
      }
    }
    if (e.details) {
      if ([4, 5, 8].includes(t)) {
        g.save();
        g.translate(300, 806);
        g.scale(0.55, 0.44);
        g.rotate(0.24);
        g.translate(-300, -110);
        drawWand(g, p.w);
        g.restore();
      } else rect(margin, 799, 496, 1, metal);
      center(
        animals[p.animal] + ' Patronus   ·   ' + p.w.wood + '   ·   ' + p.w.core,
        840,
        20,
        491,
        fg,
      );
    }
    if (e.date) {
      rect(210, 864, 180, 19, base);
      center(e.stamp, 877, 13, 166, fg);
    }
  }
  if (cache) {
    if (c.width !== surface.width || c.height !== surface.height) {
      c.width = surface.width;
      c.height = surface.height;
    }
    c.compose = compose;
  }
  compose();
}

export { renderPoster };
