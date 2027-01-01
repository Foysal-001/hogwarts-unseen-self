import { shutter } from './layouts/shutter.js';
import { folioPrint } from './layouts/folio-print.js';
import { eclipsePrint } from './layouts/eclipse-print.js';
import { cinema } from './layouts/cinema.js';
import { keyhole } from './layouts/keyhole.js';
import { spine } from './layouts/spine.js';
import { afterglow } from './layouts/afterglow.js';
import { letter } from './layouts/letter.js';
import { nocturne } from './layouts/nocturne.js';
import { initialStencil } from './layouts/initial.js';
import { rail } from './layouts/rail.js';
import { prism } from './layouts/prism.js';

const editions = [
  { name: 'Keyhole', subtitle: 'Behind the door', draw: keyhole },
  { name: 'Spine', subtitle: 'House monograph', draw: spine },
  { name: 'Afterglow', subtitle: 'In the looking glass', draw: afterglow },
  { name: 'Owl post', subtitle: 'Correspondence', draw: letter },
  { name: 'Nocturne', subtitle: 'Castle at night', draw: nocturne },
  { name: 'Initial', subtitle: 'The house alphabet', draw: initialStencil },
  { name: 'Express', subtitle: 'Platform ticket', draw: rail },
  { name: 'Prism', subtitle: 'Five fragments', draw: prism },
  { name: 'Cinema', subtitle: 'Silver print', draw: cinema },
  { name: 'Luna', subtitle: 'The lunar collection', draw: eclipsePrint },
  { name: 'Index', subtitle: 'House archive', draw: folioPrint },
  { name: 'Shutter', subtitle: 'Contact sheet', draw: shutter },
];

export { editions };
