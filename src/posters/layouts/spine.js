function spine({
  g,
  house,
  number,
  rect,
  ink,
  paper,
  highlight,
  display,
  type,
  label,
  image,
  credit,
  notes,
  houseMark,
}) {
  rect(0, 0, 600, 900, ink);
  image(176, 0, 424, 601);
  g.save();
  g.translate(143, 594);
  g.rotate(-Math.PI / 2);
  type(house.toUpperCase(), 0, 0, 179, 577, highlight, display, 'left', -3);
  g.restore();
  rect(30, 619, 540, 1, highlight);
  label('Hogwarts    /    House ' + number, 32, 653, 428, highlight);
  credit(32, 718, 437, paper, false, 49);
  houseMark(526, 709, 79);
  notes(32, 804, 537, paper);
}

export { spine };
