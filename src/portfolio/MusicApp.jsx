// The Music app, shared by the desktop and the phone. Same player as the pill at the top.
import { useState, useSyncExternalStore } from "react";
import { TRACKS, subscribe, getState, toggle, select, skip, seek, getDuration, toggleShuffle, toggleRepeat, getVolume, setVolume } from "./music";
import "./music.css";

const PATHS = {
  play: "M8 5v14l11-7z",
  pause: "M6.5 5h4v14h-4zM13.5 5h4v14h-4z",
  next: "M3 6v12l8.5-6zM12 6v12l8.5-6z",
  prev: "M21 6v12l-8.5-6zM12 6v12l-8.5-6z",
  note: "M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v13a3 3 0 1 1-2-2.83V7L9 8.7z",
  shuffle: "M16 3l5 4-5 4V8.500c-2 0-3 1-4.200 2.800L10.300 9C12 6.700 13.500 5.500 16 5.500zM3 6.500h2.500c5 0 6 9 10.500 9V13l5 4-5 4v-2.500c-6 0-7-9-10.500-9H3zM3 15.500h2.500c1.200 0 2-.500 2.800-1.400l1.500 2.300c-1.200 1.200-2.400 2.100-4.300 2.100H3z",
  repeat: "M7 6h10V3l5 4.500-5 4.500V9H7a2 2 0 0 0-2 2v1H2v-1a5 5 0 0 1 5-5zM17 18H7v3l-5-4.500L7 12v3h10a2 2 0 0 0 2-2v-1h3v1a5 5 0 0 1-5 5z",
};
export const Glyph = ({ name, size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
export const artist = (t) => t.artist || "Original ambient";

// cover art drawn for each of the built-in pieces; your own files get the note
const line = { fill: "none", stroke: "#fff" };
const COVERS = {
  "Event Horizon": <><circle cx="50" cy="50" r="23" fill="#05050c" /><circle cx="50" cy="50" r="25" {...line} strokeWidth="1.500" /><ellipse cx="50" cy="52" rx="44" ry="9" {...line} strokeWidth="3" opacity=".8" transform="rotate(-12 50 52)" /></>,
  "Slow Orbit": <><circle cx="50" cy="50" r="10" fill="#fff" />{[22, 33, 44].map((r, i) => <g key={r}><circle cx="50" cy="50" r={r} {...line} opacity=".45" /><circle cx={50 + r * Math.cos(i * 2.300)} cy={50 + r * Math.sin(i * 2.300)} r={4 - i * 0.600} fill="#fff" /></g>)}</>,
  "Dust and Stars": <>{Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 37.700) % 100} cy={(i * 61.300 + i * i) % 100} r={0.500 + (i % 5) * 0.350} fill="#fff" opacity={0.350 + (i % 4) * 0.200} />)}<path d="M50 24l5 21 21 5-21 5-5 21-5-21-21-5 21-5z" fill="#fff" /></>,
  "Night Signal": <><circle cx="50" cy="76" r="5" fill="#fff" />{[18, 32, 46, 60].map((r) => <path key={r} d={`M${50 - r * 0.800} ${76 - r * 0.600}A${r} ${r} 0 0 1 ${50 + r * 0.800} ${76 - r * 0.600}`} {...line} strokeWidth="3.500" strokeLinecap="round" opacity={1 - r / 80} />)}</>,
  "Homeward": <><circle cx="50" cy="58" r="22" fill="#fff" opacity=".95" /><path d="M0 66Q25 54 50 66T100 64V100H0z" fill="#3a2a05" opacity=".85" /><path d="M0 80Q30 68 62 80T100 78V100H0z" fill="#1c1402" /></>,
};
export const Art = ({ track, size = "45%" }) => (
  <span className="mu-art" style={{ background: `linear-gradient(145deg,${track.colors[1]},${track.colors[0]})` }}>
    {track.art ? <img src={track.art} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : COVERS[track.title] ? <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">{COVERS[track.title]}</svg> : <Glyph name="note" size={size} />}
  </span>
);

const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Music() {
  const { index, playing, progress, shuffle, repeat } = useSyncExternalStore(subscribe, getState);
  const [volume, setLevel] = useState(getVolume);
  const [held, setHeld] = useState(null); // where the finger is while scrubbing
  const now = TRACKS[index];
  const at = held ?? progress;
  const duration = getDuration();
  const release = () => { if (held !== null) seek(held); setHeld(null); };
  return (
    <div className="music no-drag flex-1 min-h-0">
      <div key={index} className="mu-bg" style={{ background: `linear-gradient(165deg,${now.colors[1]},${now.colors[0]} 42%,#0b0b12 88%)` }} />
      <div className="mu-scroll">
        <div className="mu-now">
          <div className={`mu-cover ${playing ? "on" : ""}`}><Art track={now} size="38%" /></div>
          <div className="mu-title"><b>{now.title}</b><small>{artist(now)}</small></div>
          <div className="mu-seek">
            <input type="range" min="0" max="1" step="0.001" aria-label="Seek" value={at} style={{ "--at": `${at * 100}%` }}
              onChange={(e) => setHeld(+e.target.value)} onPointerUp={release} onKeyUp={release} onBlur={release} />
            <span><small>{time(at * duration)}</small><small>{duration ? `-${time((1 - at) * duration)}` : ""}</small></span>
          </div>
          <div className="mu-keys">
            <button className="mu-mode" aria-label="Shuffle" aria-pressed={shuffle} onClick={toggleShuffle}><Glyph name="shuffle" size={19} /></button>
            <button aria-label="Previous track" onClick={() => skip(-1)}><Glyph name="prev" size={30} /></button>
            <button className="mu-play" aria-label={playing ? "Pause" : "Play"} onClick={toggle}><Glyph name={playing ? "pause" : "play"} size={32} /></button>
            <button aria-label="Next track" onClick={() => skip(1)}><Glyph name="next" size={30} /></button>
            <button className="mu-mode" aria-label="Repeat this track" aria-pressed={repeat} onClick={toggleRepeat}><Glyph name="repeat" size={19} /></button>
          </div>
          <input type="range" min="0" max="1" step="0.01" aria-label="Volume" value={volume} style={{ "--at": `${volume * 100}%` }}
            onChange={(e) => { setVolume(+e.target.value); setLevel(+e.target.value); }} />
        </div>
        <div className="mu-library">
          <h3>Library</h3>
          <ol className="mu-list">
            {TRACKS.map((t, i) => (
              <li key={t.title}>
                <button aria-current={i === index} onClick={() => (i === index ? toggle() : select(i))}>
                  <Art track={t} />
                  <span><b>{t.title}</b><small>{artist(t)}</small></span>
                  {i === index && <span className={`mu-eq ${playing ? "on" : ""}`}><i /><i /><i /></span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
