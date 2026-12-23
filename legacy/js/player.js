import { $ } from './util.js';

/* A six-track soundtrack synthesized on the fly — no audio files, no autoplay.
   Each "track" is a chord loop with its own tempo, key and voicing. */

const TRACKS = [
  { name: 'REEL ONE — ROOM TONE', bpm: 72, root: 48, prog: [0, 5, 7, 5], color: 620 },
  { name: 'TUNGSTEN LULLABY', bpm: 64, root: 46, prog: [0, 3, 8, 7], color: 520 },
  { name: 'OVERS AT DAWN', bpm: 80, root: 50, prog: [0, 7, 5, 9], color: 760 },
  { name: '35MM DAYDREAM', bpm: 68, root: 45, prog: [0, 4, 9, 2], color: 580 },
  { name: 'THE DINK TAPES', bpm: 88, root: 52, prog: [0, 5, 3, 7], color: 840 },
  { name: 'END CREDITS (INSTRUMENTAL)', bpm: 60, root: 43, prog: [0, 7, 3, 10], color: 480 },
];

const PENTA = [0, 3, 5, 7, 10];
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

let ctx = null;
let master = null;
let filter = null;
let hiss = null;
let timer = null;
let step = 0;
let nextTime = 0;
let index = 0;
let playing = false;

const listeners = new Set();
export const onPlayerChange = (fn) => listeners.add(fn);
const emit = () => listeners.forEach((fn) => fn({ playing, track: TRACKS[index] }));

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  master = ctx.createGain();
  master.gain.value = 0;

  const comp = ctx.createDynamicsCompressor();
  filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = TRACKS[index].color;
  filter.Q.value = 0.6;

  master.connect(filter).connect(comp).connect(ctx.destination);

  // Tape hiss: two seconds of noise on a loop, kept way down in the mix.
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.12;

  hiss = ctx.createBufferSource();
  hiss.buffer = buf;
  hiss.loop = true;
  const hissGain = ctx.createGain();
  hissGain.gain.value = 0.035;
  hiss.connect(hissGain).connect(filter);
  hiss.start();
}

function voice(freq, time, dur, gain, type = 'triangle') {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;

  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(gain, time + 0.04);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  osc.connect(env).connect(master);
  osc.start(time);
  osc.stop(time + dur + 0.05);
}

function schedule() {
  const track = TRACKS[index];
  const beat = 60 / track.bpm;

  while (nextTime < ctx.currentTime + 0.25) {
    const bar = Math.floor(step / 4) % track.prog.length;
    const root = track.root + track.prog[bar];

    if (step % 4 === 0) {
      // Pad: root / third / fifth, long and soft.
      [0, 3, 7].forEach((iv, i) => voice(hz(root + 12 + iv), nextTime, beat * 3.4, 0.05 - i * 0.008));
      voice(hz(root - 12), nextTime, beat * 2, 0.09, 'sine'); // bass
    }

    // Sparse melody on the off-beats.
    if (step % 2 === 1 && Math.random() < 0.45) {
      const note = root + 24 + PENTA[Math.floor(Math.random() * PENTA.length)];
      voice(hz(note), nextTime, beat * 1.1, 0.035, 'sine');
    }

    nextTime += beat;
    step++;
  }
}

function start() {
  if (!ctx) build();
  if (ctx.state === 'suspended') ctx.resume();

  playing = true;
  step = 0;
  nextTime = ctx.currentTime + 0.08;
  filter.frequency.setTargetAtTime(TRACKS[index].color, ctx.currentTime, 0.3);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0.5, ctx.currentTime, 0.6);

  clearInterval(timer);
  timer = setInterval(schedule, 25);
  emit();
}

function stop() {
  playing = false;
  clearInterval(timer);
  timer = null;
  if (master) master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
  emit();
}

export function toggle() {
  playing ? stop() : start();
}

export function next() {
  index = (index + 1) % TRACKS.length;
  if (playing) {
    step = 0;
    nextTime = ctx.currentTime + 0.05;
    filter.frequency.setTargetAtTime(TRACKS[index].color, ctx.currentTime, 0.4);
  }
  emit();
}

export const isPlaying = () => playing;

export function initPlayer() {
  const el = $('[data-player]');
  if (!el) return;

  const label = $('[data-player-track]');
  const icon = $('[data-player-icon]');

  $('[data-player-toggle]')?.addEventListener('click', toggle);
  $('[data-player-next]')?.addEventListener('click', next);

  onPlayerChange(({ playing: on, track }) => {
    el.classList.toggle('is-playing', on);
    label.textContent = track.name;
    icon.textContent = on ? '❚❚' : '♪';
    // The room warms up slightly while the soundtrack runs.
    document.documentElement.style.setProperty('--warmth', on ? '1' : '0');
  });

  label.textContent = TRACKS[index].name;
}
