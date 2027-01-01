// A type stencil. Composite inside an isolated layer so the paper remains opaque.
function initialStencil({
  g,
  house,
  number,
  h,
  image,
  rect,
  ink,
  paper,
  tone,
  type,
  label,
  display,
  serif,
  credit,
  notes,
  houseMark,
}) {
  rect(0, 0, 600, 900, paper);
  label('Hogwarts   /   ' + number, 30, 42, 210, ink);
  label('The house alphabet', 570, 42, 285, ink, 'right');
  rect(30, 64, 540, 1, ink);
  const layer = document.createElement('canvas');
  const scale = g.getTransform().a;
  layer.width = 600 * scale;
  layer.height = 670 * scale;
  const l = layer.getContext('2d');
  l.scale(scale, scale);
  l.font = '800 600px ' + display;
  l.textAlign = 'left';
  const letter = house[0],
    m = l.measureText(letter);
  l.save();
  l.translate(29, 91);
  l.scale(
    402 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
    537 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
  );
  l.fillText(letter, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  l.restore();
  l.globalCompositeOperation = 'source-in';
  // Reuse the current crop and rotation without changing the live preview.
  image(29, 91, 402, 537);
  l.drawImage(g.canvas, 0, 0, 600, 900);
  rect(0, 80, 455, 565, paper);
  g.drawImage(layer, 0, 0, 600, 670);
  g.save();
  g.translate(471, 87);
  g.rotate(Math.PI / 2);
  type(house, 0, 0, 95, 424, tone, serif, 'left', -4);
  g.restore();
  houseMark(520, 589, 81);
  rect(30, 652, 540, 1, ink);
  credit(30, 711, 537, ink, false, 48);
  notes(30, 801, 537, ink);
}

export { initialStencil };
