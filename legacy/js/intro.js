import { $, reduced, sleep } from './util.js';

const SEEN = 'ra.seenIntro';
const NAME = 'RISHIT';

/** The title sequence, closed off by the house curtains parting. */
export function initIntro() {
  const intro = $('[data-intro]');
  if (!intro) return Promise.resolve();

  const stage = $('[data-intro-stage]', intro);
  const slate = $('[data-intro-slate]', intro);
  const flash = $('[data-intro-flash]', intro);
  const card = $('[data-intro-card]', intro);
  const nameEl = $('[data-intro-name]', intro);
  const sub = $('[data-intro-sub]', intro);
  const skipBtn = $('[data-intro-skip]', intro);
  const curtainL = $('[data-curtain-l]', intro);
  const curtainR = $('[data-curtain-r]', intro);

  const finish = () => {
    intro.classList.add('is-done');
    document.body.classList.remove('is-locked');
    document.body.classList.add('grain-on');
  };

  if (sessionStorage.getItem(SEEN) === '1') {
    finish();
    return Promise.resolve();
  }
  sessionStorage.setItem(SEEN, '1');

  if (reduced()) {
    document.body.classList.add('grain-on');
    intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      .finished.then(finish, finish);
    setTimeout(finish, 700);
    return Promise.resolve();
  }

  document.body.classList.add('is-locked');

  nameEl.innerHTML = [...NAME].map((c) => `<span>${c}</span>`).join('');
  const letters = [...nameEl.children];

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  let done = false;

  const open = (fast = false) => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('wheel', onSkip);
    window.removeEventListener('touchmove', onSkip);
    window.removeEventListener('keydown', onSkip);
    intro.removeEventListener('click', onSkip);

    const fade = fast ? 180 : 300;
    const pull = fast ? 620 : 1100;

    // Titles clear out first, then the curtains draw back.
    stage.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: fade,
      easing: 'ease-out',
      fill: 'forwards',
    });

    // Overlap the pull with the fade so there's no dead beat between them.
    const lead = Math.round(fade * 0.45);
    const ease = 'cubic-bezier(0.66, 0, 0.2, 1)';

    curtainL.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-101%)' }], {
      duration: pull,
      delay: lead,
      easing: ease,
      fill: 'forwards',
    });
    const right = curtainR.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(101%)' }],
      { duration: pull, delay: lead, easing: ease, fill: 'forwards' }
    );

    right.finished.then(finish, finish);
    // The overlay covers everything, so never let it hang on one promise.
    setTimeout(finish, lead + pull + 400);
  };

  function onSkip() {
    if (done) return;
    open(true);
  }

  skipBtn.addEventListener('click', onSkip);
  intro.addEventListener('click', onSkip);
  window.addEventListener('keydown', onSkip);
  window.addEventListener('wheel', onSkip, { passive: true });
  window.addEventListener('touchmove', onSkip, { passive: true });

  // ── 0.0s — the slate types itself out
  const text = slate.textContent.replace(/\s*$/, '');
  slate.innerHTML = `<span data-t></span><i class="caret"></i>`;
  const typed = slate.firstElementChild;
  [...text].forEach((ch, i) => at(i * 40, () => (typed.textContent += ch)));

  // ── 0.6s — projector strikes: two-frame flicker, then grain for good
  at(600, () => {
    flash.animate(
      [{ opacity: 0 }, { opacity: 0.7 }, { opacity: 0 }, { opacity: 0.4 }, { opacity: 0 }],
      { duration: 150, easing: 'steps(5, end)' }
    );
    document.body.classList.add('grain-on');
  });

  // ── 0.8s — production card in, then out
  at(800, () => card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'forwards' }));
  at(1500, () => card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));

  // ── 1.8s — the name slams in
  at(1800, () => {
    letters.forEach((l, i) => {
      l.animate(
        [
          { opacity: 0, transform: 'translateY(-20px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 520, delay: i * 60, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' }
      );
    });
  });

  // ── 2.6s — subtitle
  at(2600, () => sub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'forwards' }));

  // ── 0.5s — skip affordance
  at(500, () => skipBtn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }));

  // ── 3.4s — curtains up
  at(3400, () => open(false));

  return sleep(5000);
}
