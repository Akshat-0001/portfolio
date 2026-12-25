// The opening titles: the name decodes letter by letter, with a colour bar for loading.
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const GLYPHS = "ABCDEFGHJKLMNPRSTUVXYZ0123456789<>/{}[]#*+=";
const WORDS = ["AKSHAT", "SHUKLA"];
const STATUS = ["compiling projects", "waking the AI", "tuning the playlist", "ready"];
const display = { fontFamily: '"Syne", sans-serif', fontWeight: 800 };

export default function BootTitle({ progress }) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setTime(performance.now() - start), 55);
    return () => clearInterval(timer);
  }, []);
  const done = Math.min(100, Math.max(0, progress));
  let n = 0;

  return (
    <div className="flex w-screen select-none flex-col items-center px-4 text-white" role="img" aria-label="Akshat Shukla, portfolio">
      <motion.p aria-hidden="true" initial={{ opacity: 0, letterSpacing: "1.2em" }} animate={{ opacity: 0.6, letterSpacing: "0.5em" }}
        transition={{ duration: 1.1, ease: "easeOut" }} className="mb-3 pl-[0.5em] text-xs font-semibold uppercase sm:text-sm">
        the portfolio of
      </motion.p>

      <div aria-hidden="true" className="flex flex-wrap justify-center gap-x-[0.35em] leading-none" style={{ ...display, fontSize: "clamp(40px, 8vw, 108px)", perspective: 800 }}>
        {WORDS.map((word) => (
          <span key={word} className="flex">
            {[...word].map((letter, i) => {
              const at = n++;
              const settled = time > 650 + at * 130;
              return (
                <motion.span key={i} className="relative inline-block" style={{ transformOrigin: "50% 100%" }}
                  initial={{ opacity: 0, y: -70, rotateX: 100, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.15 + at * 0.07, type: "spring", stiffness: 190, damping: 15 }}>
                  {/* the real letter holds the width, so the scrambling never makes the line jump */}
                  <span style={{ visibility: settled ? "visible" : "hidden" }}>{letter}</span>
                  {!settled && (
                    <span className="absolute inset-0 text-center text-[#7cf5d4]">{GLYPHS[(at * 7 + Math.floor(time / 55) * 11) % GLYPHS.length]}</span>
                  )}
                </motion.span>
              );
            })}
          </span>
        ))}
      </div>

      <motion.div aria-hidden="true" initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 h-1 w-[min(520px,70vw)] overflow-hidden rounded-full bg-white/15">
        <div className="h-full w-full" style={{ background: "linear-gradient(90deg,#7cf5d4,#4aa8ff 45%,#b27bff 75%,#ff7ac3)", clipPath: `inset(0 ${100 - done}% 0 0)` }} />
      </motion.div>

      <div aria-hidden="true" className="mt-4 flex w-[min(520px,70vw)] justify-between text-[11px] font-medium uppercase tracking-[0.28em] text-white/55" style={{ fontFamily: '"Inter", sans-serif' }}>
        <span>{STATUS[Math.min(STATUS.length - 1, Math.floor(done / 30))]}</span>
        <span className="tabular-nums">{Math.round(done)}%</span>
      </div>
    </div>
  );
}
