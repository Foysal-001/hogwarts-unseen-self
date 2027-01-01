import { toast, $ } from './core/dom.js';
import { loadSeal, loadJourney, loadStudio } from './core/assets.js';
import { identity } from './journey/identity.js';
import { state } from './core/session.js';
import { nextHouse } from './journey/sorting.js';
import { guardian } from './journey/patronus.js';
import { home } from './core/home.js';
import { introduction, quiz } from './journey/quiz.js';
import { record } from './journey/dossier.js';
import { openStudio } from './posters/loader.js';
import { sigils, makeSigils } from './core/medallions.js';
import { admission } from './admission/form.js';
import { reveal } from './journey/reveal.js';
import { setRouter, go } from './core/navigation.js';
import { motion } from './core/preferences.js';

let request = 0;
async function route(page) {
  const token = ++request;
  let studio;
  const button = document.activeElement;
  const mainView = document.querySelector('main');
  mainView.setAttribute('aria-busy', 'true');
  const pending = setTimeout(() => {
    if (token === request) toast('Loading artwork…');
  }, 450);
  try {
    if (page === 'admission') await loadSeal();
    else if (page !== 'home') {
      await loadJourney();
      if (!sigils.length) makeSigils();
      if (page === 'studio') [studio] = await Promise.all([openStudio(), loadStudio(identity().h)]);
    }
  } catch (error) {
    if (token === request) {
      console.error(error);
      toast('Artwork could not load. Check the connection and try again.');
      button?.focus();
    }
    return;
  } finally {
    clearTimeout(pending);
    if (token === request) {
      mainView.removeAttribute('aria-busy');
      if ($('status').textContent === 'Loading artwork…') $('status').textContent = '';
    }
  }
  if (token !== request) return;
  if (page === 'house') state.resume = state.index;
  if (page === 'pat') state.patResume = state.index;
  if (page === 'house' && state.index >= state.house.length && nextHouse(state.house) == null)
    state.index = Math.max(0, state.house.length - 1);
  if (page === 'pat' && state.index >= state.pat.length && guardian(state.pat).next == null)
    state.index = Math.max(0, state.pat.length - 1);
  state.page = page;
  document.body.classList.toggle('ceremony', ['houseReveal', 'spirit'].includes(page));
  if (page === 'home') home();
  else if (page === 'hat') introduction();
  else if (['house', 'pat'].includes(page)) quiz();
  else if (page === 'record') record(identity());
  else if (page === 'studio') studio(identity());
  else if (page === 'admission') admission();
  else reveal(identity());
}

setRouter(route);
motion();
go('home');
