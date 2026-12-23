import { $, $$ } from './util.js';
import { initIntro } from './intro.js';
import { initCursor, initMagnetic } from './cursor.js';
import { initScroll, initReveal } from './scroll.js';
import { initVariableName, initTypewriter } from './hero.js';
import { initHobbies } from './hobbies.js';
import { initPosters } from './posters.js';
import { initPlayer } from './player.js';

function initSceneMenu() {
  const toggle = $('[data-scene-toggle]');
  const list = $('[data-scene-list]');
  if (!toggle || !list) return;

  const setOpen = (open) => {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(list.hidden);
  });
  list.addEventListener('click', () => setOpen(false));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-scene-menu]')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));
}

function boot() {
  initCursor();
  initVariableName();
  initTypewriter();
  initPosters();
  initPlayer();
  initSceneMenu();

  initMagnetic($$('[data-magnetic]'));
  initReveal(['.h2', '.about__bio', '.hobbies', '.poster-slot']);

  // Opening/closing a hobby changes page height, so scroll needs a re-measure.
  const remeasure = initScroll();
  initHobbies(remeasure);
}

// Paint the page under the curtains first, then run the title sequence.
boot();
initIntro();
