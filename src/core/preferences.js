import { reduced, media, state, session, resetState } from './session.js';
import { $ } from './dom.js';
import { refreshLake } from './lake.js';
import { go } from './navigation.js';
import { resetPoster } from '../posters/loader.js';
import { clearForm } from '../admission/form.js';
import { context } from './sound.js';

window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
function motion() {
  if (reduced()) $('sky').style.transform = 'none';
  document.body.classList.toggle('reduce', reduced());
  $('reduce').checked = reduced();
  $('dust').innerHTML = Array.from(
    { length: innerWidth < 700 ? 8 : 18 },
    (_, i) =>
      `<i style="left:${(i * 37.41) % 100}%;top:${(i * 71.4) % 105}%;width:${1 + (i % 3)}px;height:${1 + (i % 3)}px;animation-delay:-${i % 11}s"></i>`,
  ).join('');
}
media.onchange = () => {
  state.reduce = media.matches;
  motion();
  refreshLake();
};
$('homeLink').onclick = () => go('home');
$('settings').onclick = () => $('prefs').showModal();
$('closePrefs').onclick = () => $('prefs').close();
$('reduce').onchange = (e) => {
  state.reduce = e.target.checked;
  motion();
  refreshLake();
};
function restart(clear) {
  if (
    !confirm(
      clear
        ? 'Clear all answers, identity and preferences?'
        : 'Start a new journey and discard your current answers?',
    )
  )
    return;
  $('prefs').close();
  clearTimeout(session.timer);
  let old = state;
  resetState();
  resetPoster(true);
  if (clear) clearForm();
  if (!clear) {
    state.name = old.name;
    state.reduce = old.reduce;
  }

  if (clear && context?.state === 'running') $('sound').click();
  motion();
  go('home');
}
$('reset').onclick = () => restart(false);
$('clear').onclick = () => restart(true);

export { motion, restart };
