// Five original ambient pieces, synthesised in the browser (no audio files, no licences).
// Chords are MIDI note numbers; step is the length of one arpeggio note in seconds.
const AMBIENT = [
  { title: "Event Horizon", step: 0.3, bars: 24, colors: ["#1b2a6b", "#7b6cff"], chords: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]] },
  { title: "Slow Orbit", step: 0.42, bars: 16, colors: ["#063b4a", "#2fe0d0"], chords: [[50, 57, 65], [46, 53, 62], [53, 60, 69], [48, 55, 64]] },
  { title: "Dust and Stars", step: 0.26, bars: 28, colors: ["#5a1d3a", "#ff8a5c"], chords: [[52, 59, 67], [48, 55, 64], [55, 62, 71], [50, 57, 66]] },
  { title: "Night Signal", step: 0.34, bars: 20, colors: ["#101820", "#5b7a99"], chords: [[45, 52, 60], [43, 50, 59], [41, 48, 57], [43, 50, 59]] },
  { title: "Homeward", step: 0.28, bars: 24, colors: ["#3a2a05", "#ffc83d"], chords: [[48, 55, 64], [55, 62, 71], [57, 64, 72], [53, 60, 69]] },
];

// Audio files in src/portfolio/songs replace the pieces above. Name each "Title - Artist";
// a .jpg with the same name is its cover, and colors.json holds colours taken from the covers.
const files = import.meta.glob("./songs/*.{mp3,m4a,ogg,wav}", { eager: true, query: "?url", import: "default" });
const covers = import.meta.glob("./songs/*.jpg", { eager: true, query: "?url", import: "default" });
const palette = Object.values(import.meta.glob("./songs/colors.json", { eager: true, import: "default" }))[0] || {};
// these play first; the rest follow alphabetically
const FIRST = ["Cornfield Chase", "Yellow", "Somewhere Only We Know"];
const rank = (t) => (FIRST.indexOf(t.title) + 1 || FIRST.length + 1);
const MINE = Object.entries(files)
  .map(([path, src]) => {
    const name = path.split("/").pop().replace(/\.\w+$/, "");
    const cut = name.lastIndexOf(" - ");
    return {
      title: cut < 0 ? name : name.slice(0, cut),
      artist: cut < 0 ? "My library" : name.slice(cut + 3),
      src,
      art: covers[path.replace(/\.\w+$/, ".jpg")],
      colors: palette[name] || ["#101828", "#7aa2ff"],
    };
  })
  .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
export const TRACKS = MINE.length ? MINE : AMBIENT;

const PATTERN = [0, 1, 2, 1, 3, 2, 1, 2];
const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);
const length = (t) => t.bars * PATTERN.length * t.step;

let ctx, out, audio, timer, track = 0, next = 0, note = 0, started = 0, listeners = new Set();
let state = { index: 0, playing: false, progress: 0, shuffle: false, repeat: false, duration: 0 };
let master, volume = Number(localStorage.getItem("volume") ?? 0.8);
export const getVolume = () => volume;
export function setVolume(value) {
  volume = value;
  localStorage.setItem("volume", String(value));
  if (audio) audio.volume = value;
  if (ctx) master.gain.value = value;
}

const emit = (patch) => { state = { ...state, ...patch }; listeners.forEach((f) => f()); };
export const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const getState = () => state;

function voice(midi, at, dur, gain, type, attack) {
  const osc = ctx.createOscillator(), env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq(midi);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function schedule() {
  const t = TRACKS[track];
  while (next < ctx.currentTime + 0.4) {
    const bar = Math.floor(note / PATTERN.length), i = note % PATTERN.length;
    const chord = t.chords[bar % t.chords.length];
    const barLen = PATTERN.length * t.step;
    if (i === 0) {
      // organ pad and bass, swelling over the whole bar
      chord.forEach((m) => { voice(m, next, barLen * 1.3, 0.035, "triangle", barLen * 0.35); voice(m + 12.06, next, barLen * 1.3, 0.012, "sine", barLen * 0.4); });
      voice(chord[0] - 12, next, barLen * 1.2, 0.09, "sine", 0.4);
    }
    const tones = [...chord, chord[0] + 12];
    const rise = Math.min(1, 0.35 + bar / 10); // builds up as the piece goes on
    voice(tones[PATTERN[i]] + 12, next, t.step * 3, 0.05 * rise, "sine", 0.01);
    note++;
    next += t.step;
  }
}

function tick() {
  if (audio) return;
  schedule();
  const done = (ctx.currentTime - started) / length(TRACKS[track]);
  if (done >= 1) advance();
  else emit({ progress: done });
}

function halt() {
  clearInterval(timer);
  audio?.pause();
  audio = null;
  if (ctx) { ctx.close(); ctx = null; }
}

export function play() {
  if (state.playing) return;
  const t = TRACKS[track];
  if (audio) audio.play();
  else if (ctx) { ctx.resume(); timer = setInterval(tick, 120); }
  else if (t.src) {
    audio = new Audio(t.src);
    audio.volume = volume;
    audio.ontimeupdate = () => emit({ progress: audio.currentTime / audio.duration || 0 });
    audio.onloadedmetadata = () => emit({ duration: audio.duration || 0 });
    audio.onended = advance;
    audio.play().catch(() => emit({ playing: false }));
  } else {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    // echo for a sense of space
    out = ctx.createGain();
    const delay = ctx.createDelay(1), feedback = ctx.createGain(), soften = ctx.createBiquadFilter();
    delay.delayTime.value = t.step * 1.5;
    feedback.gain.value = 0.35;
    soften.type = "lowpass";
    soften.frequency.value = 3200;
    out.connect(soften).connect(master);
    soften.connect(delay).connect(feedback).connect(delay);
    feedback.connect(master);
    note = 0;
    next = started = ctx.currentTime + 0.1;
    schedule();
    timer = setInterval(tick, 120);
  }
  localStorage.setItem("music", "on");
  emit({ playing: true });
}

export function pause() {
  clearInterval(timer);
  audio?.pause();
  ctx?.suspend();
  localStorage.setItem("music", "off");
  emit({ playing: false });
}

export function select(index) {
  halt();
  track = (index + TRACKS.length) % TRACKS.length;
  emit({ index: track, progress: 0, playing: false, duration: 0 });
  play();
}

// what plays when a track runs out
function advance() {
  if (state.repeat) return select(track);
  skip(1);
}

export function skip(step) {
  if (!state.shuffle || TRACKS.length < 2) return select(track + step);
  select(track + 1 + Math.floor(Math.random() * (TRACKS.length - 1)));
}

export const toggleShuffle = () => emit({ shuffle: !state.shuffle });
export const toggleRepeat = () => emit({ repeat: !state.repeat });

// seconds in the current track (0 until a song file has loaded)
export const getDuration = () => (TRACKS[track].src ? state.duration : length(TRACKS[track]));

export function seek(fraction) {
  const to = Math.min(0.995, Math.max(0, fraction));
  if (!audio && !ctx) play();
  if (audio) {
    if (audio.duration) audio.currentTime = to * audio.duration;
  } else if (ctx) {
    // jump to the start of a bar, so the chord comes in with it
    const t = TRACKS[track];
    note = Math.floor((to * t.bars)) * PATTERN.length;
    next = ctx.currentTime + 0.05;
    started = next - note * t.step;
    emit({ progress: note / (t.bars * PATTERN.length) });
    return;
  }
  emit({ progress: to });
}

export const toggle = () => (state.playing ? pause() : play());
