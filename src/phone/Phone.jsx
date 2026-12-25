// The phone version: an iOS 27-style lock screen, home screen and Control Center around
// the same apps the desktop uses. Plain CSS animation only, so phones download less.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { OPEN, CLOSE, SLIDE, animate, drag } from "./motion";
import { art, MAIN, PROJECTS, PROFILE, PortfolioApp, onOpenClick } from "../portfolio/registry";
import Island from "../portfolio/Island";
import { normalizeWallpaperPath } from "../constants/wallpapers";
import PhoneSettings from "./Settings";
import { NotificationCentre, Banner, NOTES } from "./Notifications";
import ControlCenter from "./ControlCenter";
import "./phone.css";

const tile = (from, to, glyph, size = 30) =>
  "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient><rect width="64" height="64" rx="15" fill="url(#g)"/><text x="32" y="${32 + size * 0.36}" text-anchor="middle" font-family="-apple-system,Arial" font-weight="700" font-size="${size}" fill="#fff">${glyph}</text></svg>`);

const main = (key) => MAIN.find((a) => a.key === key);
const PHOTOS = { key: "photos", label: "Photos", icon: art("wallpapers") };
const SETTINGS = { key: "settings", label: "Settings", icon: art("settings") };
const HIRE = { key: "quick", label: "Hire Me", icon: tile("#34d399", "#0f9d58", "✓", 36) };
const HOME = [
  main("about"), main("experience"), PHOTOS, SETTINGS, main("music"), main("terminal"), HIRE,
  { key: "github", label: "GitHub", icon: art("github"), href: PROFILE.links.github },
  { key: "linkedin", label: "LinkedIn", icon: art("linkedin"), href: PROFILE.links.linkedin },
];
const DOCK = [main("ask"), main("projects"), main("resume"), main("contact")];
const SHORT = { weighbridge: "Weighbridge", "weighbridge-mobile": "WB Mobile", odts: "Dispatch", "license-portal": "Licences" };
const WORK = PROJECTS.map((p) => ({ ...p, label: SHORT[p.key.slice(2)] || p.label }));
const EVERY = [...MAIN, ...PROJECTS, PHOTOS, SETTINGS];

const clock = (date) => date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/, "");

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function Icon({ item, onOpen, named = true }) {
  const inner = (
    <>
      <img src={item.icon} alt="" draggable={false} />
      {named && <span>{item.label}</span>}
    </>
  );
  return item.href
    ? <a className="ph-icon" href={item.href} target="_blank" rel="noopener" aria-label={item.label}>{inner}</a>
    : <button className="ph-icon" aria-label={item.label} onClick={(e) => onOpen(item.key, e.currentTarget.querySelector("img"))}>{inner}</button>;
}

function Lock({ wallpaper, now, onStart, onUnlock }) {
  const screen = useRef(null);
  const content = useRef(null);
  const left = useRef(false);
  const dragged = useRef(false);

  const leave = (then) => {
    if (left.current) return;
    left.current = true;
    onStart();
    const node = screen.current;
    node.style.pointerEvents = "none";
    const from = node.style.transform || "translateY(0px)";
    animate(node, [{ transform: from }, { transform: "translateY(-102%)" }], SLIDE, { fill: "forwards" });
    setTimeout(() => onUnlock(then), SLIDE.duration * 0.7);
  };

  // swipe up from anywhere, notifications included
  const swipe = (e) => {
    dragged.current = false;
    const set = (y) => {
      screen.current.style.transform = y ? `translateY(${y}px)` : "";
      content.current.style.opacity = y ? Math.max(0, 1 + y / (innerHeight * 0.45)) : "";
      content.current.style.transform = y ? `scale(${Math.max(0.9, 1 + y / (innerHeight * 4))})` : "";
    };
    drag(e, {
      move: (dx, dy) => { if (Math.abs(dy) > 8) dragged.current = true; if (dragged.current) set(Math.min(0, dy)); },
      end: (dx, dy, vx, vy) => {
        if (dy < -innerHeight * 0.16 || (vy < -0.35 && dy < -20)) return leave();
        const from = screen.current.style.transform;
        set(0);
        if (from) animate(screen.current, [{ transform: from }, { transform: "translateY(0px)" }], OPEN);
      },
    });
  };
  const tap = (then) => () => !dragged.current && leave(then);

  const notes = [
    [main("about").icon, "Welcome", `Hey, I'm Akshat. ${PROFILE.pitch}`, "about"],
    [main("ask").icon, "Ask Me", "Ask my AI anything about me. Try it.", "ask"],
    [HIRE.icon, "Hiring?", "Everything on one page, with my resume.", "quick"],
  ];
  return (
    <div ref={screen} className="ph-lock" style={{ backgroundImage: `url("${wallpaper}")` }} onPointerDown={swipe}>
      <div ref={content} className="ph-lock-in">
        <p className="ph-date">{now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <p className="ph-time">{clock(now)}</p>
        <div className="ph-notes">
          {notes.map(([image, title, text, key], i) => (
            <button key={key} className="ph-note" style={{ animationDelay: `${0.25 + i * 0.12}s` }} onClick={tap(key)}>
              <img src={image} alt="" draggable={false} />
              <span><b>{title}</b>{text}</span>
            </button>
          ))}
        </div>
        <button className="ph-swipe" onClick={tap()}><span>Swipe up to open</span><i /></button>
      </div>
    </div>
  );
}


function Photos() {
  const shots = PROJECTS.flatMap((p) =>
    globalThis.shotsFor(p.key.slice(2)).filter((s) => !s.cover).map((s) => ({ ...s, name: p.label })));
  const view = (shot) => {
    const dialog = document.createElement("dialog");
    dialog.className = "shot-view";
    dialog.append(Object.assign(document.createElement("img"), { src: shot.src, alt: shot.name }));
    dialog.onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  };
  return (
    <div className="ph-photos">
      {shots.map((s) => (
        <button key={s.src} onClick={() => view(s)}><img src={s.src} alt={`${s.name} screenshot`} loading="lazy" /></button>
      ))}
    </div>
  );
}

// transform that squeezes a full-screen panel into a rectangle on screen (origin top left)
const into = (r) => ({ transform: `translate(${r.x}px, ${r.y}px) scale(${r.w / innerWidth}, ${r.h / innerHeight})` });
const full = { transform: "translate(0px, 0px) scale(1, 1)" };

// where an app sits as a card in the switcher
const card = () => ({ x: innerWidth * 0.16, y: innerHeight * 0.17, w: innerWidth * 0.68, h: innerHeight * 0.68 });

// The open apps as cards: scroll sideways, tap to return, flick one up to close it.
function Switcher({ recents, snaps, onPick, onRemove, onClose }) {
  const dragged = useRef(false);
  const chosen = useRef(false);
  const rail = useRef(null);
  // moves each card's face by how far it is from the middle; the card itself stays put for snapping
  const fan = () => {
    const box = rail.current;
    const middle = box.scrollLeft + box.clientWidth / 2;
    for (const node of box.querySelectorAll(".ph-card")) {
      const d = (node.offsetLeft + node.offsetWidth / 2 - middle) / (innerWidth * 0.5);
      const older = Math.max(0, -d);
      node.firstChild.style.translate = `${d > 0 ? Math.min(1, d) * innerWidth * 0.3 : older * innerWidth * 0.14}px 0`;
      node.firstChild.style.scale = String(1 - Math.min(2, older) * 0.07);
    }
  };
  useLayoutEffect(() => { rail.current.scrollLeft = rail.current.scrollWidth; fan(); }, []);
  useLayoutEffect(fan, [recents]);
  const swipe = (key) => (e) => {
    const node = e.currentTarget;
    dragged.current = false;
    drag(e, {
      move: (dx, dy) => {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) dragged.current = true;
        if (dragged.current) node.style.transform = `translateY(${Math.min(0, dy)}px)`;
      },
      end: (dx, dy, vx, vy, cancelled) => {
        const from = node.style.transform;
        node.style.transform = "";
        if (!from || cancelled) return;
        if (dy < -innerHeight * 0.18 || (vy < -0.5 && dy < -30)) {
          animate(node, [{ transform: from, opacity: 1 }, { transform: "translateY(-110vh)", opacity: 0 }], SLIDE, { fill: "forwards" }).onfinish = () => onRemove(key);
        } else animate(node, [{ transform: from }, { transform: "translateY(0px)" }], OPEN);
      },
    });
  };
  const pick = (key) => (e) => {
    if (dragged.current || chosen.current) return;
    chosen.current = true;
    const shot = e.currentTarget.querySelector(".ph-shot");
    e.currentTarget.firstChild.style.scale = "1";
    const r = shot.getBoundingClientRect();
    animate(shot, [
      { transform: "translate(0px, 0px) scale(1, 1)" },
      { transform: `translate(${-r.left}px, ${-r.top}px) scale(${innerWidth / r.width}, ${innerHeight / r.height})` },
    ], SLIDE, { fill: "forwards" });
    e.currentTarget.classList.add("picked");
    setTimeout(() => onPick(key), SLIDE.duration * 0.75);
  };
  return (
    <div className="ph-switch" onClick={(e) => (e.target === e.currentTarget || e.target.classList.contains("ph-cards")) && onClose()}>
      <div className="ph-cards" ref={rail} onScroll={fan}>
        {[...recents].reverse().map((key, i) => {
          const item = EVERY.find((a) => a.key === key);
          return (
            <div key={key} className="ph-card" style={{ animationDelay: `${(recents.length - 1 - i) * 0.05}s` }} role="button" tabIndex={0}
              aria-label={`Return to ${item.label}`} onPointerDown={swipe(key)} onClick={pick(key)}>
              <div className="ph-face">
              <div className="ph-card-head"><img src={item.icon} alt="" /><b>{item.label}</b></div>
              <div className="ph-shot" style={{ width: card().w, height: card().h }}>
                <section className="ph-app" inert style={{ width: innerWidth, height: innerHeight }}>
                  <header><span>‹ Home</span><b>{item.label}</b></header>
                  <div className="ph-clone" ref={(box) => { if (box && !box.firstChild && snaps.get(key)) box.append(snaps.get(key).cloneNode(true)); }} />
                </section>
              </div>
              </div>
            </div>
          );
        })}
        {!recents.length && <p className="ph-empty">No recent apps</p>}
      </div>
    </div>
  );
}

function Screen({ entry, level, under, custom, onBack, onHome, onGone, onSwitch, onSnap }) {
  const panel = useRef(null);
  const cover = useRef(null);
  const item = EVERY.find((a) => a.key === entry.key);
  const origin = entry.to || entry.from;

  useLayoutEffect(() => {
    if (entry.closing || entry.still) return;
    const running = [entry.from
      ? animate(panel.current, [into(entry.from), full], OPEN)
      : animate(panel.current, [{ transform: "translateX(100%)" }, { transform: "translateX(0%)" }], SLIDE)];
    // the icon itself is what starts growing, then it melts into the app
    if (entry.from) running.push(animate(cover.current, [{ opacity: 1 }, { opacity: 0, offset: 0.3 }, { opacity: 0 }], OPEN, { easing: "linear" }));
    return () => running.forEach((a) => a.cancel());
  }, [entry.closing, entry.from]);

  useLayoutEffect(() => {
    if (!entry.closing) return;
    const node = panel.current;
    const now = getComputedStyle(node);
    // start from wherever it is: mid-open, or under the finger
    const here = { transform: now.transform === "none" ? full.transform : now.transform };
    node.getAnimations().forEach((a) => a.cancel());
    node.style.transform = "";
    let motion = SLIDE;
    if (origin) {
      motion = CLOSE;
      animate(node, [{ ...here, opacity: 1 }, { opacity: 1, offset: 0.7 }, { ...into(origin), opacity: 0 }], motion, { fill: "forwards" });
      animate(cover.current, [{ opacity: 0 }, { opacity: 0, offset: 0.08 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], motion, { easing: "linear", fill: "forwards" });
    } else {
      animate(node, [{ transform: here.transform }, { transform: "translateX(100%)" }], motion, { fill: "forwards" });
    }
    const timer = setTimeout(() => { onSnap(entry.key, node); onGone(entry.id); }, motion.duration);
    return () => clearTimeout(timer);
  }, [entry.closing]);

  // Swipe up on the bar: the app shrinks under the finger and flies home if flicked.
  const swipe = (e) => {
    const node = panel.current, shell = node.parentElement;
    node.getAnimations().forEach((a) => a.cancel());
    drag(e, {
      move: (dx, dy) => {
        const up = Math.max(0, -dy);
        const s = Math.max(0.35, 1 - (up / innerHeight) * 0.9);
        node.style.transform = `translate(${(innerWidth * (1 - s)) / 2 + dx * 0.8}px, ${(innerHeight * (1 - s)) / 2 - up * 0.22}px) scale(${s}, ${s})`;
        shell.classList.toggle("peek", up > 12);
      },
      end: (dx, dy, vx, vy) => {
        shell.classList.remove("peek");
        // a quick flick goes home; a slower swipe, or a pause, shows the open apps
        if ((vy < -0.75 && dy < -30) || Math.abs(dy) + Math.abs(dx) < 6) return onHome();
        const from = { transform: node.style.transform || full.transform };
        node.style.transform = "";
        if (dy < -50) {
          const to = animate(node, [from, into(card())], SLIDE, { fill: "forwards" });
          return setTimeout(() => { onSnap(entry.key, node); onSwitch(); to.cancel(); }, SLIDE.duration * 0.8);
        }
        animate(node, [from, full], OPEN);
      },
    });
  };

  return (
    <section ref={panel} aria-label={item.label} style={{ zIndex: 20 + level }}
      className={`ph-app ${under ? "under" : ""} ${entry.closing ? "closing" : ""}`}>
      <header>
        <button onClick={level ? onBack : onHome}>‹ {level ? "Back" : "Home"}</button>
        <b>{item.label}</b>
      </header>
      {custom || <PortfolioApp app={entry.key} />}
      <button className="ph-bar" aria-label="Go to home screen" onPointerDown={swipe} onKeyDown={(e) => e.key === "Enter" && onHome()}><i /></button>
      <img ref={cover} className="ph-cover" src={(entry.icon || item.icon)} alt="" />
    </section>
  );
}

export default function Phone() {
  const now = useNow();
  const [locked, setLocked] = useState(location.hash !== "#quick");
  const [quick, setQuick] = useState(location.hash === "#quick");
  const [center, setCenter] = useState(false);
  const [stack, setStack] = useState([]);
  const [page, setPage] = useState(0);
  const [wallpaper, setWallpaper] = useState(() => normalizeWallpaperPath(localStorage.getItem("desktop_wallpaper")));
  const [entering, setEntering] = useState(false);
  const depth = useRef(0);
  const front = useRef(null); // the app in front
  const serial = useRef(0);
  const [recents, setRecents] = useState([]);
  const [switcher, setSwitcher] = useState(false);
  const snaps = useRef(new Map());
  const pending = useRef(null);
  const [brightness, setBrightness] = useState(1);
  const [shade, setShade] = useState(false); // Notification Centre
  const [cleared, setCleared] = useState([]);
  const [banner, setBanner] = useState(false);
  const greeted = useRef(false);
  const stay = useRef(false); // closing an app from the switcher leaves the switcher up
  // a copy of the app's screen, for its card
  const snap = useCallback((key, panel) => {
    const copy = panel.querySelector(".pf, .ph-photos, .ph-set, .music")?.cloneNode(true);
    if (!copy) return;
    copy.querySelectorAll("iframe, [id]").forEach((n) => (n.tagName === "IFRAME" ? n.remove() : n.removeAttribute("id")));
    snaps.current.set(key, copy);
  }, []);

  const open = useCallback((key, image, still) => {
    if (key === "quick") return setQuick(true);
    if (!EVERY.some((a) => a.key === key)) return;
    setQuick(false);
    setCenter(false);
    setSwitcher(false);
    setShade(false);
    setBanner(false);
    if (depth.current && key === front.current) return;
    setRecents((r) => [key, ...r.filter((k) => k !== key)].slice(0, 8));
    let from = null;
    if (depth.current === 0) {
      // grows out of what was tapped; anything opened without that grows from the middle
      const box = image?.getBoundingClientRect();
      from = box?.width ? { x: box.left, y: box.top, w: box.width, h: box.height } : { x: innerWidth / 2 - 30, y: innerHeight / 2 - 30, w: 60, h: 60 };
    }
    depth.current += 1;
    history.pushState({ pf: depth.current }, "");
    const entry = { key, from, still, id: ++serial.current };
    setStack((s) => [...s.filter((e) => !e.closing), entry]);
  }, []);

  // The browser's back button and back swipe close apps too, so history drives closing.
  useEffect(() => {
    history.replaceState(null, "");
    const pop = (e) => {
      const keep = Math.min(e.state?.pf || 0, depth.current);
      depth.current = keep;
      // leaving one app from the switcher to open another
      if (pending.current) {
        const next = pending.current;
        pending.current = null;
        setStack([]);
        return open(next, null, true);
      }
      if (!stay.current) setSwitcher(false);
      stay.current = false;
      setStack((s) => s.map((entry, i) => (i >= keep && !entry.closing
        // going straight home, every screen flies back into the first one's icon
        ? { ...entry, closing: true, to: keep ? null : s[0].from, icon: keep ? null : EVERY.find((a) => a.key === s[0].key).icon }
        : entry)));
    };
    window.addEventListener("popstate", pop);
    globalThis.phoneOpen = open;
    return () => { window.removeEventListener("popstate", pop); delete globalThis.phoneOpen; };
  }, [open]);

  const back = () => history.back();
  const gone = useCallback((id) => setStack((s) => s.filter((e) => e.id !== id)), []);
  const live = stack.filter((e) => !e.closing).length;
  const unlocking = () => { setEntering(true); setTimeout(() => setEntering(false), 1400); };
  const goHome = () => depth.current && history.go(-depth.current);
  const openSwitcher = () => { setCenter(false); setSwitcher(true); };
  const topKey = stack.filter((e) => !e.closing).at(-1)?.key;
  front.current = topKey;
  const pickCard = (key) => {
    if (key === topKey) return setSwitcher(false);
    if (!depth.current) return open(key, null, true);
    pending.current = key;
    history.go(-depth.current);
  };
  const removeCard = (key) => {
    snaps.current.delete(key);
    const left = recents.filter((k) => k !== key);
    setRecents(left);
    if (key === topKey && depth.current) { stay.current = true; goHome(); }
    if (!left.length) setSwitcher(false);
  };
  const closeSwitcher = () => { setSwitcher(false); goHome(); };
  // Size the shell to what the browser says is visible. Some Android browsers leave their own
  // bottom toolbar out of that figure and draw it over the page, so room is kept for it.
  const shell = useRef(null);
  useLayoutEffect(() => {
    const view = window.visualViewport;
    const fit = () => {
      if (view && view.scale > 1.01) return; // pinch-zoomed: leave the layout alone
      const height = view ? view.height : innerHeight;
      // if only the top bars are missing from the screen's height, the bottom one is uncounted
      const covered = /Android/i.test(navigator.userAgent) && !document.fullscreenElement && screen.height - innerHeight < 150;
      shell.current.style.height = `${height}px`;
      shell.current.style.top = `${view ? view.offsetTop : 0}px`;
      shell.current.classList.toggle("chin", covered);
    };
    fit();
    const target = view || window;
    target.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    document.addEventListener("fullscreenchange", fit);
    return () => {
      target.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
      document.removeEventListener("fullscreenchange", fit);
    };
  });
  const clearNotes = (...ids) => setCleared((c) => (ids.length ? [...c, ...ids] : []));
  const showNotes = () => { setCenter(false); setBanner(false); setShade(true); };
  const pull = (e) => {
    const left = e.clientX < innerWidth / 2;
    drag(e, { move: (dx, dy) => { if (dy > 18) left ? showNotes() : (setShade(false), setCenter(true)); }, end: () => {} });
  };
  const pickWallpaper = (src) => { localStorage.setItem("desktop_wallpaper", src); setWallpaper(src); };
  const chess = PROFILE.hobbies.chess;
  const job = PROFILE.experience[0];
  const inApp = stack.some((e) => !e.closing);

  return (
    <div ref={shell} className={`ph ${inApp || quick ? "in-app" : ""} ${switcher ? "switching" : ""} ${shade ? "shaded" : ""}`} style={{ "--spring": OPEN.easing }}>
      <div className="ph-wall" style={{ backgroundImage: `url("${wallpaper}")` }} />

      <div className="ph-status" onPointerDown={pull}>
        <button className="ph-clock" aria-label="Notification Centre" onClick={() => (shade ? setShade(false) : showNotes())}>{clock(now)}</button>
        <button aria-label="Control Center" onClick={() => setCenter(true)}>
          <svg width="66" height="14" viewBox="0 0 66 14" fill="currentColor" aria-hidden="true">
            <path d="M0 10h3v4H0zM5 7h3v7H5zM10 4h3v10h-3zM15 1h3v13h-3zM31 13l-3-3.5a4.5 4.5 0 016 0zM24 6.500a10 10 0 0114 0l-2 2.200a7 7 0 00-10 0z" />
            <rect x="43" y="2" width="19" height="10" rx="3" fill="none" stroke="currentColor" opacity=".45" />
            <rect x="45" y="4" width="14" height="6" rx="1.500" />
            <path d="M63.500 5.500v3c2-.5 2-2.500 0-3z" opacity=".45" />
          </svg>
        </button>
      </div>

      <main className={`ph-home ${entering ? "enter" : ""}`} inert={locked || inApp || quick}>
        <div className="ph-pages" onScroll={(e) => setPage(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
          <div className="ph-page">
            <button className="ph-glass ph-widget wide" onClick={() => open("about")}>
              <img src="/assets/photo.jpg" alt="" />
              <span><b>{PROFILE.name}</b><small>{PROFILE.role}</small></span>
            </button>
            <button className="ph-glass ph-widget" onClick={() => open("experience")}>
              <em>Now</em><b>{job.org}</b><small>{job.title}</small>
            </button>
            <button className="ph-glass ph-widget" onClick={() => open("about")}>
              <em className="gold">♞ Chess</em><strong>{chess.games.toLocaleString("en-US")}</strong><small>games in a year</small>
            </button>
            <div className="ph-grid">{HOME.map((item) => <Icon key={item.key} item={item} onOpen={open} />)}</div>
          </div>
          <div className="ph-page">
            <h2 className="ph-title">My work</h2>
            <div className="ph-grid">{WORK.map((item) => <Icon key={item.key} item={item} onOpen={open} />)}</div>
          </div>
        </div>
        <div className="ph-dots" aria-hidden="true"><i className={page ? "" : "on"} /><i className={page ? "on" : ""} /></div>
        <nav className="ph-glass ph-dock">{DOCK.map((item) => <Icon key={item.key} item={item} onOpen={open} named={false} />)}</nav>
      </main>

      {stack.map((entry, i) => <Screen key={entry.id} entry={entry} level={i} under={i < live - 1}
        custom={entry.key === "photos" ? <Photos /> : entry.key === "settings"
          ? <PhoneSettings wallpaper={wallpaper} onWallpaper={pickWallpaper} onRecruiter={() => setQuick(true)} /> : null}
        onBack={back} onHome={goHome} onGone={gone} onSwitch={openSwitcher} onSnap={snap} />)}

      {!inApp && !quick && !locked && (
        <button className="ph-homebar" aria-label="Show open apps" onPointerDown={(e) => drag(e, { end: (dx, dy) => dy < -40 && openSwitcher() })}
          onKeyDown={(e) => e.key === "Enter" && openSwitcher()}><i /></button>
      )}
      {switcher && <Switcher recents={recents} snaps={snaps.current} onPick={pickCard} onRemove={removeCard} onClose={closeSwitcher} />}

      {quick && (
        <div id="quick" className="select-text" style={{ zIndex: 60 }}
          onClick={(e) => {
            if (e.target.closest("[data-close-quick], [data-open]")) globalThis.closeQuick(e.currentTarget, () => { setQuick(false); onOpenClick(e); });
          }}
          dangerouslySetInnerHTML={{ __html: globalThis.quickView().replace("Desktop view", "Close") }} />
      )}
      {center && <ControlCenter wallpaper={wallpaper} brightness={brightness} onBrightness={setBrightness} onClose={() => setCenter(false)} onOpen={open} onRecruiter={() => setQuick(true)}
        onLock={() => { setCenter(false); setShade(false); goHome(); setLocked(true); }} />}
      <div className="ph-dimmer" style={{ opacity: (1 - brightness) * 0.85 }} />
      {locked && <Lock wallpaper={wallpaper} now={now} onStart={unlocking} onUnlock={(then) => {
        setLocked(false);
        if (then) return open(then);
        if (!greeted.current) { greeted.current = true; setTimeout(() => !depth.current && setBanner(true), 1500); }
      }} />}
      {banner && !locked && !quick && <Banner onOpen={open} onDone={() => setBanner(false)} />}
      {shade && <NotificationCentre wallpaper={wallpaper} cleared={cleared} onClear={clearNotes} onClose={() => setShade(false)}
        onOpen={(key) => { setShade(false); open(key); }}
        time={clock(now)} date={now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} />}
      {!quick && <Island />}
    </div>
  );
}
