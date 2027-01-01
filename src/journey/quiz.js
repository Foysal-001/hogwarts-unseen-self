import { show } from '../core/ui.js';
import { hat } from '../core/assets.js';
import { escapeHTML, btn, bind, $ } from '../core/dom.js';
import { state, reduced, main } from '../core/session.js';
import { go } from '../core/navigation.js';
import { resetPoster } from '../posters/loader.js';
import { nextHouse } from './sorting.js';
import { guardian, forest } from './patronus.js';
import { bank } from './questions.js';
import { ripple } from '../core/lake.js';

function introduction() {
  show(`<img class="hat" src="${hat.src}" alt="A crooked leather Sorting Hat"><div class="label">The Sorting Hat</div>
 <p class="serif">“Take a seat. Before I choose a house for you, I’d like to know what you do when nobody’s watching.”</p>
 <input id="name" aria-label="Chosen name" maxlength="32" placeholder="Your name (optional)" value="${escapeHTML(state.name)}">
 <div class="actions">${btn('back', '← Back')}${btn('start', state.house.length ? 'Review choices' : 'Begin sorting', true)}</div>
 <p class="note">12–20 choices. Your house is revealed before the optional Patronus journey.<br>Refreshing starts a new journey.</p>`);
  bind({
    back: () => go('home'),
    start: () => {
      if (state.name !== $('name').value.trim()) resetPoster();
      state.name = $('name').value.trim();
      study('house', 0);
    },
  });
  $('name').onkeydown = (e) => {
    if (e.key === 'Enter') $('start').click();
  };
  const admissionLink = document.createElement('button');
  admissionLink.textContent = 'Admission office';
  admissionLink.onclick = () => go('admission');
  $('nav').append(admissionLink);
}
function study(page, index) {
  state.index = index;
  go(page);
}
function quiz() {
  let stage = state.page,
    isH = stage === 'house',
    rows = state[stage],
    i = state.index;
  let id = rows[i]?.[0] ?? (isH ? nextHouse(rows) : guardian(rows).next),
    selected = rows[i]?.[1];
  let q = isH
    ? bank[id]
    : {
        text: forest[id][0],
        category: i >= 10 ? 'A closer look' : 'The silver path',
        context: 'Choose the feeling that comes first.',
        answers: forest[id].slice(1).map((text) => ({ text })),
      };
  let n = isH ? 20 : 8;
  show(
    `<div class="row"><small>${isH ? 'The sorting' : 'Patronus'}</small><small>Reflection ${i + 1} · ${isH ? '12–20' : '6–8'}</small></div><div class="track"><i style="width:${((i + 1) / n) * 100}%;--from:${i / (i + 1)}"></i></div>
 <div class="label">${q.category}</div><h2>${q.text}</h2><p>${q.context}</p>
 ${q.answers.map((a, j) => `<button class="option" aria-pressed="${selected === j}"><b>${j + 1}</b>${a.text}</button>`).join('')}
 <div class="row">${btn('previous', '← Back')}<span class="hint note">Keys 1–4 to choose</span>${btn('next', 'Continue →', true)}</div>${state.done && state.sorted ? btn('finishReview', 'Return to dossier') : ''}`,
    'quiz',
  );
  const ready = () => {
    if (isH)
      $('next').textContent =
        selected != null && !rows[i + 1] && nextHouse(rows) == null
          ? 'Reveal my house'
          : 'Continue →';
  };
  ready();
  $('next').disabled = selected == null;
  document.querySelectorAll('.option').forEach(
    (b, j) =>
      (b.onclick = () => {
        if (selected !== j) {
          if (!reduced()) ripple();
          // Retain answers by scenario even when a new choice changes the route.
          const cache = (state[stage + 'Answers'] ??= {});
          for (let [q, a] of rows) cache[q] = a;
          cache[id] = j;
          rows.splice(i, rows.length - i, [id, j]);
          selected = j;
          for (let step = 0; step < n; step++) {
            let q = isH ? nextHouse(rows) : guardian(rows).next;
            if (q == null || cache[q] == null) break;
            rows.push([q, cache[q]]);
          }
          if ($('finishReview')) $('finishReview').hidden = true;
          if (isH) {
            state.sorted = false;
            state.resume = i;
          }
          if (!isH) {
            state.done = false;
            state.patResume = i;
          }
          resetPoster();
        }
        document
          .querySelectorAll('.option')
          .forEach((el) => el.setAttribute('aria-pressed', el === b));
        $('next').disabled = false;
        ready();
      }),
  );
  bind({
    finishReview: () => go('record'),
    previous: () => (i ? study(stage, i - 1) : go(isH ? 'hat' : 'houseReveal')),
    next: () => {
      if (rows[i + 1] || (isH ? nextHouse(rows) : guardian(rows).next) != null)
        return study(stage, i + 1);
      if (isH) {
        state.sorted = true;
        go('houseReveal');
      } else {
        state.done = true;
        go('spirit');
      }
    },
  });
}
document.onkeydown = (e) => {
  if ($('prefs').open || !$('next') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^[1-4]$/.test(e.key)) {
    document.querySelectorAll('.option')[+e.key - 1]?.click();
    main.focus({ preventScroll: true });
  }
  if (
    e.key === 'Enter' &&
    !e.repeat &&
    !document.activeElement?.matches('button:not(.option)') &&
    document.activeElement !== $('previous') &&
    !document.activeElement?.matches?.('.option[aria-pressed=false]')
  ) {
    e.preventDefault();
    $('next').click();
  }
  if (e.key === 'ArrowLeft') $('previous').click();
};

export { introduction, quiz, study };
