// A skyline in silhouette against a circular photographic moon.
function nocturne({
  g,
  house,
  h,
  rect,
  tone,
  paper,
  ink,
  display,
  serif,
  type,
  label,
  mask,
  number,
  houseMark,
  credit,
  notes,
}) {
  const black = '#111719',
    sky = ['#c6462e', '#368676', '#4779a5', '#e8a435'][h];
  rect(0, 0, 600, 900, sky);
  label('Hogwarts', 31, 42, 173, black);
  label('Nightfall    /    ' + number, 569, 42, 224, black, 'right');
  const orb = new Path2D();
  orb.arc(300, 321, 209, 0, Math.PI * 2);
  mask(orb, [90, 111, 420, 420]);
  g.strokeStyle = paper;
  g.lineWidth = 2;
  g.stroke(orb);
  g.fillStyle = black;
  g.fill(new Path2D('M0 461 L85 419 L166 438 L243 403 L365 449 L468 416 L600 449 V900 H0 Z'));
  function tower(x, y, w, roof) {
    const half = w / 2;
    g.fillStyle = black;
    g.fillRect(x - half, y, w, 493 - y);
    const cone = new Path2D();
    cone.moveTo(x - half - 4, y + 2);
    cone.lineTo(x, y - roof);
    cone.lineTo(x + half + 4, y + 2);
    g.fill(cone);
    g.fillRect(x - 1, y - roof - 13, 2, 20);
    g.fillStyle = paper;
    for (let j = 0; j < 3; j++)
      for (let i = -1; i <= 1; i++) {
        if (((i + j + Math.round(x)) % 3 !== 0 && w >= 32) || i === 0)
          g.fillRect(x + (i * w) / 4 - 1.5, y + 10 + j * 17, 3, 8);
      }
  }
  tower(60, 424, 24, 55);
  tower(123, 399, 43, 72);
  tower(171, 383, 27, 66);
  tower(223, 335, 57, 137);
  tower(261, 420, 22, 58);
  tower(295, 395, 34, 71);
  tower(346, 427, 21, 44);
  tower(395, 409, 41, 81);
  tower(449, 375, 28, 61);
  tower(514, 419, 25, 62);
  type(house, 300, 600, 110, 540, paper, serif, 'center', -4);
  credit(34, 694, 414, paper, false, 40);
  houseMark(523, 696, 77);
  notes(34, 791, 525, paper);
}

export { nocturne };
