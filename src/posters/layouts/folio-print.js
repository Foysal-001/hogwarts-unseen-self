export function folioPrint({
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
  tone,
}) {
  rect(0, 0, 600, 900, paper);
  label('Hogwarts   /   Archive', 116, 57, 302);
  label('Vol. ' + number, 564, 57, 127, ink, 'right');
  image(116, 85, 450, 525);
  const word = house.toUpperCase();
  for (let i = 0; i < word.length; i++)
    type(word[i], 57, 120 + (i * 485) / (word.length - 1), 49, 57, tone, display, 'center');
  rect(32, 638, 534, 1, ink);
  credit(32, 709, 402, ink, false, 54);
  houseMark(519, 708, 78);
  notes(32, 805, 534, ink);
}
