import React, { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Calendar } from "./ui/calendar";
import { useAppStore } from "../store/Appstore";
import { art, openPortfolio, PROFILE, PROJECTS } from "../portfolio/registry";

// macOS Style Apple Logo
const AppleLogo = () => (
  <svg width="14" height="17" viewBox="0 0 170 170" fill="currentColor">
    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.197-2.12-9.973-3.17-14.34-3.17-4.58 0-9.492 1.05-14.746 3.17-5.262 2.13-9.501 3.24-12.742 3.35-4.929 0.21-9.842-1.96-14.746-6.52-3.13-2.73-7.045-7.41-11.735-14.04-5.032-7.08-9.169-15.29-12.41-24.65-3.471-10.11-5.211-19.9-5.211-29.378 0-10.857 2.346-20.221 7.045-28.068 3.693-6.303 8.606-11.275 14.755-14.925s12.793-5.51 19.948-5.629c3.915 0 9.049 1.211 15.429 3.591 6.362 2.388 10.447 3.599 12.238 3.599 1.339 0 5.877-1.416 13.57-4.239 7.275-2.618 13.415-3.702 18.445-3.275 13.63 1.1 23.87 6.473 30.68 16.153-12.19 7.386-18.22 17.731-18.1 31.002 0.11 10.337 3.86 18.939 11.23 25.769 3.34 3.17 7.07 5.62 11.22 7.36-0.9 2.61-1.85 5.11-2.86 7.51zM119.11 7.24c0 8.102-2.96 15.667-8.86 22.669-7.12 8.324-15.732 13.134-25.071 12.375-0.119-0.972-0.188-1.995-0.188-3.07 0-7.778 3.386-16.102 9.399-22.908 3.002-3.446 6.82-6.311 11.45-8.597 4.62-2.252 8.99-3.497 13.1-3.71 0.12 1.083 0.17 2.166 0.17 3.241z"/>
  </svg>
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
        <Menu dark={dark} label="Apple menu" trigger={<AppleLogo />} items={[["About Me", open("about")], resume, null, ["Take the Tour", () => window.dispatchEvent(new Event("pf_tour"))], ["Replay Welcome", () => window.dispatchEvent(new Event("pf_welcome"))], null, ["Lock Screen", () => setStage("lock")], ["Restart…", () => setStage("restart")]]} />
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
