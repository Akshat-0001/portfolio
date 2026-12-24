// Notification Centre and the banner that drops in after unlocking. Every line is a fact from data.js.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { art, PROFILE } from "../portfolio/registry";
import { OPEN, SLIDE, animate, drag } from "./motion";

const chess = PROFILE.hobbies.chess;
export const NOTES = [
  { id: "play", open: "p:teamfinder", icon: art("teamfinder"), app: "TeamFinder", title: "Live on Google Play", text: "My app for finding hackathon teammates." },
  { id: "ask", open: "ask", icon: art("ask"), app: "Ask Me", title: "Got a question about me?", text: "Ask the AI, in English or Hinglish." },
  { id: "wb", open: "p:weighbridge", icon: art("weighbridge"), app: "Weighbridge", title: "20+ releases shipped", text: "Running at stone crusher sites." },
  { id: "odts", open: "p:odts", icon: art("odts"), app: "Dispatch", title: "Migration done", text: "Left AWS with no password resets." },
  { id: "ieee", open: "about", icon: art("about"), app: "Awards", title: "IEEE publication", text: "INCET 2025, on AI bias mitigation." },
  { id: "chess", open: "about", icon: art("about"), app: "Chess", title: `${chess.games.toLocaleString("en-US")} games in a year`, text: `About ${(chess.games / chess.days).toFixed(1)} a day.` },
];

// Swipe a card sideways to clear it; tap it to open what it talks about.
function Note({ note, delay, onOpen, onClear }) {
  const moved = useRef(false);
  const swipe = (e) => {
    const node = e.currentTarget;
    moved.current = false;
    drag(e, {
      move: (dx, dy) => {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) moved.current = true;
        if (moved.current) node.style.transform = `translateX(${dx}px)`;
      },
      end: (dx, dy, vx, vy, cancelled) => {
        const from = node.style.transform;
        node.style.transform = "";
        if (!from) return;
        if (!cancelled && (Math.abs(dx) > innerWidth * 0.35 || Math.abs(vx) > 0.6)) {
          animate(node, [{ transform: from, opacity: 1 }, { transform: `translateX(${Math.sign(dx) * 110}vw)`, opacity: 0 }], SLIDE, { fill: "forwards" }).onfinish = () => onClear(note.id);
        } else animate(node, [{ transform: from }, { transform: "translateX(0px)" }], OPEN);
      },
    });
  };
  return (
    <button className="ph-note" style={{ animationDelay: `${delay}s` }} onPointerDown={swipe} onClick={() => !moved.current && onOpen(note.open)}>
      <img src={note.icon} alt="" draggable={false} />
      <span><small>{note.app}</small><b>{note.title}</b>{note.text}</span>
    </button>
  );
}

export function NotificationCentre({ wallpaper, cleared, onClear, onOpen, onClose, date, time }) {
  const sheet = useRef(null);
  const list = useRef(null);
  const closing = useRef(false);
  const dragged = useRef(false);
  const close = (then = onClose, from = "translateY(0px)") => {
    if (closing.current) return;
    closing.current = true;
    sheet.current.style.pointerEvents = "none";
    animate(sheet.current, [{ transform: from }, { transform: "translateY(-100%)" }], SLIDE, { fill: "forwards" }).onfinish = then;
  };
  useEffect(() => {
    animate(sheet.current, [{ transform: "translateY(-100%)" }, { transform: "translateY(0%)" }], SLIDE);
  }, []);
  // only a list too long for the screen keeps vertical swipes to itself
  useLayoutEffect(() => {
    list.current.classList.toggle("scrolls", list.current.scrollHeight > list.current.clientHeight + 1);
  });

  // swipe up from anywhere to close; the sheet follows the finger
  const swipe = (e) => {
    dragged.current = false;
    if (closing.current || e.target.closest(".ph-nc-list.scrolls, .ph-nc-head button")) return;
    const node = sheet.current;
    drag(e, {
      move: (dx, dy) => {
        if (!dragged.current && (Math.abs(dy) < 8 || Math.abs(dx) > Math.abs(dy))) return;
        dragged.current = true;
        node.style.transform = `translateY(${Math.min(0, dy)}px)`;
      },
      end: (dx, dy, vx, vy) => {
        if (!dragged.current) return;
        const from = node.style.transform;
        node.style.transform = "";
        if (dy < -innerHeight * 0.14 || (vy < -0.3 && dy < -30)) close(onClose, from);
        else animate(node, [{ transform: from }, { transform: "translateY(0px)" }], OPEN);
      },
    });
  };

  const left = NOTES.filter((n) => !cleared.includes(n.id));
  return (
    <div ref={sheet} className="ph-nc" style={{ backgroundImage: `linear-gradient(var(--veil),var(--veil2)), url("${wallpaper}")` }}
      onPointerDown={swipe} onClickCapture={(e) => dragged.current && e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && close()}>
      <p className="ph-date">{date}</p>
      <p className="ph-time">{time}</p>
      <div className="ph-nc-head">
        <b>Notification Centre</b>
        {left.length > 0
          ? <button onClick={() => onClear(...left.map((n) => n.id))}>Clear all</button>
          : <button onClick={() => onClear()}>Bring back</button>}
      </div>
      <div ref={list} className="ph-nc-list">
        {left.map((note, i) => <Note key={note.id} note={note} delay={0.05 + i * 0.04} onClear={onClear} onOpen={(key) => close(() => onOpen(key))} />)}
        {!left.length && <p className="ph-empty">You're all caught up</p>}
      </div>
      <button className="ph-close" aria-label="Close Notification Centre" onClick={() => close()}>✕ Close</button>
    </div>
  );
}

export function Banner({ onOpen, onDone }) {
  const node = useRef(null);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    animate(node.current, [{ transform: "translateY(-160%)" }, { transform: "translateY(0%)" }], OPEN);
    const timer = setTimeout(() => setLeaving(true), 6000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (leaving) animate(node.current, [{ transform: "translateY(0%)", opacity: 1 }, { transform: "translateY(-160%)", opacity: 0 }], SLIDE, { fill: "forwards" }).onfinish = onDone;
  }, [leaving]);
  return (
    <button ref={node} className="ph-note ph-banner"
      onPointerDown={(e) => drag(e, { end: (dx, dy) => dy < -20 && setLeaving(true) })}
      onClick={() => { onDone(); onOpen("ask"); }}>
      <img src={art("ask")} alt="" />
      <span><small>Ask Me · now</small><b>Psst… try me</b>Ask why you should hire Akshat.</span>
    </button>
  );
}
