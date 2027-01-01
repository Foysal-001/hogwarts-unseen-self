function keyhole({
  rect,
  ink,
  paper,
  tone,
  number,
  house,
  label,
  type,
  serif,
  mask,
  houseMark,
  credit,
  notes,
}) {
  rect(0, 0, 600, 900, paper);
  label('Hogwarts', 32, 39, 150);
  label('The unseen self    /    ' + number, 568, 39, 306, ink, 'right');
  rect(32, 54, 536, 1, ink);
  type(house, 300, 156, 100, 542, tone, serif, 'center', -4);
  const cut = new Path2D();
  cut.arc(300, 341, 152, Math.PI * 0.36, Math.PI * 2.64, true);
  cut.lineTo(157, 633);
  cut.lineTo(443, 633);
  cut.closePath();
  mask(cut, [146, 188, 308, 446]);
  houseMark(300, 622, 63);
  credit(300, 710, 522, ink, true, 45);
  notes(300, 798, 522, ink, true);
}

export { keyhole };
