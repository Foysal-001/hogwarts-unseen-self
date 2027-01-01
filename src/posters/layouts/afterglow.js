function afterglow({
  g,
  rect,
  personal,
  h,
  house,
  image,
  number,
  shade,
  type,
  display,
  serif,
  paper,
  label,
  highlight,
  houseMark,
  credit,
  notes,
}) {
  rect(0, 0, 600, 900, '#090b10');
  if (personal) image(0, 204, 600, 411);
  else image(0, 0, 600, 900);
  shade(0, 349, '#070912ef', '#07091200');
  shade(415, 900, '#0c070500', '#060505ff');
  label('Hogwarts', 30, 42, 200, paper);
  label('Vol. ' + number, 570, 42, 180, paper, 'right');
  type(house.toLowerCase(), 296, 174, 136, 556, paper, serif, 'center', -7);
  credit(36, 700, 424, paper, false, 55);
  houseMark(521, 694, 77);
  notes(36, 793, 528, paper);
}

export { afterglow };
