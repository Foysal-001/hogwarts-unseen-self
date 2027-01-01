import { houses } from '../journey/questions.js';
import { show } from '../core/ui.js';
import { btn, $, bind, download, toast } from '../core/dom.js';
import { go } from '../core/navigation.js';
import { canvas, line } from '../core/canvas.js';
import { sealImage } from '../core/assets.js';
import { sheetPDF } from './pdf.js';

const admissionFields = [
  [
    'Personal information',
    [
      ['fullName', 'Student name', 'text', 1],
      ['birthDate', 'Date of birth', 'date', 1],
      ['birthPlace', 'Place of birth', 'text', 1],
      [
        'bloodStatus',
        'Blood status',
        'select',
        1,
        ['Pure-blood', 'Half-blood', 'Muggle-born', 'Unknown'],
      ],
      [
        'parentage',
        'Magical parentage',
        'select',
        1,
        ['Both parents magical', 'One magical parent', 'Muggle-born', 'Other / Unknown'],
      ],
    ],
  ],
  [
    'Contact information',
    [
      ['address', 'Current residential address', 'textarea', 1],
      ['country', 'Country', 'text', 1],
      ['email', 'Email address', 'email', 1],
      ['phone', 'Contact number', 'tel', 0],
    ],
  ],
  [
    'Previous education',
    [
      ['magicalEducation', 'Previous magical education', 'textarea', 0],
      ['school', 'Previous school or institution', 'text', 0],
      ['experience', 'Previous educational experience', 'textarea', 0],
      ['level', 'Current academic year or educational level', 'text', 0],
    ],
  ],
  [
    'Magical particulars',
    [
      ['houseChoice', 'House', 'select', 0, [...houses, 'Awaiting sorting']],
      ['wandWood', 'Wand wood', 'text', 0],
      ['wandCore', 'Wand core', 'text', 0],
      ['wandLength', 'Wand length', 'text', 0],
      ['familiar', 'Pet or familiar', 'select', 0, ['Owl', 'Cat', 'Toad', 'Rat', 'Other', 'None']],
      ['magicalNotes', 'Additional magical information', 'textarea', 0],
    ],
  ],
  [
    'Emergency contact',
    [
      ['emergencyName', "Emergency contact's full name", 'text', 0],
      ['emergencyRelation', 'Relationship', 'text', 0],
      ['emergencyPhone', 'Contact number', 'tel', 0],
      ['emergencyAddress', 'Address', 'textarea', 0],
    ],
  ],
  [
    'Additional information',
    [
      ['circumstances', 'Special circumstances', 'textarea', 0],
      ['remarks', 'Additional remarks', 'textarea', 0],
      ['otherInfo', 'Any other information', 'textarea', 0],
    ],
  ],
];
let admissionData = {},
  admissionSection = 0,
  reference = '';
function mast(title) {
  return `<div class="mast"><div class="seal" role="img" aria-label="Hogwarts crest"></div><div><h1>Hogwarts</h1>School of Witchcraft and Wizardry<small>${title}</small></div></div>`;
}
function clearForm() {
  admissionData = {};
  admissionSection = 0;
  reference = '';
}
function admission() {
  const [section, fields] = admissionFields[admissionSection];
  const input = ([id, label, type, req, opts]) => {
    const control =
      type === 'select'
        ? `<select id="ad-${id}"><option value="">Choose…</option>${opts.map((v) => `<option>${v}</option>`).join('')}</select>`
        : type === 'textarea'
          ? `<textarea id="ad-${id}" maxlength="600" rows="3"></textarea>`
          : `<input id="ad-${id}" type="${type}" maxlength="120" ${id === 'fullName' ? 'required' : ''}>`;
    return `<label>${label}${id === 'fullName' ? ' <small>(required)</small>' : ''}${control}</label>`;
  };
  show(
    `<div class="paper">${mast('Application for admission')}<div class="steps">${admissionFields.map((_, i) => '<span class="' + (i <= admissionSection ? 'filled' : '') + '"></span>').join('')}</div>
 <small>Section ${admissionSection + 1} of 6 · ${admissionSection ? 'Optional' : 'Applicant'}</small><h2>${section}</h2>
 <div class="ad-grid">${fields.map(input).join('')}</div><p role="alert" id="ad-error"></p>
 <div class="actions">${btn('ad-back', admissionSection ? '← Previous' : '← Home')}${admissionSection < 5 ? btn('ad-next', 'Continue →', true) : ''}${btn('ad-generate', 'Create record', admissionSection === 5)}</div>
 <p class="note">Only a name is required. Use fictional details for this keepsake.<br>Entries stay on this page and disappear on reload.</p></div>`,
    'admission',
  );
  for (const [id] of fields) {
    const el = $('ad-' + id);
    el.value = admissionData[id] || '';
    if (id === 'birthDate') el.max = new Date().toLocaleDateString('sv-SE');
    el.oninput = () => {
      admissionData[id] = el.value;
      $('ad-error').textContent = '';
    };
  }
  function advance(final) {
    for (const [id, label] of fields) {
      const el = $('ad-' + id);
      admissionData[id] = el.value.trim();
      if (!el.validity.valid || (el.required && !admissionData[id])) {
        $('ad-error').textContent = el.required
          ? 'Enter a name for your record.'
          : 'Check the ' + label.toLowerCase() + '. ' + el.validationMessage;
        el.focus();
        return;
      }
    }
    if (final) admissionDocument();
    else {
      admissionSection++;
      admission();
    }
  }
  bind({
    'ad-back': () => {
      if (admissionSection) {
        admissionSection--;
        admission();
      } else go('home');
    },
    'ad-next': () => advance(false),
    'ad-generate': () => advance(true),
  });
}
// Share a single high-resolution sheet between the screen, PNG and PDF.
function admissionDocument() {
  reference ||=
    'HOG-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const c = document.createElement('canvas'),
    g = canvas(c, 1000, 1414, 2.5);
  const sections = admissionFields
    .map(([name, fields]) => [
      name,
      fields
        .filter(([k]) => admissionData[k]?.trim())
        .map(([k, l]) => [l, admissionData[k].trim()]),
    ])
    .filter((x) => x[1].length);
  const bg = g.createRadialGradient(490, 645, 60, 500, 700, 900);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(0.76, '#f8efd9');
  bg.addColorStop(1, '#ead7ae');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1000, 1414);
  g.strokeStyle = '#896336';
  for (let d of [9, 14, 23]) {
    g.lineWidth = d === 9 ? 2 : 1;
    g.strokeRect(d, d, 1000 - 2 * d, 1414 - 2 * d);
  }
  function text(s, x, y, n, w, style = '', a = 'left', color = '#26180e', font = 'Georgia,serif') {
    g.font = style + ' ' + n + 'px ' + font;
    g.fillStyle = color;
    g.textAlign = a;
    g.fillText(s, x, y, w);
  }
  g.drawImage(sealImage, 121, 45, 202, 202);
  text('H O G W A R T S', 604, 123, 46, 510, '', 'center');
  text('School of Witchcraft and Wizardry', 604, 166, 28, 540, '', 'center');
  text('A D M I S S I O N   R E C O R D', 604, 208, 15, 465, 'bold', 'center', '#482819', 'Arial');
  line(g, 61, 260, 939, 260);
  line(g, 61, 264, 939, 264);
  text(reference, 62, 300, 17, 400, '', 'left', '#412718', 'Arial');
  text(
    new Date().toLocaleDateString('en-GB', { dateStyle: 'long' }),
    938,
    300,
    17,
    400,
    '',
    'right',
    '#412718',
    'Arial',
  );
  function wrap(s, w) {
    let lines = [];
    for (let para of s.split(/\r?\n/)) {
      let row = '';
      for (let word of para.split(/\s+/)) {
        if (row && g.measureText(row + ' ' + word).width > w) {
          lines.push(row);
          row = '';
        }
        for (let letter of (row ? ' ' : '') + word) {
          if (g.measureText(row + letter).width > w) {
            lines.push(row);
            row = '';
          }
          row += letter;
        }
      }
      lines.push(row);
    }
    return lines;
  }
  function layout(n) {
    const block = [];
    let size = 0;
    sections.forEach(([heading, rows], i) => {
      block.push({ heading: ['I', 'II', 'III', 'IV', 'V', 'VI'][i] + '. ' + heading, h: n * 2.14 });
      size += n * 2.14;
      for (let [label, val] of rows) {
        g.font = 'bold ' + n + 'px Georgia,serif';
        let left = wrap(label, 338);
        g.font = n + 'px Georgia,serif';
        let right = wrap(val, 502);
        const h = n * (0.54 + 1.2 * Math.max(left.length, right.length));
        size += h;
        block.push({ left, right, h });
      }
    });
    return { size, block };
  }
  let n = 23,
    plan = layout(n);
  while (plan.size > 991 && n > 14) plan = layout((n -= 0.25));
  if (plan.size > 991) {
    const longest = admissionFields
      .map(([heading, fields], i) => ({
        i,
        n: fields.reduce((sum, [k]) => sum + (admissionData[k]?.length || 0), 0),
      }))
      .sort((a, b) => b.n - a.n)[0].i;
    admissionSection = longest;
    admission();
    $('ad-error').textContent =
      'These entries exceed one readable page. Shorten the longer entries here, then create the record again.';
    $('ad-error').scrollIntoView({ block: 'center' });
    return;
  }
  let y = 327,
    space = Math.min(10, (991 - plan.size) / plan.block.length);
  for (const row of plan.block) {
    if (row.heading) text(row.heading, 62, y + row.h * 0.76, n * 1.42, 875, '', 'left', '#531e11');
    else {
      row.left.forEach((v, i) => text(v, 63, y + n * (1.04 + i * 1.2), n, 344, 'bold'));
      row.right.forEach((v, i) => text(v, 425, y + n * (1.04 + i * 1.2), n, 511));
      g.setLineDash([1, 3]);
      g.strokeStyle = '#ac926f';
      line(g, 62, y + row.h, 938, y + row.h);
      g.setLineDash([]);
    }
    y += row.h + space;
  }
  g.strokeStyle = '#896336';
  line(g, 62, 1338, 938, 1338);
  text('Office of Admissions', 62, 1370, 19, 395, 'italic');
  text('Hogwarts, Scotland', 938, 1370, 19, 395, '', 'right');
  show(
    `<div class="sheet"></div><div class="actions">${btn('ad-print', 'Download PDF', true)}${btn('ad-png', 'Download PNG', true)}${btn('ad-edit', 'Edit application')}${btn('ad-home', 'Home')}${btn('ad-clear', 'Clear form')}</div>`,
    'admission-result',
  );
  c.id = 'recordSheet';
  c.setAttribute('role', 'img');
  c.setAttribute(
    'aria-label',
    sections
      .map(([title, rows]) => title + ' ' + rows.map((r) => r.join(' ')).join(', '))
      .join('. '),
  );
  document.querySelector('.sheet').append(c);
  bind({
    'ad-print': () => download(sheetPDF(c), reference + '.pdf'),
    'ad-png': () =>
      c.toBlob((blob) =>
        blob ? download(blob, reference + '.png') : toast('Unable to export PNG.'),
      ),
    'ad-edit': () => {
      admissionSection = 0;
      admission();
    },
    'ad-home': () => go('home'),
    'ad-clear': () => {
      if (confirm('Clear all application details?')) {
        clearForm();
        admission();
      }
    },
  });
}

export { admission, clearForm };
