const main = document.querySelector('main'),
  media = matchMedia('(prefers-reduced-motion: reduce)');
const initial = () => ({
  page: 'home',
  name: '',
  house: [],
  pat: [],
  index: 0,
  done: false,
  sorted: false,
  reduce: media.matches,
});
let state = initial();
const session = { timer: null };
function resetState() {
  state = initial();
}
const reduced = () => state.reduce;

export { state, reduced, media, session, resetState, main };
