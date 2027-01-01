import { animals } from '../journey/patronus.js';

// Every layout receives a 600 x 900 drawing surface. All dimensions scale on export.
function drawEdition(context, edition) {
  const { g, h, e, p, rect, styled, house, name, traits } = context;
  const ink = '#191c19',
    paper = '#f1e9d6';
  const tone = ['#942321', '#135344', '#1b3e62', '#8c5413'][h];
  const highlight = ['#ff6747', '#a5d5a1', '#aecbf0', '#ffca57'][h];
  const serif = 'Bodoni, Georgia, serif',
    display = 'Condensed, Arial, sans-serif',
    sans = 'DM, Arial, sans-serif';
  function type(str, x, y, size, width, color, font = sans, align = 'left', tracking = 0) {
    g.save();
    g.fillStyle = color;
    g.textAlign = align;
    g.letterSpacing = tracking + 'px';
    g.font = (font === display ? '800 ' : font === sans ? '500 ' : '') + size + 'px ' + font;
    const key =
      str.toLowerCase() === house.toLowerCase()
        ? 'house'
        : str === e.stamp
          ? 'date'
          : str === traits.toUpperCase()
            ? 'traits'
            : y >= 800
              ? 'details'
              : 'labels';
    context.write(key, str, x, y, width);
    g.restore();
  }
  function label(str, x, y, width, color = ink, align = 'left', size = 11) {
    type(str.toUpperCase(), x, y, size, width, color, sans, align, 1.7);
  }
  function credit(x, y, width, color, center = false, size = 44) {
    const left = center ? x - width / 2 : x;
    styled(name, x, y, size, width, color, '', serif, center, 'name');
    styled(e.title, x, y + 34, 21, width, color, 'italic', serif, center, 'title');
    if (e.traits)
      label(
        traits,
        left + (center ? width / 2 : 0),
        y + 60,
        width,
        color,
        center ? 'center' : 'left',
        10,
      );
  }
  function notes(x, y, w, color, center = false) {
    const align = center ? 'center' : 'left';
    const quote = e.quote.trim();
    if (quote) {
      g.font = 'italic 18px Georgia';
      const breaks = [...quote.matchAll(/\s/g)].map((m) => m.index);
      let split = breaks.sort(
        (a, b) => Math.abs(a - quote.length / 2) - Math.abs(b - quote.length / 2),
      )[0];
      const rows =
        g.measureText(quote).width > w && split
          ? [quote.slice(0, split), quote.slice(split + 1)]
          : [quote];
      rows.forEach((str, i) =>
        styled(str, x, y + i * 23, 18, w, color, 'italic', serif, center, 'quote'),
      );
    }
    if (e.details)
      label(
        animals[p.animal] + '   /   ' + p.w.wood + '   /   ' + p.w.core,
        x,
        y + 56,
        w,
        color,
        align,
        10,
      );
    if (e.date) type(e.stamp, x, y + 76, 11, w, color, sans, align);
  }
  function mask(path, box) {
    g.save();
    g.clip(path);
    context.image(...box);
    g.restore();
  }
  const number = '0' + (h + 1);
  edition.draw({
    ...context,
    ink,
    paper,
    tone,
    highlight,
    display,
    serif,
    sans,
    number,
    type,
    label,
    credit,
    notes,
    mask,
  });
}

export { drawEdition };
