function prism({
  g,
  house,
  rect,
  paper,
  ink,
  highlight,
  number,
  display,
  serif,
  type,
  label,
  mask,
  credit,
  notes,
  houseMark,
}) {
  rect(0, 0, 600, 900, ink);
  label('Hogwarts   /   Prism ' + number, 32, 43, 382, paper);
  houseMark(541, 58, 53);
  credit(33, 125, 449, paper, false, 66);
  const shards = new Path2D();
  for (let j = 0; j < 5; j++) {
    const x = 36 + j * 107,
      y = 207 + Math.abs(j - 2) * 47;
    shards.moveTo(x, y + 29);
    shards.lineTo(x + 96, y);
    shards.lineTo(x + 96, 587 - Math.abs(j - 2) * 47);
    shards.lineTo(x, 616 - Math.abs(j - 2) * 47);
    shards.closePath();
  }
  mask(shards, [34, 205, 532, 413]);
  type(house.toUpperCase(), 300, 742, 154, 542, highlight, display, 'center', -2);
  notes(300, 795, 540, paper, true);
}

export { prism };
