import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { TRACKS, subscribe, getState, play, toggle, select } from "./music";

const PATHS = {
  play: "M7 4.5v15l12-7.500z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  prev: "M11 12l10-7v14zM1 12l10-7v14z",
  next: "M13 12L3 5v14zM23 12L13 5v14z",
};
const Button = ({ name, label, onClick, size = 14 }) => (
  <button aria-label={label} onClick={onClick} className="cursor-pointer p-1 rounded-full hover:bg-white/15 active:scale-90 transition">
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d={PATHS[name]} /></svg>
  </button>
);

// Pill-shaped player at the top of the screen, expanding like the Dynamic Island.
export default function Island() {
  const { index, playing, progress } = useSyncExternalStore(subscribe, getState);
  const [open, setOpen] = useState(false);
  const track = TRACKS[index];

  // Browsers only allow sound after a click or key press, so start on the first one.
  useEffect(() => {
    const events = ["pointerup", "keydown"];
    const start = (e) => {
      events.forEach((n) => window.removeEventListener(n, start, true));
      if (!e.target.closest?.("#island") && localStorage.getItem("music") !== "off") play();
    };
    events.forEach((n) => window.addEventListener(n, start, true));
    return () => events.forEach((n) => window.removeEventListener(n, start, true));
  }, []);

  // a tap anywhere else closes it (touch screens have no mouse to leave with)
  useEffect(() => {
    if (!open) return;
    const away = (e) => !e.target.closest?.("#island") && setOpen(false);
    window.addEventListener("pointerdown", away, true);
    return () => window.removeEventListener("pointerdown", away, true);
  }, [open]);

  const cover = <span className="island-cover" style={{ background: track.art ? `center / cover url("${track.art}")` : `radial-gradient(circle at 30% 25%, ${track.colors[1]}, ${track.colors[0]} 70%)` }} />;

  return createPortal(
    <div id="island" className={open ? "open" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)} onClick={(e) => e.stopPropagation()}>
      <div className="island-row">
        <button className="island-now" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {cover}
          <span className="truncate">{track.title}</span>
        </button>
        <Button name="prev" label="Previous track" onClick={() => select(index - 1)} />
        <Button name={playing ? "pause" : "play"} label={playing ? "Pause" : "Play"} onClick={toggle} />
        <Button name="next" label="Next track" onClick={() => select(index + 1)} />
        <span className={`island-bars ${playing ? "on" : ""}`} style={{ color: track.colors[1] }}><i /><i /><i /><i /></span>
      </div>
      <div className="island-drop" inert={!open}>
        <div className="island-list">
          <div className="island-progress"><i style={{ transform: `scaleX(${progress})` }} /></div>
          {TRACKS.map((t, i) => (
            <button key={t.title} className={i === index ? "on" : ""} onClick={() => select(i)}>
              <span>{i + 1}</span>{t.title}<em>{t.artist || "Original ambient"}</em>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
