import { backdrop } from './lake.js';
import { state, session, main } from './session.js';
import { $ } from './dom.js';
import { colors } from './canvas.js';

function show(html, cl = '', tone = null) {
  backdrop(state.page, state.index, tone);
  clearTimeout(session.timer);
  document.body.classList.toggle('home', cl === 'hero');
  if (cl === 'hero') document.body.classList.remove('ceremony');
  $('glow').innerHTML =
    tone == null
      ? ''
      : `<div class="aura" style="--tone:${colors[tone]}83;--origin:${['50% 72%', '25% 38%', '68% 25%', '50% 50%'][tone]}"></div>`;
  $('nav').innerHTML = '';
  main.innerHTML = `<section class="${cl}">${html}</section>`;
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}

export { show };
