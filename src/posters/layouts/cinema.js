// Monochrome film print with a separate billing strip.
export function cinema({
  g,
  rect,
  image,
  ink,
  paper,
  house,
  number,
  type,
  display,
  label,
  houseMark,
  credit,
  notes,
}) {
  rect(0, 0, 600, 900, '#eee7d6');
  g.save();
  g.filter = 'grayscale(1) brightness(1.28) contrast(1.08) sepia(.17)';
  image(24, 24, 552, 485);
  g.restore();
  rect(24, 522, 552, 7, ink);
  type(house.toUpperCase(), 22, 628, 117, 459, ink, display, 'left', -2);
  houseMark(535, 587, 73);
  rect(24, 651, 552, 2, ink);
  label('Hogwarts    /    Cinema', 25, 681, 320);
  label('No. ' + number, 575, 681, 125, ink, 'right');
  credit(24, 732, 550, ink, false, 39);
  notes(24, 818, 550, ink);
}
