import { $, $$ } from './util.js';

/* Hand-drawn SVG "photos" — no image payload, and they never 404.
   Four interests, four reels: cricket, music, hiking, film. */

const P = 'var(--phosphor)';
const D = 'var(--dim)';
const T = 'var(--terminal)';
const R = 'var(--seam)';
const W = 'var(--phosphor-dim)'; // wash tint — full phosphor blows out a whole frame

/* Phosphor is a very bright green — the wash has to stay near the floor or
   every frame reads as a solid block of colour. */
const wrap = (id, tint, body) => `
<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${tint}" stop-opacity=".1"/>
      <stop offset=".45" stop-color="#000000" stop-opacity=".82"/>
      <stop offset="1" stop-color="#000000" stop-opacity=".96"/>
    </linearGradient>
  </defs>
  <rect width="120" height="90" fill="#080b09"/>
  <rect width="120" height="90" fill="url(#${id})"/>
  ${body}
</svg>`;

const SCENES = {
  // ── cricket ──
  stumps: (id) =>
    wrap(id, R, `<path d="M0 72h120" stroke="${D}" stroke-width="1" opacity=".6"/>
      <g stroke="${T}" stroke-width="1.8" stroke-linecap="round">
        <path d="M74 42v30M83 42v30M92 42v30"/><path d="M73 41h20"/>
      </g>
      <circle cx="28" cy="58" r="7" fill="${R}"/>
      <path d="M24 52c2.5 3.5 2.5 8.5 0 12" stroke="#F4EFE6" stroke-width=".9" fill="none"/>
      <path d="M32 52c-2.5 3.5-2.5 8.5 0 12" stroke="#F4EFE6" stroke-width=".9" fill="none"/>`),
  bat: (id) =>
    wrap(id, R, `<rect x="50" y="20" width="15" height="44" rx="4" fill="${D}" opacity=".75"/>
      <rect x="54" y="9" width="7" height="14" rx="3.5" fill="${T}" opacity=".85"/>
      <circle cx="92" cy="62" r="8" fill="${R}"/>
      <path d="M88 56c2.6 3.8 2.6 8.4 0 12" stroke="#F4EFE6" stroke-width="1" fill="none"/>
      <path d="M0 76h120" stroke="${D}" stroke-width="1.2" opacity=".5"/>`),
  seam: (id) =>
    wrap(id, R, `<circle cx="60" cy="45" r="30" fill="${R}"/>
      <circle cx="60" cy="45" r="30" fill="none" stroke="#00000055" stroke-width="2"/>
      <path d="M44 22c7 12 7 34 0 46M76 22c-7 12-7 34 0 46" stroke="#F4EFE6" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <g stroke="#F4EFE6" stroke-width=".7" opacity=".8">
        <path d="M45 28h30M44 36h32M44 45h32M44 54h32M45 62h30"/>
      </g>`),
  ground: (id) =>
    wrap(id, R, `<ellipse cx="60" cy="58" rx="52" ry="24" fill="none" stroke="${D}" stroke-width="1.2"/>
      <ellipse cx="60" cy="58" rx="16" ry="7" fill="none" stroke="${T}" stroke-width="1" opacity=".7"/>
      <g fill="${T}" opacity=".55">
        <circle cx="34" cy="50" r="1.8"/><circle cx="86" cy="52" r="1.8"/><circle cx="60" cy="40" r="1.8"/>
        <circle cx="46" cy="70" r="1.8"/><circle cx="76" cy="68" r="1.8"/>
      </g>
      <rect x="0" y="0" width="120" height="16" fill="${P}" opacity=".08"/>`),

  // ── music ──
  cassette: (id) =>
    wrap(id, W, `<rect x="20" y="28" width="80" height="42" rx="4" fill="#050705" stroke="${D}" stroke-width="1.2"/>
      <rect x="32" y="38" width="56" height="18" rx="2" fill="#0f150f"/>
      <circle cx="46" cy="47" r="6" fill="none" stroke="${P}" stroke-width="2"/>
      <circle cx="74" cy="47" r="6" fill="none" stroke="${P}" stroke-width="2"/>
      <path d="M36 64h48" stroke="${D}" stroke-width="1"/>`),
  wave: (id) =>
    wrap(id, W, `<g stroke="${P}" stroke-width="2.4" stroke-linecap="round">
        <path d="M14 45v10M24 38v24M34 28v44M44 40v20M54 22v56M64 34v28M74 26v48M84 42v16M94 36v28M104 46v8"/>
      </g>`),
  headphones: (id) =>
    wrap(id, W, `<path d="M34 56V44a26 26 0 0 1 52 0v12" fill="none" stroke="${T}" stroke-width="2"/>
      <rect x="26" y="52" width="12" height="21" rx="5.5" fill="${P}" opacity=".85"/>
      <rect x="82" y="52" width="12" height="21" rx="5.5" fill="${P}" opacity=".85"/>`),
  vinyl: (id) =>
    wrap(id, W, `<circle cx="60" cy="45" r="30" fill="#050705" stroke="${D}" stroke-width="1"/>
      <g fill="none" stroke="${D}" stroke-width=".6" opacity=".7">
        <circle cx="60" cy="45" r="24"/><circle cx="60" cy="45" r="19"/><circle cx="60" cy="45" r="14"/>
      </g>
      <circle cx="60" cy="45" r="6" fill="${P}"/>
      <circle cx="60" cy="45" r="1.6" fill="#050705"/>`),

  // ── hiking ──
  hills: (id) =>
    wrap(id, W, `<circle cx="88" cy="26" r="11" fill="${P}" opacity=".5"/>
      <path d="M0 74 L28 46 L46 66 L64 40 L88 72 L120 50 L120 90 L0 90Z" fill="#050705" opacity=".9"/>
      <path d="M0 74 L28 46 L46 66 L64 40 L88 72 L120 50" fill="none" stroke="${D}" stroke-width="1.2"/>
      <path d="M56 52 L64 40 L72 52" fill="none" stroke="${T}" stroke-width="1.4"/>`),
  trail: (id) =>
    wrap(id, W, `<path d="M60 90 C48 70 76 62 60 44 C48 30 68 20 60 6" fill="none" stroke="${D}"
        stroke-width="2" stroke-dasharray="5 5"/>
      <path d="M0 78h120" stroke="${D}" stroke-width="1" opacity=".5"/>
      <path d="M20 78 L26 60 L32 78Z" fill="${P}" opacity=".35"/>
      <path d="M92 78 L98 58 L104 78Z" fill="${P}" opacity=".35"/>`),
  tent: (id) =>
    wrap(id, W, `<path d="M60 26 L88 70 L32 70Z" fill="#050705" stroke="${T}" stroke-width="1.4"/>
      <path d="M60 26 L60 70" stroke="${D}" stroke-width="1"/>
      <path d="M60 44 L70 70 L50 70Z" fill="${P}" opacity=".2"/>
      <path d="M0 70h120" stroke="${D}" stroke-width="1.2" opacity=".6"/>
      <circle cx="24" cy="24" r="6" fill="${P}" opacity=".4"/>`),
  summit: (id) =>
    wrap(id, W, `<path d="M0 82 L34 34 L58 62 L78 30 L120 82Z" fill="#050705" stroke="${D}" stroke-width="1.2"/>
      <path d="M78 30 L78 14" stroke="${T}" stroke-width="1.4"/>
      <path d="M78 14 L92 19 L78 24Z" fill="${P}"/>`),

  // ── film ──
  projector: (id) =>
    wrap(id, W, `<path d="M30 40 L104 20 L104 70 L30 52Z" fill="${P}" opacity=".16"/>
      <rect x="12" y="36" width="20" height="21" rx="3" fill="#050705" stroke="${D}" stroke-width="1.2"/>
      <circle cx="22" cy="46" r="4.5" fill="${P}"/>`),
  clapper: (id) =>
    wrap(id, W, `<rect x="26" y="42" width="68" height="30" rx="3" fill="#050705" stroke="${D}" stroke-width="1.2"/>
      <path d="M26 30 L92 18 L96 30 L30 42Z" fill="${T}" opacity=".9"/>
      <path d="M42 21 L46 33M58 18 L62 30M74 15 L78 27" stroke="#0a0e0b" stroke-width="3"/>`),
  reel: (id) =>
    wrap(id, W, `<circle cx="60" cy="45" r="27" fill="none" stroke="${T}" stroke-width="1.6"/>
      <circle cx="60" cy="45" r="5" fill="${P}"/>
      <g fill="none" stroke="${D}" stroke-width="1.2">
        <circle cx="60" cy="29" r="5.5"/><circle cx="74" cy="53" r="5.5"/><circle cx="46" cy="53" r="5.5"/>
      </g>`),
  seats: (id) =>
    wrap(id, W, `<rect x="14" y="16" width="92" height="34" rx="2" fill="${P}" opacity=".12" stroke="${D}" stroke-width="1"/>
      <g fill="#050705" stroke="${D}" stroke-width="1">
        <rect x="16" y="62" width="24" height="18" rx="3"/>
        <rect x="48" y="62" width="24" height="18" rx="3"/>
        <rect x="80" y="62" width="24" height="18" rx="3"/>
      </g>`),
  terminal: (id) =>
    wrap(id, W, `<rect x="18" y="22" width="84" height="48" rx="3" fill="#050705" stroke="${D}" stroke-width="1.2"/>
      <path d="M26 34h10M26 42h22M26 50h16" stroke="${P}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="26" y="56" width="5" height="7" fill="${P}"/>`),
};

/* ── The panel ────────────────────────────────────────────────
   Four hobbies, one open at a time. Each expands to its own
   frame of art plus a line of copy.
   ▼ REPLACE THE `copy` STRINGS — placeholders until Rishit writes his own ▼ */

const HOBBIES = [
  {
    id: 'cricket',
    name: 'Cricket',
    art: 'seam',
    meta: 'WEEKENDS · BERKELEY',
    copy: 'Top order when they let me, wicketkeeper when nobody else will. Dawn nets, long weekend fixtures, and an ongoing argument about the DRS.',
  },
  {
    id: 'music',
    name: 'Music',
    art: 'vinyl',
    meta: 'ALWAYS RUNNING',
    copy: "Something is always playing while I build — the widget in the corner of this site is the real soundtrack, synthesized on the fly.",
  },
  {
    id: 'hiking',
    name: 'Hiking',
    art: 'summit',
    meta: 'BAY AREA TRAILHEADS',
    copy: 'Saturdays disappear into switchbacks. The steeper the climb, the quieter my head gets by the top.',
  },
  {
    id: 'film',
    name: 'Film',
    art: 'projector',
    meta: '35MM WHEN I CAN',
    copy: 'Nolan for the spectacle, Fincher for the edit. This entire site is basically that argument, made in CSS.',
  },
];

let uid2 = 0;

export function initHobbies(onChange) {
  const host = $('[data-hobbies]');
  if (!host) return;

  host.insertAdjacentHTML(
    'beforeend',
    HOBBIES.map(
      (h, i) => `
      <div class="hobby ${i === 0 ? 'is-open' : ''}" data-hobby="${h.id}">
        <h3 class="hobby__head">
          <button type="button" class="hobby__btn" aria-expanded="${i === 0}">
            <span class="hobby__no mono">0${i + 1}</span>
            <span class="hobby__name">${h.name}</span>
            <span class="hobby__sign" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="hobby__body">
          <div class="hobby__inner">
            <figure class="hobby__art">
              ${SCENES[h.art](`hg${uid2++}`)}
              <figcaption class="mono">${h.meta}</figcaption>
            </figure>
            <p class="hobby__copy">${h.copy}</p>
          </div>
        </div>
      </div>`
    ).join('')
  );

  const panels = $$('.hobby', host);

  panels.forEach((panel) => {
    const btn = $('.hobby__btn', panel);
    btn.addEventListener('click', () => {
      const opening = !panel.classList.contains('is-open');
      panels.forEach((p) => {
        const on = p === panel && opening;
        p.classList.toggle('is-open', on);
        $('.hobby__btn', p).setAttribute('aria-expanded', String(on));
      });
      // Panel heights just changed; let the scroll engine re-measure.
      onChange?.();
    });
  });
}
