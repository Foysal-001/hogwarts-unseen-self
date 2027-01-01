import { houses } from '../journey/questions.js';
import { editions } from './editions.js';

const classicThemes = houses.map((h, i) =>
  [
    'Cover',
    'Folio',
    'Column',
    'Archive',
    'Field study',
    'Registry',
    'Gallery',
    'Library',
    'Letter',
    'Archway',
    'Orbit',
    'Triptych',
    'Eclipse',
    'Pennant',
    'Cabinet',
    'Panorama',
  ].map(
    (s, j) =>
      s +
      '   /   ' +
      [
        [
          'Crimson Heights',
          'The Viaduct',
          'Last Light',
          'The Red Ledger',
          'Ember Atlas',
          'Ministry Record',
          'Portrait Gallery',
          'Restricted Folio',
          'The Sealed Letter',
        ],
        [
          'Still Water',
          'The Cloister',
          'Under the Lake',
          'The Green Archive',
          'Quiet Current',
          'Ministry Record',
          'Portrait Gallery',
          'Restricted Folio',
          'The Sealed Letter',
        ],
        [
          'Blue Hour',
          'The Observatory',
          'Moonrise',
          'The Star Index',
          'Celestial Study',
          'Ministry Record',
          'Portrait Gallery',
          'Restricted Folio',
          'The Sealed Letter',
        ],
        [
          'Golden Hour',
          'The Herbarium',
          'Glass & Gold',
          'The Field Notes',
          'Golden Constellation',
          'Ministry Record',
          'Portrait Gallery',
          'Restricted Folio',
          'The Sealed Letter',
        ],
      ][i].concat([
        'The vaulted hall',
        'Astral portrait',
        'Three windows',
        'Lunar almanac',
        'House standard',
        'The naturalist',
        'Castle grounds',
      ])[j],
  ),
);
const sceneNames = [
  'Autumn express',
  'Snow owl',
  'Alchemy',
  'Grand library',
  'Black lake',
  'Armillary',
  'Stag in the woods',
  'Glasshouse',
  'Wand desk',
  'Viaduct',
  'Cloister',
  'Observatory',
  'Sunroom',
  'House common room',
];
const classicDefaults = [4, 0, 1, 2, 6, 9, 7, 3, 8, 10, 5, 11, 1, 12, 6, 9];

const offset = classicDefaults.length;
const defaults = [...classicDefaults, ...editions.map((v) => v.scene ?? 13)];
const themes = classicThemes.map((names) => [
  ...names,
  ...editions.map((v) => v.name + ' / ' + v.subtitle),
]);
const layoutOrder = [
  ...editions.map((_, i) => offset + i).slice(8),
  ...editions.map((_, i) => offset + i).slice(0, 8),
  ...classicDefaults.map((_, i) => i),
];

export { defaults, offset, sceneNames, layoutOrder, themes };
