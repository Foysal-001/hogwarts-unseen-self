import { state } from './session.js';
import { show } from './ui.js';
import { btn, bind } from './dom.js';
import { go } from './navigation.js';
import { study } from '../journey/quiz.js';

function home() {
  const complete = state.done && state.sorted;
  show(
    `<h1>HOGWARTS</h1><h2>THE UNSEEN SELF</h2>
 <p class="serif">Which house will call you home?</p>
 <div class="actions">${btn('begin', complete ? 'Open my dossier' : state.house.length ? 'Resume journey' : 'Begin sorting', true)}${btn('apply', 'Admission form')}</div>
 ${complete ? btn('posters', 'Poster studio →') : ''}`,
    'hero',
  );
  bind({
    begin: () => {
      complete
        ? go('record')
        : state.sorted
          ? state.pat.length
            ? study('pat', Math.min(state.pat.length, state.patResume ?? 0))
            : go('houseReveal')
          : state.house.length
            ? study('house', Math.min(state.house.length, state.resume ?? state.index))
            : go('hat');
    },
    apply: () => go('admission'),
    posters: () => go('studio'),
  });
}

export { home };
