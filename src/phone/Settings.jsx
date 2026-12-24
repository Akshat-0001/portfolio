// Settings, but about me: "Screen Time" is chess, "Storage" is skills, "About" is my spec sheet.
import { useState, useSyncExternalStore } from "react";
import { PROFILE } from "../portfolio/registry";
import { subscribe, getState, toggle, getVolume, setVolume } from "../portfolio/music";
import { useAppStore } from "../store/Appstore";
import { WALLPAPERS, getWallpaperThumb } from "../constants/wallpapers";

const COLORS = ["#0a84ff", "#ff9f0a", "#30d158", "#bf5af2", "#ff375f"];
const chess = PROFILE.hobbies.chess;
const skills = Object.entries(PROFILE.skills);
const total = skills.reduce((n, [, list]) => n + list.length, 0);
const job = PROFILE.experience[0];

const Row = ({ color, glyph, label, value, onClick, children }) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className="ph-row" onClick={onClick}>
      {glyph && <i style={{ background: color }}>{glyph}</i>}
      <span>{label}</span>
      {value && <em>{value}</em>}
      {children}
      {onClick && <u>›</u>}
    </Tag>
  );
};

const Switch = ({ label, on, onChange }) => (
  <button role="switch" aria-checked={on} aria-label={label} className={`ph-switchkey ${on ? "on" : ""}`} onClick={onChange}><i /></button>
);

const Group = ({ title, note, children }) => (
  <>
    {title && <h4>{title}</h4>}
    <div className="ph-group">{children}</div>
    {note && <p>{note}</p>}
  </>
);

export default function PhoneSettings({ wallpaper, onWallpaper, onRecruiter }) {
  const [page, setPage] = useState(null);
  const dark = useAppStore((s) => s.isDarkMode);
  const toggleDark = useAppStore((s) => s.toggleDarkMode);
  const { playing } = useSyncExternalStore(subscribe, getState);
  const [volume, setLevel] = useState(getVolume);

  const pages = {
    about: ["About This Akshat", () => (
      <>
        <Group>
          <Row label="Name" value={PROFILE.name} />
          <Row label="Model" value="Full-stack + Agentic AI" />
          <Row label="Running at" value={job.org} />
          <Row label="Since" value="Jun 2026" />
        </Group>
        <Group title="Manufactured at">
          <Row label={PROFILE.education.school} value={PROFILE.education.grade} />
          <Row label="B.E. Computer Science" value="2022 – 2026" />
        </Group>
        <Group title="Certificates">
          {PROFILE.awards.map(([name, , link]) => <Row key={name} label={name} onClick={() => window.open(link, "_blank", "noopener")} />)}
        </Group>
      </>
    )],
    time: ["Screen Time", () => (
      <>
        <div className="ph-hero">
          <small>Daily average on chess</small>
          <b>{chess.daily}</b>
          <span>{(chess.games / chess.days).toFixed(1)} games a day</span>
        </div>
        <Group title="Last 365 days">
          <Row color="#30d158" glyph="♞" label="Chess games" value={chess.games.toLocaleString("en-US")} />
          {PROFILE.hobbies.other.map((h) => <Row key={h} color="#ff9f0a" glyph="♪" label={h} value="Also" />)}
        </Group>
      </>
    )],
    storage: ["Storage", () => (
      <>
        <div className="ph-hero">
          <small>Skills installed</small>
          <b>{total}</b>
          <div className="ph-meter">{skills.map(([name, list], i) => <i key={name} style={{ flex: list.length, background: COLORS[i % 5] }} />)}</div>
        </div>
        {skills.map(([name, list], i) => (
          <Group key={name} title={`${name} · ${list.length}`}>
            <div className="ph-chips">{list.map((s) => <span key={s} style={{ borderColor: COLORS[i % 5] }}>{s}</span>)}</div>
          </Group>
        ))}
      </>
    )],
    wallpaper: ["Wallpaper", () => (
      <div className="ph-papers">
        {WALLPAPERS.map((w, i) => (
          <button key={w.src} aria-label={`Wallpaper ${i + 1}`} aria-pressed={wallpaper === w.src} onClick={() => onWallpaper(w.src)}>
            <img src={getWallpaperThumb(w.src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    )],
  };

  return (
    <div className="ph-set">
      <div className={`ph-set-page ${page ? "away" : ""}`} inert={!!page}>
        <h3>Settings</h3>
        <Group>
          <button className="ph-row ph-id" onClick={() => setPage("about")}>
            <img src="/assets/photo.jpg" alt="" />
            <span><b>{PROFILE.name}</b><small>About This Akshat</small></span>
            <u>›</u>
          </button>
        </Group>
        <Group note="Turns this phone into a one-page resume.">
          <Row color="#34c759" glyph="✓" label="Recruiter Mode"><Switch label="Recruiter Mode" on={false} onChange={onRecruiter} /></Row>
        </Group>
        <Group>
          <Row color="#5e5ce6" glyph="⧗" label="Screen Time" value="Chess" onClick={() => setPage("time")} />
          <Row color="#8e8e93" glyph="▤" label="Storage" value={`${total} skills`} onClick={() => setPage("storage")} />
          <Row color="#32ade6" glyph="❖" label="Wallpaper" onClick={() => setPage("wallpaper")} />
        </Group>
        <Group>
          <Row color="#1c1c1e" glyph="◐" label="Dark Mode"><Switch label="Dark Mode" on={dark} onChange={toggleDark} /></Row>
          <Row color="#ff375f" glyph="♫" label="Music"><Switch label="Music" on={playing} onChange={toggle} /></Row>
          <div className="ph-row">
            <span>Volume</span>
            <input type="range" min="0" max="1" step="0.05" aria-label="Volume" value={volume} onChange={(e) => { setVolume(+e.target.value); setLevel(+e.target.value); }} />
          </div>
        </Group>
      </div>
      {page && (
        <div className="ph-set-page sub">
          <button className="ph-set-back" onClick={() => setPage(null)}>‹ Settings</button>
          <h3>{pages[page][0]}</h3>
          {pages[page][1]()}
        </div>
      )}
    </div>
  );
}
