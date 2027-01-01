export function eclipsePrint({
  g,
  rect,
  mask,
  ink,
  paper,
  house,
  number,
  type,
  serif,
  label,
  houseMark,
  credit,
  notes,
  tone,
}) {
  rect(0, 0, 600, 900, '#e9e3d6');
  label('The lunar collection', 32, 48, 290);
  label('Plate   ' + number, 566, 48, 190, ink, 'right');
  const moon = new Path2D();
  moon.arc(322, 309, 209, 0, Math.PI * 2);
  mask(moon, [113, 100, 418, 418]);
  // A thin orbital boundary and a counterweight.
  g.strokeStyle = tone;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(322, 309, 222, -1.46, 2.25);
  g.stroke();
  g.fillStyle = tone;
  g.beginPath();
  g.arc(322 + 222 * Math.cos(2.25), 309 + 222 * Math.sin(2.25), 8, 0, Math.PI * 2);
  g.fill();
  houseMark(60, 129, 58);
  type(house, 300, 640, 103, 535, ink, serif, 'center', -4);
  credit(300, 717, 514, tone, true, 39);
  notes(300, 810, 515, ink, true);
}
