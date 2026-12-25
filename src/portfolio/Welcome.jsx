// What a visitor sees: welcome cards, "about me" widgets and a dock tour.
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { art, MAIN, PROJECTS, PROFILE, openPortfolio } from "./registry";

const ease = [0.32, 0.72, 0, 1];
const tile = "relative cursor-pointer overflow-hidden rounded-2xl border border-black/10 bg-black/[0.03] text-left shadow-sm transition-transform hover:scale-[1.02] dark:border-white/10 dark:bg-white/[0.05]";
const stop = (e) => e.stopPropagation();
const primary = "cursor-pointer rounded-full bg-[#007aff] px-5 py-2 text-[13.5px] font-semibold text-white hover:brightness-110";
const quiet = "cursor-pointer rounded-full px-4 py-2 text-[13.5px] font-medium text-gray-500 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/10";
const row = "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-black/10 bg-black/[0.03] px-4 py-2.5 text-left hover:bg-[#007aff]/10 dark:border-white/10 dark:bg-white/[0.05]";

// Opens Ask Me and presses its own suggestion button once the window has rendered.
function ask(question, tries = 40) {
  openPortfolio("ask");
  if (!question) return;
  const button = [...document.querySelectorAll(".chat .suggest button")].find((b) => b.textContent === question);
  if (button) button.click();
  else if (tries) setTimeout(() => ask(question, tries - 1), 100);
}

// once per page load: every refresh shows the welcome again, unlocking the screen does not
let welcomed = false;

const chess = () => PROFILE.hobbies.chess;
const perDay = () => (chess().games / chess().days).toFixed(1);

function Widgets() {
  const job = PROFILE.experience[0];
  const card = "pointer-events-auto w-40 cursor-pointer rounded-2xl border border-white/20 bg-white/15 p-3 text-left text-white shadow-lg backdrop-blur-2xl hover:bg-white/25";
  return (
    <motion.div drag dragMomentum={false} onClick={stop} className="absolute left-4 top-[216px] z-0 hidden flex-col gap-3 md:flex">
      <button className={card} onClick={() => openPortfolio("about")}>
        <img src="/assets/photo.jpg" alt="" draggable={false} className="size-11 rounded-full object-cover object-[50%_25%]" />
        <span className="mt-2 block text-[13px] font-semibold">{PROFILE.name}</span>
        <span className="block text-[11px] leading-snug text-white/80">{PROFILE.role}</span>
      </button>
      <button className={card} onClick={() => openPortfolio("experience")}>
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#7ee2a8]">Now</span>
        <span className="block text-[13px] font-semibold">{job.org}</span>
        <span className="block text-[11px] text-white/80">{job.title}</span>
      </button>
      <button className={card} onClick={() => openPortfolio("about")}>
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#ffd479]">♞ Chess</span>
        <span className="block text-[22px] font-bold leading-tight">{chess().games.toLocaleString("en-US")}</span>
        <span className="block text-[11px] leading-snug text-white/80">games in a year, {perDay()} a day</span>
      </button>
    </motion.div>
  );
}

function Cards({ onClose, onTour }) {
  const [page, setPage] = useState(0);
  useEffect(() => {
    const key = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  const then = (action) => () => { onClose(); action(); };

  const pages = [
    <div className="flex flex-col items-center text-center">
      <img src="/assets/photo.jpg" alt="Akshat Shukla" className="size-28 rounded-full object-cover object-[50%_25%] shadow-xl" />
      <h2 className="mt-4 text-[30px] font-bold tracking-tight">Hi, I'm Akshat</h2>
      <p className="text-[13.5px] font-medium text-[#007aff]">{PROFILE.role}</p>
      <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-gray-600 dark:text-white/70">{PROFILE.pitch}</p>
    </div>,
    <div className="text-center">
      <img src={art("ask")} alt="" className="mx-auto size-20" />
      <h2 className="mt-3 text-[22px] font-bold">Ask my AI about me</h2>
      <p className="mb-4 mt-1 text-[13px] text-gray-600 dark:text-white/70">Ask it anything about Akshat. Try one:</p>
      <div className="space-y-2">
        {["Why should we hire you?", "Tell me about yourself", "What's your tech stack?"].map((q) => (
          <button key={q} className={row} onClick={then(() => ask(q))}>
            <span className="text-[13.5px] font-medium">{q}</span>
            <span className="ml-auto text-gray-400">›</span>
          </button>
        ))}
      </div>
    </div>,
    <div>
      <h2 className="mb-4 text-center text-[22px] font-bold">Start with these</h2>
      <div className="grid grid-cols-2 gap-3">
        {PROJECTS.slice(0, 3).map((p, i) => {
          const id = p.key.slice(2);
          const [tag, hook] = globalThis.HOOKS[id];
          return (
            <button key={p.key} className={`${tile} ${i === 0 ? "col-span-2" : ""}`} onClick={then(() => openPortfolio(p.key))}>
              <span className={`relative block ${i === 0 ? "h-36" : "h-24"}`} dangerouslySetInnerHTML={{ __html: globalThis.coverFor(id) }} />
              <span className="absolute left-2 top-2 z-10 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-gray-900">{tag}</span>
              <span className="block px-3 py-2">
                <b className="block truncate text-[13px]">{p.label}</b>
                {i === 0 && <span className="block text-[11.5px] text-gray-500 dark:text-white/55">{hook}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>,
    <div className="flex min-h-[320px] flex-col items-center text-center">
      <h2 className="text-[24px] font-bold tracking-tight">Let me show you around</h2>
      <TourPreview />
      <button autoFocus onClick={then(onTour)} className="w-full cursor-pointer rounded-full bg-[#007aff] py-3 text-[15px] font-semibold text-white shadow-lg shadow-[#007aff]/30 transition hover:brightness-110 active:scale-[0.98]">
        Take the tour
      </button>
      <div className="mt-2.5 grid w-full grid-cols-2 gap-2.5">
        <button className="cursor-pointer rounded-full border border-black/10 bg-black/[0.03] py-2.5 text-[13.5px] font-medium text-gray-700 transition hover:bg-black/[0.07] dark:border-white/15 dark:bg-white/[0.06] dark:text-white/80 dark:hover:bg-white/10" onClick={then(() => window.dispatchEvent(new Event("pf_quick")))}>Recruiter view</button>
        <button className="cursor-pointer rounded-full border border-black/10 bg-black/[0.03] py-2.5 text-[13.5px] font-medium text-gray-700 transition hover:bg-black/[0.07] dark:border-white/15 dark:bg-white/[0.06] dark:text-white/80 dark:hover:bg-white/10" onClick={then(() => openPortfolio("projects"))}>See projects</button>
      </div>
    </div>,
  ];
  const last = page === pages.length - 1;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={stop}
      className="fixed inset-0 z-[1000000] grid place-items-center bg-black/35 p-4 backdrop-blur-md">
      <motion.div role="dialog" aria-modal="true" aria-label="Welcome" initial={{ y: 24, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: 0.97 }} transition={{ duration: 0.5, ease }}
        className="flex max-h-full w-full max-w-md flex-col overflow-y-auto overflow-x-hidden rounded-3xl border border-black/10 bg-white p-7 text-gray-900 shadow-2xl dark:border-white/10 dark:bg-[#1e1e1e] dark:text-white">
        <div className="min-h-[320px]">
          <motion.div key={page} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease }}>{pages[page]}</motion.div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <button className={`${quiet} ${last ? "invisible" : ""}`} onClick={() => setPage(pages.length - 1)}>Skip</button>
          <div className="flex gap-1.5">
            {pages.map((_, i) => (
              <button key={i} aria-label={`Page ${i + 1}`} onClick={() => setPage(i)} className={`h-2 cursor-pointer rounded-full transition-all ${i === page ? "w-5 bg-[#007aff]" : "w-2 bg-gray-400/50"}`} />
            ))}
          </div>
          <button autoFocus className={`${primary} ${last ? "invisible" : ""}`} onClick={() => setPage(page + 1)}>Continue</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const dockItem = (key) => `[data-dock="${MAIN.find((a) => a.key === key).id}"]`;
const STEPS = () => [
  [dockItem("projects"), "Projects", "Everything I've built, with screenshots."],
  [dockItem("about"), "About Me", "My skills, education, awards and hobbies."],
  [dockItem("ask"), "Ask Me", "Ask a question about me and get an answer."],
  [dockItem("resume"), "Resume", "Read it here or download it."],
  ['[data-dock="Settings"]', "Settings", "Light or dark, wallpaper, sound and the dock."],
  ['[aria-label="Akshat menu"]', "That's it", "Replay this tour or the welcome from this menu any time."],
];

// A little dock that plays the tour: the spotlight hops from app to app.
const PREVIEW = [["projects", "Projects"], ["about", "About Me"], ["ask", "Ask Me"], ["resume", "Resume"]];

function TourPreview() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setAt((i) => (i + 1) % PREVIEW.length), 1300);
    return () => clearInterval(timer);
  }, []);
  return (
    <div aria-hidden="true" className="relative my-6 flex w-full flex-1 items-end justify-center overflow-hidden rounded-2xl bg-cover bg-center pb-4 pt-12" style={{ backgroundImage: "linear-gradient(160deg,#9cc7ee,#2f6fd6 55%,#0b2a86)", minHeight: 148 }}>
      <div className="flex gap-2.5 rounded-2xl border border-white/30 bg-white/25 p-2 backdrop-blur-md">
        {PREVIEW.map(([key, label], i) => (
          <motion.span key={key} className="relative block" animate={{ y: i === at ? -10 : 0, scale: i === at ? 1.18 : 1, opacity: i === at ? 1 : 0.55 }} transition={{ type: "spring", stiffness: 320, damping: 22 }}>
            <img src={art(key)} alt="" className="size-11" />
            {i === at && (
              <motion.span layoutId="tour-tip" transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-2.5 py-1 text-[11.5px] font-semibold text-gray-900 shadow-lg">
                {label}
              </motion.span>
            )}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function Tour({ onClose }) {
  const [steps] = useState(STEPS);
  const [step, setStep] = useState(0);
  const [box, setBox] = useState(null);
  const [selector, title, text] = steps[step];
  const last = step === steps.length - 1;

  useEffect(() => {
    const measure = () => {
      const el = document.querySelector(selector);
      if (!el) return;
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      setBox(el.getBoundingClientRect());
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [selector]);

  useEffect(() => {
    const key = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  if (!box) return null;
  const fit = (gap) => Math.max(8, Math.min(gap, window.innerHeight - 180));
  const below = box.top < window.innerHeight / 2;
  const left = Math.max(12, Math.min(box.left + box.width / 2 - 140, window.innerWidth - 292));
  return (
    <div className="fixed inset-0 z-[1000000]" onClick={stop}>
      <motion.div aria-hidden="true" className="absolute rounded-2xl ring-2 ring-white shadow-[0_0_0_200vmax_rgba(0,0,0,0.6)]"
        initial={false} animate={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 }} transition={{ duration: 0.45, ease }} />
      <motion.div role="dialog" aria-label="Tour" initial={false} animate={{ left }} transition={{ duration: 0.45, ease }}
        // kept on screen even when the window is very short
        style={below ? { top: fit(box.bottom + 18) } : { bottom: fit(window.innerHeight - box.top + 18) }}
        className="absolute w-[280px] rounded-2xl bg-white p-4 text-gray-900 shadow-2xl dark:bg-[#2a2a2e] dark:text-white">
        <p className="text-[11px] font-semibold text-gray-400">{step + 1} of {steps.length}</p>
        <b className="text-[15px]">{title}</b>
        <p className="mt-1 text-[12.5px] leading-snug text-gray-600 dark:text-white/70">{text}</p>
        <div className="mt-3 flex justify-between">
          <button className={quiet} onClick={onClose}>{last ? "" : "Skip"}</button>
          <button key={step} autoFocus className={primary} onClick={() => (last ? onClose() : setStep(step + 1))}>{last ? "Done" : "Next"}</button>
        </div>
      </motion.div>
    </div>
  );
}

export default function Welcome() {
  const [view, setView] = useState(() => (welcomed || location.hash === "#quick" ? null : "cards"));
  useEffect(() => {
    const cards = () => setView("cards");
    const tour = () => setView("tour");
    window.addEventListener("pf_welcome", cards);
    window.addEventListener("pf_tour", tour);
    return () => {
      window.removeEventListener("pf_welcome", cards);
      window.removeEventListener("pf_tour", tour);
    };
  }, []);
  const close = React.useCallback(() => { welcomed = true; setView(null); }, []);

  return (
    <>
      <Widgets />
      {createPortal(
        <>
          <AnimatePresence>{view === "cards" && <Cards onClose={close} onTour={() => setView("tour")} />}</AnimatePresence>
          {view === "tour" && <Tour onClose={close} />}
        </>,
        document.body,
      )}
    </>
  );
}
