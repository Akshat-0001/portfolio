import { useEffect, useRef } from "react";
import "./data.js";
import "./brain.js";
import "./icons.js";
import "./apps.js";
import "./pf.css";
import Music from "./MusicApp";
import { useAppStore } from "../store/Appstore";

const { PROFILE, Apps, icon } = globalThis;
// Project photos: any file in ./shots named <project id>-<n>. A drawn "-cover"
// is used only while a project has no real picture.
const shotFiles = import.meta.glob("./shots/*.{png,jpg,jpeg,webp,svg}", { eager: true, query: "?url", import: "default" });
globalThis.shotsFor = (id) => {
  const mine = Object.keys(shotFiles)
    .filter((path) => new RegExp(`/${id}-(\\d+|cover)\\.\\w+$`).test(path))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((path) => ({ src: shotFiles[path], cover: /-cover\.\w+$/.test(path) }));
  const real = mine.filter((shot) => !shot.cover);
  return real.length ? real : mine;
};

export { PROFILE };

export const art = (name) => {
  if (["teamfinder", "weighbridge", "weighbridge-mobile"].includes(name)) return "/assets/icons/" + name + ".png";
  const svg = icon(name);
  return "data:image/svg+xml," + encodeURIComponent(svg.includes("xmlns") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
};

const app = (key, id, image, w, h) => ({ key, id, label: id, icon: image, w, h });
export const MAIN = [
  app("about", "About Me", art("about"), 760, 560),
  app("projects", "Projects", art("projects"), 860, 580),
  app("experience", "Experience", art("experience"), 780, 560),
  app("ask", "Ask Me", art("ask"), 480, 640),
  app("resume", "Resume", art("resume"), 720, 700),
  app("music", "Music", art("music"), 760, 560),
  app("terminal", "Terminal", art("terminal"), 660, 440),
  app("contact", "Contact", art("contact"), 600, 520),
];
export const PROJECTS = PROFILE.projects.map((p) => app("p:" + p.id, p.name, art(p.id), 780, 640));

export function openPortfolio(key) {
  const found = [...MAIN, ...PROJECTS].find((a) => a.key === key);
  if (globalThis.phoneOpen) {
    if (!found && key !== "photos") return false;
    globalThis.phoneOpen(key);
    return true;
  }
  if (!found) return false;
  const s = useAppStore.getState();
  const win = s.windows.find((w) => w.appId === found.id);
  if (!win) s.openApp(found.id, <PortfolioApp app={found.key} w={found.w} h={found.h} />);
  else if (win.minimized) s.restoreApp(win.id);
  else s.focusApp(win.id);
  return true;
}
globalThis.OS = { open: openPortfolio };

export const onOpenClick = (e) => {
  const target = e.target.closest("[data-open]");
  if (target) openPortfolio(target.dataset.open);
};

export function PortfolioApp({ app: key }) {
  const host = useRef(null);
  useEffect(() => {
    if (key === "music") return;
    const body = document.createElement("div");
    body.className = "body";
    host.current.appendChild(body);
    const cleanup = Apps[key]().render(body);
    return () => { cleanup?.(); body.remove(); };
  }, [key]);
  if (key === "music") return <Music />;
  return <div ref={host} onClick={onOpenClick} className="pf no-drag flex-1 min-h-0" />;
}
