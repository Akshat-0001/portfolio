import { useEffect, useState } from "react";
import Island from "./Island";
import { PROJECTS, openPortfolio, onOpenClick } from "./registry";

export default function Hero() {
  const [quick, setQuick] = useState(location.hash === "#quick");
  useEffect(() => {
    const show = () => setQuick(true);
    window.addEventListener("pf_quick", show);
    return () => window.removeEventListener("pf_quick", show);
  }, []);
  const stop = (e) => e.stopPropagation();
  return (
    <>
      <div className="absolute inset-x-0 top-[20%] text-center text-white pointer-events-none select-none drop-shadow-lg">
        <p style={{ fontSize: "clamp(32px, 5vw, 64px)", textShadow: "0 2px 18px rgba(0,30,80,0.45)" }} className="font-extrabold tracking-tight leading-tight">Hey, I'm Akshat.</p>
        <p className="text-base sm:text-xl font-semibold" style={{ textShadow: "0 1px 8px rgba(0,30,80,0.55)" }}>Welcome to my</p>
        <h1 style={{ fontSize: "clamp(56px, 11vw, 140px)" }} className="font-extrabold tracking-tighter leading-none">portfolio</h1>
        <div className="mt-5 flex flex-wrap justify-center gap-3 pointer-events-auto" onClick={stop}>
          <button onClick={() => openPortfolio("ask")} className="px-5 py-2 rounded-full bg-white text-gray-900 text-sm font-semibold cursor-pointer hover:scale-105 transition-transform">Ask my AI about me</button>
          <button onClick={() => setQuick(true)} className="px-5 py-2 rounded-full bg-white/20 border border-white/40 backdrop-blur-xl text-sm font-semibold cursor-pointer hover:scale-105 transition-transform">30-second recruiter view</button>
        </div>
      </div>
      <div className="absolute right-3 top-11 hidden md:flex flex-col gap-3" onClick={stop}>
        {PROJECTS.slice(0, 5).map((p) => (
          <button key={p.key} onClick={() => openPortfolio(p.key)} className="w-24 flex flex-col items-center gap-1 cursor-pointer text-white text-xs font-medium drop-shadow-md">
            <img src={p.icon} alt="" className="w-14 h-14" draggable={false} />
            {p.label}
          </button>
        ))}
      </div>
      {!quick && <Island />}
      {quick && (
        <div id="quick" className="select-text" style={{ zIndex: 1000000 }}
          onClick={(e) => { e.stopPropagation(); if (e.target.closest("[data-close-quick]")) setQuick(false); else onOpenClick(e); }}
          dangerouslySetInnerHTML={{ __html: globalThis.quickView() }} />
      )}
    </>
  );
}
