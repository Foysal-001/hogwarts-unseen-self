import { metals, line, canvas } from '../core/canvas.js';
import { loch } from '../core/assets.js';
import { sigils } from '../core/medallions.js';
import { houses, rank, profiles, keys, bank, trait, action } from './questions.js';
import { animals } from './patronus.js';
import { pngFile, escapeHTML, btn, $, bind, download, toast } from '../core/dom.js';
import { state, reduced } from '../core/session.js';
import { show } from '../core/ui.js';
import { go } from '../core/navigation.js';
import { study } from './quiz.js';
import { restart } from '../core/preferences.js';

function dossierPNG(p) {
  const articles = [...document.querySelectorAll('.record article')];
  const c = document.createElement('canvas');
  const g = c.getContext('2d'),
    tone = metals[p.h];
  const ink = '#221b18',
    deep = ['#6c161d', '#104335', '#15375e', '#60400c'][p.h];
  const cmds = [];
  function words(str, x, y, w, n, col = ink, bold = false, style = '') {
    const font = style + ' ' + (bold ? 'bold ' : '') + n + 'px Georgia,serif';
    g.font = font;
    let row = '';
    const flush = () => {
      const text = row,
        base = y + n;
      cmds.push(() => {
        g.font = font;
        g.fillStyle = col;
        g.fillText(text, x, base, w);
      });
      y += n * 1.37;
      row = '';
    };
    for (let word of str.trim().split(/\s+/)) {
      if (row && g.measureText(row + ' ' + word).width > w) flush();
      row += (row ? ' ' : '') + word;
    }
    if (row) flush();
    return y;
  }
  function field(node, x, y, w) {
    const label = node.querySelector('b')?.textContent;
    if (label) y = words(label, x, y, w, 23, deep, true) + 5;
    const body = [...node.childNodes]
      .filter((n) => n.nodeName !== 'B')
      .map((n) => (n.nodeName === 'BR' ? ' ' : n.textContent))
      .join('')
      .trim();
    return words(body, x, y, w, 23);
  }
  function rule(y) {
    cmds.push(() => {
      g.strokeStyle = '#a0885c';
      g.lineWidth = 1;
      line(g, 64, y, 1036, y);
    });
  }
  let y = 570;
  for (let art of articles) {
    rule(y);
    y += 27;
    y = words(art.querySelector('h2').textContent, 64, y, 960, 39, deep) + 12;
    if (art.querySelector('small'))
      y = words(art.querySelector('small').textContent, 64, y, 960, 23, deep, false, 'italic') + 9;
    for (let node of art.children) {
      if (node.tagName === 'P') y = field(node, 64, y, 972) + 24;
      if (node.classList.contains('columns')) {
        const rows = [...node.children];
        for (let j = 0; j < rows.length; j += 2) {
          const left = field(rows[j], 64, y, 460);
          const right = rows[j + 1] ? field(rows[j + 1], 573, y, 463) : y;
          y = Math.max(left, right) + 26;
        }
      }
    }
    y += 8;
  }
  rule(y);
  y += 26;
  y = words('Twelve related tendencies', 64, y, 972, 36, deep) + 7;
  y = words(articles[2].querySelector('details .note').textContent, 64, y, 972, 22) + 21;
  const all = [...articles[2].querySelectorAll('details .columns p')];
  for (let i = 0; i < 3; i++) {
    const x = 64 + 331 * i,
      group = all.slice(i * 4, i * 4 + 4);
    const head = group[0].lastChild.textContent;
    let top = words(head, x, y, 296, 23, deep, true) + 8;
    for (const child of group)
      top = words(child.querySelector('b').textContent, x, top, 303, 22) + 3;
  }
  y += 220;
  rule(y);
  y += 23;
  y =
    words(
      document.querySelector('.record > .note').textContent,
      64,
      y,
      972,
      19,
      '#574733',
      false,
      'italic',
    ) + 54;
  const scale = Math.min(1.6, 7400 / y);
  c.width = Math.ceil(1100 * scale);
  c.height = Math.ceil(y * scale);
  g.scale(scale, scale);
  g.imageSmoothingQuality = 'high';
  const page = g.createLinearGradient(0, 0, 1100, 0);
  page.addColorStop(0, '#e7d8b9');
  page.addColorStop(0.12, '#f9f0dc');
  page.addColorStop(0.8, '#fcf5e8');
  page.addColorStop(1, '#e8dabc');
  g.fillStyle = page;
  g.fillRect(0, 0, 1100, y);
  g.drawImage(loch, 0, 0, 1672, 790, 0, 0, 1100, 520);
  const wash = g.createLinearGradient(0, 0, 0, 520);
  wash.addColorStop(0, '#04091488');
  wash.addColorStop(0.53, '#040a16eb');
  wash.addColorStop(1, '#060e19ff');
  g.fillStyle = wash;
  g.fillRect(0, 0, 1100, 520);
  g.fillStyle = tone;
  g.fillRect(0, 517, 1100, 3);
  g.textAlign = 'center';
  function heading(text, base, font, col, max = 960) {
    g.font = font;
    g.fillStyle = col;
    g.fillText(text, 550, base, max);
  }
  g.drawImage(sigils[p.h], 474, 29, 152, 152);
  heading('H O G W A R T S    /    M A G I C A L   I D E N T I T Y', 217, 'bold 17px Arial', tone);
  heading(p.name, 293, '64px Georgia,serif', '#fff4dd');
  heading(p.title, 335, 'italic 30px Georgia,serif', tone);
  heading(p.quote, 383, 'italic 25px Georgia,serif', '#fff7e6');
  heading(
    houses[p.h] + '    /    ' + animals[p.animal] + ' Patronus',
    442,
    '31px Georgia,serif',
    tone,
  );
  heading(
    [p.w.wood, p.w.core, p.w.length, p.w.flex].join('   ·   '),
    482,
    '23px Georgia,serif',
    '#faf1e2',
  );
  g.textAlign = 'left';
  for (const draw of cmds) draw();
  pngFile(c, 'Hogwarts-' + houses[p.h] + '-Dossier.png');
}

function record(p) {
  state.visited = true;
  const { h, d, m, top, other, w, derived } = p,
    [a, b] = top;
  const fit = rank(profiles[h], (k) => d[k]),
    hidden = rank(top.slice(2), (k) => d[k] * (1 + p.spread[k]))[0];
  const conflict = rank(keys, (k) => p.spread[k])[0],
    rows = state.house.map(([id, i]) => ({ ...bank[id], selected: bank[id].answers[i] }));
  const strongest = (k) => rank(rows, (r) => r.selected.evidence[k] || 0)[0],
    high = strongest(conflict),
    low = rank(
      rows.filter((r) => r.selected.evidence[conflict]),
      (r) => -r.selected.evidence[conflict],
    )[0];
  const field = (label, value) => '<p><b>' + label + '</b><br>' + value + '</p>';
  const insights = fit
    .slice(0, 2)
    .map((k, i) => {
      let r = rank(
        rows.filter((row) => !i || row !== strongest(fit[0])),
        (row) => row.selected.evidence[k] || 0,
      )[0];
      return field(r.category + ' · ' + trait(k), r.text + '<br><i>“' + r.selected.text + '”</i>');
    })
    .join('');
  const tendency = (code, phrases) => phrases[code.indexOf(rank(code, (k) => d[k])[0])];
  show(
    `<canvas id="insignia" aria-label="${houses[h]} crest"></canvas><div class="label">Magical identity dossier</div><h1>${escapeHTML(p.name)}</h1><h3>${p.title}</h3><p class="serif">${p.quote}</p>
 <h2>${houses[h]} · ${animals[p.animal]}</h2><p>${w.wood} · ${w.core} · ${w.length} · ${w.flex}</p>
 <div class="actions">${btn('open', 'Create my poster', true)}${btn('png', 'Save dossier PNG')}${btn('save', 'Save text')}</div>
 <div class="actions">${btn('rh', 'Replay sorting')}${btn('rp', 'Replay Patronus')}${btn('rw', 'Replay wand')}</div>
 <article><small>${p.confidence}</small><h2>Why ${houses[h]}?</h2><p>Your strongest house match comes from ${action(fit[0])} together with ${action(fit[1])}. Your choices suggest that ${p.reasons[0]} and ${p.reasons[1]} matter most to you.</p>
 <div class="columns">${insights}</div></article>
 <article><h2>Patterns in your choices</h2><div class="columns">
 ${field('Dominant · ' + trait(a), 'Your first instinct often involves ' + action(a) + '.')}
 ${field('Secondary · ' + trait(b), 'You support that instinct by ' + action(b) + '.')}
 ${field('Hidden strength · ' + trait(hidden), 'A quieter resource is ' + action(hidden) + '.')}
 ${field('Decisions', tendency('scip', ['You map consequences before committing.', 'You gain clarity by acting.', 'You test choices against a principle.', 'You begin with who will be affected.']))}
 ${field('Leadership', tendency('gluj', ['You organise people around a direction.', 'You lead by being dependable.', 'You set an example and give others space.', 'You help people picture alternatives.']))}
 ${field('Emotional resilience', tendency('rtlp', ['Routine helps you keep going.', 'You regain momentum by changing tactics.', 'You lean on lasting bonds.', 'Caring for someone can restore your sense of purpose.']))}
 ${field('Intellectual tendencies', tendency('qsju', ['You follow questions beyond the task.', 'You look for the structure beneath a problem.', 'You learn by inventing alternatives.', 'You prefer to test ideas for yourself.']))}
 ${field('Growth opportunity', 'Try ' + action(top.at(-1)) + ' in a low-stakes decision. Notice what changes when you give it as much room as ' + trait(a) + '.')}
 </div></article>
 <article><h2>Where context matters</h2><p>${p.spread[conflict] > 0.04 ? 'Your ' + trait(conflict) + ' came through most directly in “' + high.category + '”. In “' + low.category + '”, ' + action(low.selected.code[0]) + ' took priority. Both instincts can coexist.' : 'Your answers show relatively little variation within each trait. There is too little contrast to infer a particular tension.'}</p>
 ${field('Beyond your house', houses.map((house, i) => (i === h ? '' : house + ' also values ' + action(rank(profiles[i], (k) => d[k])[0]) + '.')).join(' '))}
 <details><summary>Explore twelve related tendencies</summary><p class="note">These are combinations of traits in this reading. Labels show relative emphasis within your own answers.</p><div class="columns">${rank(
   Object.keys(derived),
   (k) => derived[k],
 )
   .map((k, i) => field(k, ['Prominent', 'Present', 'Quieter'][Math.floor(i / 4)]))
   .join('')}</div></details></article>
 <div class="actions">${btn('review', 'Review answers')}${btn('new', 'Retake')}${btn('studio2', 'Poster studio', true)}</div><p class="note">A fictional reading for self-reflection. Patronus forms are personal in the books; this interpretation is not a canonical sorting rule.</p>`,
    'record',
    h,
  );
  canvas($('insignia'), 310, 310).drawImage(sigils[h], 0, 0, 310, 310);
  $('png').onclick = () => dossierPNG(p);
  bind({
    open: () => go('studio'),
    studio2: () => go('studio'),
    review: () => study('house', 0),
    new: () => restart(false),
    rh: () => go('houseReveal'),
    rp: () => go('spirit'),
    rw: () => go('wand'),
    save: () => {
      download(
        new Blob(
          [
            [
              p.name,
              p.title,
              houses[h],
              animals[p.animal],
              w.wood,
              w.core,
              w.length,
              w.flex,
              p.quote,
            ].join('\n'),
            ...Array.from(document.querySelectorAll('article'), (el) => '\n' + el.innerText),
          ],
          { type: 'text/plain' },
        ),
        'My-Hogwarts-Identity.txt',
      );
      toast('Identity download started');
    },
  });
  const observer = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        if (!reduced())
          e.target.animate([{ opacity: 0.45, transform: 'translateY(12px)' }, { opacity: 1 }], 550);
        observer.unobserve(e.target);
      }
    }),
  );
  document.querySelectorAll('article').forEach((el) => observer.observe(el));
}

export { record };
