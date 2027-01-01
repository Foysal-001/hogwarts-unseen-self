function letter({
  rect,
  ink,
  number,
  paper,
  tone,
  house,
  g,
  mask,
  houseMark,
  label,
  credit,
  notes,
  type,
  display,
}) {
  rect(0, 0, 600, 900, tone);
  label('Hogwarts   /   Post office', 32, 45, 373, paper);
  label('Owl post   ' + number, 565, 45, 160, paper, 'right');
  type(house.toUpperCase(), 300, 196, 167, 550, paper, display, 'center', -2);
  const flap = new Path2D('M34 241 H566 V326 L300 499 L34 326 Z');
  mask(flap, [34, 241, 532, 265]);
  g.fillStyle = paper;
  g.fill(new Path2D('M34 340 L300 513 L566 340 V598 H34 Z'));
  g.lineWidth = 2;
  g.strokeStyle = tone;
  g.stroke(new Path2D('M34 598 L238 472 M566 598 L362 472'));
  houseMark(300, 503, 83);
  credit(300, 688, 525, paper, true, 53);
  notes(300, 790, 520, paper, true);
}

export { letter };
