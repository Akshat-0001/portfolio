import React, { useState, useSyncExternalStore } from "react";
import { useAppStore } from "../store/Appstore";
import { WALLPAPERS, getWallpaperThumb, normalizeWallpaperPath } from "../constants/wallpapers";
import { TRACKS, subscribe, getState, toggle, select, setVolume, getVolume } from "../portfolio/music";
import { PROFILE, PROJECTS, openPortfolio } from "../portfolio/registry";

const card = "rounded-xl border border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.05]";
const mute = "text-gray-500 dark:text-white/50";
const Title = ({ children, sub }) => (
  <div className="mb-4">
    <h2 className="text-[19px] font-semibold">{children}</h2>
    {sub && <p className={`text-[12.5px] ${mute}`}>{sub}</p>}
  </div>
);
const Switch = ({ label, on, onChange }) => (
  <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`${card} flex w-full cursor-pointer items-center justify-between px-4 py-3 text-[13.5px]`}>
    {label}
    <span className={`h-[22px] w-[38px] rounded-full p-0.5 transition-colors ${on ? "bg-[#34c759]" : "bg-gray-400/50"}`}>
      <span className={`block size-[18px] rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} />
    </span>
  </button>
);

const COLORS = ["#ff5f57", "#ff9f0a", "#ffd60a", "#34c759", "#32ade6", "#5e5ce6", "#bf5af2", "#8e8e93"];

function About() {
  const skills = Object.entries(PROFILE.skills);
  const total = skills.reduce((sum, [, list]) => sum + list.length, 0);
  const [picked, setPicked] = useState(0);
  const facts = [["Chip", "Agentic AI + Full-Stack"], ["Projects", `${PROJECTS.length} installed`], ["Degree", `B.E. CSE, ${PROFILE.education.grade}`], ["Role", "Software Developer"], ["Off duty", "Chess daily, guitar"]];
  return (
    <>
      <div className="mb-5 flex items-center gap-5">
        <img src="/assets/photo.jpg" alt="Akshat Shukla" className="size-24 rounded-full object-cover object-[50%_25%] shadow-lg" />
        <div>
          <h2 className="text-[22px] font-semibold">{PROFILE.name}</h2>
          <p className={`text-[12.5px] ${mute}`}>Developer Edition</p>
          <dl className="mt-2 grid grid-cols-[70px_1fr] gap-y-0.5 text-[12.5px]">
            {facts.map(([k, v]) => (
              <React.Fragment key={k}><dt className={mute}>{k}</dt><dd>{v}</dd></React.Fragment>
            ))}
          </dl>
        </div>
      </div>
      <div className={`${card} p-4`}>
        <div className="mb-2 flex justify-between text-[13px]"><b>Skills on this disk</b><span className={mute}>{total} items</span></div>
        <div className="flex h-5 gap-px overflow-hidden rounded-md">
          {skills.map(([name, list], i) => (
            <button key={name} aria-label={name} onClick={() => setPicked(i)} style={{ flexGrow: list.length, background: COLORS[i % COLORS.length] }} className={`cursor-pointer transition-opacity ${picked === i ? "" : "opacity-55"}`} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px]">
          {skills.map(([name], i) => (
            <button key={name} onClick={() => setPicked(i)} className={`flex cursor-pointer items-center gap-1.5 ${picked === i ? "font-semibold" : mute}`}>
              <i className="size-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed">{skills[picked][1].join(", ")}</p>
      </div>
      <button onClick={() => openPortfolio("resume")} className="mt-4 cursor-pointer rounded-full bg-[#007aff] px-4 py-1.5 text-[13px] font-semibold text-white hover:brightness-110">Open resume</button>
    </>
  );
}

function Appearance() {
  const dark = useAppStore((s) => s.isDarkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  return (
    <>
      <Title sub="Applies to every window, menu and the recruiter view.">Appearance</Title>
      <div className="flex gap-4">
        {[false, true].map((value) => (
          <button key={String(value)} aria-pressed={dark === value} onClick={() => dark !== value && toggleDarkMode()} className="cursor-pointer text-center text-[12.5px]">
            <span className={`block h-24 w-36 rounded-xl p-2.5 ${value ? "bg-[#1c1c1e]" : "bg-[#f2f2f7]"} ${dark === value ? "ring-3 ring-[#007aff]" : "ring-1 ring-gray-400/40"}`}>
              <span className={`block h-full rounded-md shadow ${value ? "bg-[#2c2c2e]" : "bg-white"}`}>
                <span className="flex gap-1 p-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-1.5 rounded-full" style={{ background: c }} />)}</span>
              </span>
            </span>
            <span className={`mt-1.5 block ${dark === value ? "font-semibold" : mute}`}>{value ? "Dark" : "Light"}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function Wallpaper() {
  const [current, setCurrent] = useState(() => normalizeWallpaperPath(localStorage.getItem("desktop_wallpaper")));
  const choose = (src) => {
    localStorage.setItem("desktop_wallpaper", src);
    window.dispatchEvent(new CustomEvent("wallpaperChanged", { detail: src }));
    setCurrent(src);
  };
  return (
    <>
      <Title sub="Click one and the desktop behind changes.">Wallpaper</Title>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
        {WALLPAPERS.map((w, i) => (
          <button key={w.src} aria-label={`Wallpaper ${i + 1}`} aria-pressed={current === w.src} onClick={() => choose(w.src)} className={`cursor-pointer overflow-hidden rounded-lg ${current === w.src ? "ring-3 ring-[#007aff]" : "ring-1 ring-gray-400/30"}`}>
            <img src={getWallpaperThumb(w.src)} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          </button>
        ))}
      </div>
    </>
  );
}

function Sound() {
  const { index, playing } = useSyncExternalStore(subscribe, getState);
  const [volume, set] = useState(getVolume);
  return (
    <>
      <Title sub="Controls the player at the top of the screen.">Sound</Title>
      <Switch label="Background music" on={playing} onChange={toggle} />
      <label className={`${card} mt-3 flex items-center gap-4 px-4 py-3 text-[13.5px]`}>
        Volume
        <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => { set(+e.target.value); setVolume(+e.target.value); }} className="flex-1 accent-[#007aff]" />
      </label>
      <div className={`${card} mt-3 overflow-hidden`}>
        {TRACKS.map((t, i) => (
          <button key={t.title} onClick={() => select(i)} className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-[13px] hover:bg-[#007aff]/10 ${i === index ? "font-semibold" : ""}`}>
            <span className="size-4 rounded-full" style={{ background: t.colors[1] }} />{t.title}
            {i === index && playing && <span className="ml-auto text-[11.5px] text-[#007aff]">Playing</span>}
          </button>
        ))}
      </div>
    </>
  );
}

function Dock() {
  const [magnify, setMagnify] = useState(() => localStorage.getItem("dock_magnify") !== "off");
  return (
    <>
      <Title sub="How the app bar at the bottom behaves.">Dock</Title>
      <Switch label="Magnify icons on hover" on={magnify} onChange={(on) => { localStorage.setItem("dock_magnify", on ? "on" : "off"); setMagnify(on); }} />
    </>
  );
}

// [name, tile colour, white line glyph on a 20x20 grid, page]
const TABS = [
  ["About", "#8e8e93", "M10 9v5M10 6.200v.1M10 17.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15z", About],
  ["Appearance", "#1c1c1e", "M10 16.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM10 3.500v13M10 6.500h4.500M10 10h6.500M10 13.500h4.500", Appearance],
  ["Wallpaper", "#32ade6", "M3.500 4.500h13v11h-13zM3.500 13.500l4-4 3 3 2.500-2.500 3.500 3.500M13 7.600v.1", Wallpaper],
  ["Sound", "#ff375f", "M3.500 8v4h3l4 3.500v-11L6.500 8zM13 7.500a3.500 3.500 0 0 1 0 5M15 5.500a6.200 6.200 0 0 1 0 9", Sound],
  ["Dock", "#0a84ff", "M3 4.500h14v11H3zM5.500 12.800h9", Dock],
];

export default function Settings() {
  const [tab, setTab] = useState(0);
  const Page = TABS[tab][3];
  return (
    <div className="no-drag flex h-full w-full bg-white text-gray-900 dark:bg-[#1e1e1e] dark:text-white">
      <nav className="flex w-40 shrink-0 flex-col gap-0.5 border-r border-black/10 bg-[#ececf1] p-2 dark:border-white/10 dark:bg-[#2a2a30]">
        {TABS.map(([name, color, glyph], i) => (
          <button key={name} aria-current={tab === i} onClick={() => setTab(i)} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium ${tab === i ? "bg-[#007aff] text-white" : "hover:bg-black/5 dark:hover:bg-white/10"}`}>
            <span className="grid size-[21px] shrink-0 place-content-center rounded-[6px] text-white ring-1 ring-white/20" style={{ background: color }}>
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyph} /></svg>
            </span>
            {name}
          </button>
        ))}
      </nav>
      <div key={tab} className="settings-page min-w-0 flex-1 overflow-y-auto p-6"><Page /></div>
    </div>
  );
}
