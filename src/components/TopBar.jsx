import React, { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Calendar } from "./ui/calendar";
import { useAppStore } from "../store/Appstore";
import { art, openPortfolio, PROFILE, PROJECTS } from "../portfolio/registry";

// macOS Style Apple Logo
const MyMark = () => (
  <img src="/assets/photo.jpg" alt="" draggable={false} className="size-[19px] rounded-full object-cover object-[50%_25%] ring-1 ring-white/70" />
);

const external = (url) => () => window.open(url, "_blank", "noopener");
const clock = () => {
  const now = new Date();
  const date = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${date}  ${now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

// items: [label, action] pairs; null draws a separator
function Menu({ trigger, label, items, dark, align = "start", className = "" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={label} className={`cursor-pointer rounded px-2 py-0.5 outline-none hover:bg-white/15 data-[state=open]:bg-white/20 ${className}`}>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={6}
        className={`z-[999999] min-w-[220px] max-h-[70vh] overflow-y-auto rounded-xl p-1 border shadow-2xl backdrop-blur-2xl select-none ${dark ? "bg-[#1e1e1e]/85 text-white border-white/10" : "bg-[#f5f5f7]/85 text-gray-900 border-black/10"}`}
      >
        {items.map((item, i) =>
          item ? (
            <DropdownMenuItem key={item[0]} onSelect={item[1]} className="rounded-lg px-3 py-1.5 text-[13.5px] cursor-pointer focus:bg-[#007aff] focus:text-white">
              {item[2] && <img src={item[2]} alt="" className="w-4 h-4" />}
              {item[0]}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuSeparator key={i} className={`my-1 mx-2 ${dark ? "bg-white/10" : "bg-black/10"}`} />
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function TopBar({ appTitle = "Finder", setStage }) {
  const dark = useAppStore((s) => s.isDarkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const [time, setTime] = useState(clock);
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 1000);
    return () => clearInterval(id);
  }, []);

  const open = (key) => () => openPortfolio(key);
  const resume = ["Resume", open("resume")];
  const menus = {
    Work: PROJECTS.map((p) => [p.label, open(p.key), p.icon]),
    Go: [["About Me", open("about")], ["Experience", open("experience")], resume, null, ["Ask Me", open("ask")], ["Terminal", open("terminal")]],
    Contact: [
      ["Send a message", open("contact")],
      ["Email me", () => { window.location.href = `mailto:${PROFILE.email}`; }],
      null,
      ["GitHub", external(PROFILE.links.github)],
      ["LinkedIn", external(PROFILE.links.linkedin)],
    ],
  };

  return (
    <div
      className="w-full h-7 flex items-center justify-between px-2 select-none fixed top-0 left-0 z-[999998] text-white text-[14px] font-semibold"
      style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.12), rgba(0,0,0,0))" }}
    >
      <div className="flex items-center gap-1 min-w-0">
        <Menu dark={dark} label="Akshat menu" trigger={<MyMark />} items={[["About Me", open("about")], resume, null, ["Take the Tour", () => window.dispatchEvent(new Event("pf_tour"))], ["Replay Welcome", () => window.dispatchEvent(new Event("pf_welcome"))], null, ["Source Code on GitHub", external(PROFILE.links.repo)], ["Restart…", () => setStage("restart")]]} />
        <span className="px-1.5 font-bold truncate max-w-[30vw] md:max-w-[220px]">{appTitle || "Finder"}</span>
        <div className="hidden md:flex items-center gap-1">
          {Object.entries(menus).map(([name, items]) => (
            <Menu key={name} dark={dark} trigger={name} items={items} />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button aria-label="Ask Me" title="Ask my AI about me" onClick={open("ask")} className="cursor-pointer rounded px-1.5 py-1 hover:bg-white/15">
          <img src={art("ask")} alt="" className="w-4 h-4" />
        </button>
        <button aria-label="Toggle dark mode" title={dark ? "Light mode" : "Dark mode"} onClick={toggleDarkMode} className="cursor-pointer rounded px-1.5 py-1 hover:bg-white/15">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {dark ? <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5L20 20M20 4l-1.5 1.5M5.5 18.5L4 20" /> : <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />}
          </svg>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="cursor-pointer rounded px-2 py-0.5 outline-none hover:bg-white/15">{time}</DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="z-[999999] bg-black/70 backdrop-blur-2xl border-white/10 text-white rounded-xl p-1">
            <Calendar mode="single" selected={new Date()} className="bg-transparent text-white" />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
