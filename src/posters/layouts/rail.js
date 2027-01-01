function rail({
  g,
  rect,
  house,
  number,
  tone,
  paper,
  ink,
  display,
  label,
  type,
  mask,
  credit,
  notes,
  houseMark,
}) {
  rect(0, 0, 600, 900, paper);
  label('King’s Cross', 29, 42, 230, ink);
  label('Hogsmeade', 570, 42, 231, ink, 'right');
  rect(203, 36, 191, 1, ink);
  g.fillStyle = ink;
  g.fill(new Path2D('M395 36 L384 31 V41 Z'));
  type('9', 25, 264, 258, 140, tone, display);
  type('3', 156, 157, 86, 55, tone, display);
  type('4', 213, 261, 86, 55, tone, display);
  g.strokeStyle = tone;
  g.lineWidth = 6;
  g.stroke(new Path2D('M160 255 L255 102'));
  label('Hogwarts Express', 568, 121, 260, ink, 'right');
  label('Carriage    ' + number, 568, 146, 260, ink, 'right');
  houseMark(526, 222, 77);
  const windowPath = new Path2D();
  windowPath.roundRect(29, 293, 542, 280, 62);
  mask(windowPath, [29, 293, 542, 280]);
  g.setLineDash([8, 6]);
  g.strokeStyle = ink;
  g.lineWidth = 1;
  g.stroke(new Path2D('M0 605 H600'));
  g.setLineDash([]);
  type(house.toUpperCase(), 30, 699, 104, 287, tone, display);
  credit(337, 662, 235, ink, false, 27);
  rect(30, 746, 540, 1, ink);
  notes(30, 789, 540, ink);
}

export { rail };
