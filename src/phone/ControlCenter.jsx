// Control Centre laid out like iOS: a toggle cluster, a music tile, two tall sliders and shortcuts.
import { useRef, useState, useSyncExternalStore } from "react";
import { art } from "../portfolio/registry";
import { Art, Glyph, artist } from "../portfolio/MusicApp";
import { TRACKS, subscribe, getState, toggle, select, getVolume, setVolume } from "../portfolio/music";
import { useAppStore } from "../store/Appstore";
import { SLIDE, animate, drag } from "./motion";

const LINE = {
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" />,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /></>,
  case: <><rect x="3" y="8" width="18" height="12" rx="3" /><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  note: <><path d="M4 7l8 6 8-6" /><rect x="3" y="5" width="18" height="14" rx="3" /></>,
  sun: <><circle cx="12" cy="12" r="4.5" fill="currentColor" /><path d="M12 2v2.5M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M19 5l-1.800 1.800M6.800 17.200L5 19" /></>,
  speaker: <><path d="M4 9.5h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" /></>,
};
const Line = ({ name }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{LINE[name]}</svg>
);

// A tall iOS slider: drag anywhere on it.
function Slider({ label, icon, value, min = 0, onChange }) {
  const set = (v) => onChange(Math.min(1, Math.max(min, v)));
  const start = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (y) => set((box.bottom - y) / box.height);
    const y0 = e.clientY;
    at(y0);
    drag(e, { move: (dx, dy) => at(y0 + dy), end: () => {} });
  };
  return (
    <div className="ph-tile ph-slide" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min * 100} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
      onPointerDown={start} onKeyDown={(e) => {
        if (e.key === "ArrowUp") set(value + 0.1);
        if (e.key === "ArrowDown") set(value - 0.1);
      }}>
      <i style={{ transform: `scaleY(${value})` }} />
      <Line name={icon} />
    </div>
  );
}

export default function ControlCenter({ wallpaper, brightness, onBrightness, onClose, onLock, onOpen, onRecruiter }) {
  const sheet = useRef(null);
  const dismiss = (then = onClose) => {
    animate(sheet.current, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-60px) scale(.96)" }], SLIDE, { duration: 240, fill: "forwards" }).onfinish = then;
  };
  const { index, playing } = useSyncExternalStore(subscribe, getState);
  const dark = useAppStore((s) => s.isDarkMode);
  const toggleDark = useAppStore((s) => s.toggleDarkMode);
  const [volume, setLevel] = useState(getVolume);
  const now = TRACKS[index];
  const dragged = useRef(false);
  // swipe up from anywhere but the sliders to close
  const swipe = (e) => {
    dragged.current = false;
    if (e.target.closest(".ph-slide")) return;
    drag(e, {
      move: (dx, dy) => { if (dy < -12 && -dy > Math.abs(dx)) dragged.current = true; },
      end: (dx, dy) => dragged.current && dy < -40 && dismiss(),
    });
  };
  const go = (key) => dismiss(() => { onClose(); onOpen(key); });
  const Dot = ({ label, color, on, onClick, children }) => (
    <button className="ph-dot" aria-label={label} aria-pressed={on} onClick={onClick}>
      <i style={on === false ? null : { background: color }}>{children}</i><span>{label}</span>
    </button>
  );

  return (
    <div ref={sheet} className="ph-cc" style={{ backgroundImage: `linear-gradient(var(--veil),var(--veil2)), url("${wallpaper}")` }}
      onPointerDown={swipe} onClickCapture={(e) => dragged.current && e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="ph-cc-grid">
        <div className="ph-tile ph-cluster">
          <Dot label="Hire me" color="#30d158" onClick={() => dismiss(() => { onClose(); onRecruiter(); })}><Line name="case" /></Dot>
          <Dot label="Contact" color="#0a84ff" onClick={() => go("contact")}><Line name="note" /></Dot>
          <Dot label="Dark" color="#5e5ce6" on={dark} onClick={toggleDark}><Line name="moon" /></Dot>
          <Dot label="Lock" color="#ff9f0a" on={false} onClick={() => dismiss(onLock)}><Line name="lock" /></Dot>
        </div>
        <div className="ph-tile ph-player">
          <button className="ph-player-top" aria-label="Open Music" onClick={() => go("music")}>
            <Art track={now} size="50%" />
            <span><b>{now.title}</b><small>{artist(now)}</small></span>
          </button>
          <div>
            <button aria-label="Previous track" onClick={() => select(index - 1)}><Glyph name="prev" /></button>
            <button aria-label={playing ? "Pause" : "Play"} onClick={toggle}><Glyph name={playing ? "pause" : "play"} size={30} /></button>
            <button aria-label="Next track" onClick={() => select(index + 1)}><Glyph name="next" /></button>
          </div>
        </div>
        <Slider label="Brightness" icon="sun" value={brightness} min={0.35} onChange={onBrightness} />
        <Slider label="Volume" icon="speaker" value={volume} onChange={(v) => { setVolume(v); setLevel(v); }} />
        {[["ask", "Ask Me"], ["resume", "Resume"], ["projects", "Projects"], ["terminal", "Terminal"]].map(([key, label]) => (
          <button key={key} className="ph-tile ph-short" onClick={() => go(key)}><img src={art(key)} alt="" /><span>{label}</span></button>
        ))}
      </div>
      <button className="ph-close" onClick={() => dismiss()}>✕ Close</button>
    </div>
  );
}
