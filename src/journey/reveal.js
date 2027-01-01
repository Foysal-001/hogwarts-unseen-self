import { houses, rank, profiles, bank, trait } from './questions.js';
import { escapeHTML, btn, $, bind } from '../core/dom.js';
import { state, reduced, session } from '../core/session.js';
import { show } from '../core/ui.js';
import { hat } from '../core/assets.js';
import { sigils } from '../core/medallions.js';
import { glint } from './glint.js';
import { revealSound } from '../core/sound.js';
import { go } from '../core/navigation.js';
import { study } from './quiz.js';
import { saveOriginal, personalWallpaper } from './wallpaper.js';
import { animals, guardian, forest } from './patronus.js';
import { spirit, canvas, drawWand } from '../core/canvas.js';

function houseAward(p, phase) {
  const h = p.h,
    name = houses[h],
    student = escapeHTML(state.name);
  const ordered = rank(profiles[h], (k) => p.d[k]),
    a = ordered[0],
    b = ordered[1];
  const choices = state.house.map(([id, j]) => ({ q: bank[id], answer: bank[id].answers[j] }));
  const proof = rank(
    choices,
    ({ answer: r }) => (r.evidence[a] || 0) + 0.48 * (r.evidence[b] || 0),
  )[0];
  const merit = {
    c: 'You’re willing to be the first to step forward.',
    a: 'You set your sights high, even when success is uncertain.',
    q: 'You keep looking when the first explanation seems too easy.',
    l: 'People can count on you when keeping a promise gets difficult.',
    i: 'You hold yourself to the same rules you expect of others.',
    s: 'You think about what a decision will set in motion.',
    p: 'You notice who needs a hand before they ask.',
    u: 'You trust your own judgment when the room disagrees.',
    r: 'A setback gives you a reason to try a different way.',
    j: 'You see possibilities that other people overlook.',
    g: 'You can give a group direction when everyone is hesitating.',
    t: 'You know when to change course.',
  };
  if (!phase && !reduced()) {
    show(
      `<img class="hat" src="${hat.src}" alt="The Sorting Hat"><div class="label">${escapeHTML(proof.q.category)}</div><p class="serif">“${escapeHTML(proof.answer.text)}”</p><p class="consider">${student ? student + ', I' : 'I'} remember that choice.</p>${btn('skip', 'Reveal now')}`,
      'verdict',
    );
    const finish = () => houseAward(p, true);
    $('skip').onclick = finish;
    session.timer = setTimeout(finish, Math.min(5900, 3000 + proof.answer.text.length * 21));
    return;
  }
  const title = student ? 'Welcome to your house, ' + student : 'The Sorting Hat has spoken';
  const tones = [
    ['#bd2922', '#ffce7d'],
    ['#007c58', '#d2f1e4'],
    ['#1856af', '#ffcb94'],
    ['#bf790b', '#ffe69c'],
  ][h];
  document.body.style.setProperty('--houseTone', tones[0]);
  document.body.style.setProperty('--foil', tones[1]);
  show(
    `<div class="relic"><div class="emblem"><canvas id="shield" width="627" height="627" role="img" aria-label="${name} shield"></canvas></div></div>
 <div class="announcement" aria-live="polite"><div class="salute">${title}</div><h1>${name}</h1></div>
 <div class="reading"><div class="virtues">${trait(a)} and ${trait(b)}</div>
 <p>${merit[a]} ${merit[b]}</p></div>
 <div class="awardControls"><div class="actions">${btn('forward', state.done ? 'View your Patronus' : 'Discover your Patronus', true)}${btn('wallpaper', 'Save house wallpaper')}${btn('personalWall', 'Personalized PNG')}</div>
 <div class="actions">${btn('back', 'Back')}${btn('replay', 'Replay reveal')}${state.done && state.visited ? btn('direct', 'Return to dossier') : ''}</div></div>`,
    'award',
    h,
  );
  $('shield').getContext('2d').drawImage(sigils[h], 0, 0);
  if (!reduced()) glint(h, tones);
  try {
    revealSound();
  } catch {}
  bind({
    forward: () => (state.done ? go('spirit') : study('pat', 0)),
    back: () => study('house', state.house.length - 1),
    replay: () => houseAward(p, false),
    direct: () => go('record'),
    wallpaper: () => saveOriginal(h),
    personalWall: () => personalWallpaper(h, state.name),
  });
}
function reveal(p, phase = false) {
  if (state.page === 'houseReveal') return houseAward(p, phase);
  const pat = state.page === 'spirit',
    w = p.w,
    h = p.h,
    [a, b] = p.top;
  if (!phase && !reduced() && pat) {
    show(
      '<div class="label">Expecto Patronum</div><p class="serif">Hold on to the memory you chose. Something is moving in the mist.</p>' +
        btn('skip', 'Reveal now'),
    );
    $('skip').onclick = () => reveal(p, true);
    session.timer = setTimeout(() => reveal(p, true), 2400);
    return;
  }
  let label, name, copy, next, back, cta;
  if (pat) {
    label = 'Your Patronus';
    name = animals[p.animal];
    let [l, c, s, r] = guardian(state.pat).v;
    copy =
      'Your ' +
      name +
      ' takes shape in the memory of ' +
      forest[0][state.pat[0][1] + 1].toLowerCase() +
      '. ' +
      (l > 5 ? 'You draw strength from closeness.' : 'You recover best with room to think.') +
      ' When danger comes, you ' +
      (c > 5 ? 'move towards it' : 'watch for an opening') +
      ' with ' +
      (s > 5 ? 'quiet focus' : 'a light touch') +
      '. ' +
      (r > 5 ? 'Familiar rituals steady you.' : 'A change of scene renews you.') +
      ' The books give no fixed house-to-animal rule; this is an interpretation of your answers.';
    back = () => study('pat', state.pat.length - 1);
    next = () => go('wand');
    cta = 'Find your wand';
  } else {
    label = 'The wand chooses';
    name = w.wood;
    copy =
      w.core +
      ' · ' +
      w.length +
      ' · ' +
      w.flex +
      '<br><br>' +
      w.wood +
      ' pairs ' +
      trait(w.fit[0]) +
      ' with ' +
      trait(w.fit[1]) +
      '. The ' +
      w.core.toLowerCase() +
      ' echoes ' +
      w.why +
      '. Its ' +
      w.flex.toLowerCase() +
      ' grain responds to ' +
      {
        Supple: 'experimentation',
        Springy: 'a balance of structure and improvisation',
        Firm: 'a steady hand and consistent intentions',
      }[w.flex] +
      '.';
    back = () => go('spirit');
    next = () => go('record');
    cta = 'Open my dossier';
  }
  show(
    `<canvas id="symbol" aria-label="${name}" class="${pat ? 'spirit' : 'wand'}"></canvas><div class="label">${label}</div><h1>${name}</h1><p>${copy}</p>
 <div class="actions">${btn('back', '← Back')}${btn('forward', cta, true)}${btn('replay', 'Replay')}</div>${state.sorted && state.done && state.visited ? btn('direct', 'Return to dossier') : ''}`,
    'reveal',
    pat ? 2 : h,
  );
  const c = $('symbol');

  if (pat) spirit(canvas(c, 300, 300), p.animal, 150, 150, 293);
  else {
    drawWand(canvas(c, 600, 220), w);
    c.style.animation = 'sweep 1.2s both';
  }
  bind({ back, forward: next, replay: () => reveal(p), direct: () => go('record') });
}

export { reveal };
