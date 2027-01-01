export function shutter({
  g,
  rect,
  image,
  ink,
  house,
  number,
  type,
  display,
  label,
  houseMark,
  credit,
  notes,
  highlight,
}) {
  rect(0, 0, 600, 900, '#161613');
  const cream = '#eae4d3';
  type(house.toUpperCase(), 30, 140, 153, 535, cream, display, 'left', -3);
  rect(32, 163, 535, 1, cream);
  label('Hogwarts   /   Contact sheet', 33, 194, 408, highlight);
  label('0' + number, 566, 194, 92, highlight, 'right');
  image(32, 220, 407, 391);
  for (let i = 0; i < 3; i++) {
    const y = 220 + 135 * i;
    g.save();
    g.beginPath();
    g.rect(451, y, 116, 121);
    g.clip();
    g.filter = 'grayscale(1) contrast(1.22)';
    image(451 - i * 81, y - i * 55, 285, 255);
    g.restore();
  }
  credit(32, 692, 422, cream, false, 54);
  houseMark(521, 688, 77);
  notes(32, 790, 534, cream);
}
