# RISHIT.DEV — "The Feature Film"

A one-page portfolio shot as a movie: the house curtains part on a title
sequence, then five scenes play out on pitch black in terminal green.

## Running it

No build step and no dependencies — static files with ES modules.

```bash
cd rishit-personal-site
python3 -m http.server 5173
# → http://localhost:5173
```

Serve it over HTTP; opening `index.html` as a `file://` URL breaks ES modules.

## The scenes

| # | Scene | What it does |
|---|---|---|
| 01 | Now Showing | Hero. Letters thin out under the cursor; the now-playing widget runs the soundtrack |
| 02 | Cold Open | Bio + cast card. Pick an interest and the film strip re-shoots to match |
| 03 | The Chapters | Scroll down and the section travels right through four full-screen chapters; scroll up and it walks back |
| 04 | The Poster Wall | Three posters. Hover lifts the title block and slides the details in underneath |
| 05 | End Credits | A scroll-driven roll, ending on FIN. |

## Layout

```
index.html          the five scenes
404.html            "SCENE MISSING"
styles/
  tokens.css        the Phosphor palette, type scale, spacing
  base.css          reset, film layers, nav, cursor, curtain intro
  scenes.css        scenes 01–05
js/
  main.js           boot order
  intro.js          title sequence + the curtain pull
  scroll.js         one rAF loop: letterbox, chapter reel, strip scrub, credits roll
  cursor.js         spotlight cursor + magnetic buttons
  hero.js           variable-weight name, typewriter
  filmstrip.js      SVG "photos" per interest
  posters.js        3D tilt, glare, hover reveal
  player.js         6-track soundtrack, synthesized (no audio files)
```

## The four threads

Cricket, music, hiking and film are woven through rather than boxed into their
own section: the **Off camera** row in Scene 02 re-shoots the film strip for
whichever one you pick, the cursor turns into a cricket ball over anything
cricket, music lives in the persistent now-playing widget, and the film framing
is the whole site.

## Deliberate deviations from the original spec

- **No GSAP / Lenis / React.** Every effect is vanilla — the pinned chapter reel
  is `position: sticky` plus scroll math, and all scroll work runs through a
  single rAF-coalesced handler. Zero dependencies, nothing to install.
- **The credits roll is scroll-driven**, not a timed CSS animation, so you set
  the pace and can re-read a line.
- **The soundtrack is synthesized with WebAudio** rather than SoundCloud embeds —
  no third-party player, no network dependency. Still muted until you click it.
- **Cut on request:** the achievement system, the intermission scene, the career
  scorecard, the cricket mini-game, the Konami code, and the 404 pong game. If
  you want any of them back, say so — they were self-contained modules.

## Before you ship it

- **`/resume.pdf` doesn't exist yet**, so the nav link currently 404s. Drop the
  real file at the repo root.
- **Live-site links** on the poster backs are `href="#"`. GitHub and LinkedIn are
  wired to your real profiles.
- **Employment dates and the Talkode accolade** in scenes 03 and 04 were inferred
  to fill the layout — check them. The metrics (100K+ users, $30K, 70%, Springer,
  ICISSP, YC top 10%, Startup World Cup) are as you gave them.
- **The availability window** reads `MAY 18 — AUG 21, 2027`.

## Accessibility

`prefers-reduced-motion: reduce` swaps the curtain pull for a fade, drops
letterboxing, stacks the chapter reel vertically, and flattens the posters.
Cursor effects are gated behind `(pointer: fine)`. There's a skip link, visible
green focus rings, and the poster reveal works on focus and tap as well as hover.

## Deploying

`netlify.toml` publishes the repo root with cache headers, and Netlify picks up
`404.html` automatically. Any static host works.
