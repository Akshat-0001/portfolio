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
      <div className="absolute inset-x-0 top-[24%] px-4 text-center text-white pointer-events-none select-none">
        <p className="text-lg sm:text-2xl font-medium text-white/90" style={{ textShadow: "0 1px 12px rgba(0,30,80,0.5)" }}>Hey, I'm</p>
        <h1 style={{ fontSize: "clamp(44px, min(8vw, 14vh), 112px)", letterSpacing: "-0.045em", textShadow: "0 8px 40px rgba(0,30,80,0.35)" }} className="font-bold leading-[1.05]">Akshat Shukla</h1>
        <p className="mt-3 text-base sm:text-xl font-medium text-white/95" style={{ textShadow: "0 1px 10px rgba(0,30,80,0.6)" }}>I build agentic AI and full-stack apps, from idea to production.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 pointer-events-auto" onClick={stop}>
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
          onClick={(e) => {
            e.stopPropagation();
            if (e.target.closest("[data-close-quick], [data-open]")) globalThis.closeQuick(e.currentTarget, () => { setQuick(false); onOpenClick(e); });
          }}
          dangerouslySetInnerHTML={{ __html: globalThis.quickView() }} />
      )}
    </>
  );
}
