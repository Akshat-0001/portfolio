import { useState, useEffect, lazy, Suspense } from "react";
import { useAppStore } from "./store/Appstore";

// Phones get their own iOS-style shell; each side downloads only its own code.
const isPhone = matchMedia("(max-width: 767px), (pointer: coarse) and (max-height: 500px)").matches;
document.documentElement.classList.toggle("phone", isPhone);
const Phone = lazy(() => import("./phone/Phone"));
const PowerScreen = lazy(() => import("./layouts/PowerScreen"));
const LockScreen = lazy(() => import("./layouts/LockScreen"));
const Desktop = lazy(() => import("./layouts/DesktopWindow"));

export default function App() {
  const [stage, setStage] = useState(null);
  const isDarkMode = useAppStore((s) => s.isDarkMode);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);
  
  useEffect(() => {
    // returning visitors go straight to the desktop; first visit gets the boot animation
    setStage(localStorage.getItem("booted") ? "desktop" : "restart");
    localStorage.setItem("booted", "1");
  }, []);
  useEffect(() => {
    const disableRightClick = (e) => e.preventDefault();
    document.addEventListener("contextmenu", disableRightClick);

    return () => {
      document.removeEventListener("contextmenu", disableRightClick);
    };
  }, []);
  useEffect(() => {
    const handleLockShortcut = (e) => {
      if (stage === "desktop" && e.ctrlKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setStage("lock");
      }
    };
    window.addEventListener("keydown", handleLockShortcut);
    return () => {
      window.removeEventListener("keydown", handleLockShortcut);
    };
  }, [stage]);
  if (isPhone) return <Suspense fallback={null}><Phone /></Suspense>;
  if (!stage) return null;

  return (
      <div className="relative w-screen h-screen overflow-hidden bg-black">
        <Suspense fallback={null}>
          {stage === "power" && <PowerScreen goNext={() => setStage("desktop")} />}
          {stage === "restart" && <PowerScreen autoBoot={true} goNext={() => setStage("desktop")} />}
        </Suspense>

        {/* Desktop renders behind lock screen so it's visible during slide-up */}
      {(stage === "lock" || stage === "desktop") && (
        <Suspense fallback={<div className="w-screen h-screen bg-black" />}>
          <div className="absolute inset-0">
            <Desktop setStage={setStage} isLocked={stage === "lock"} />
          </div>
          {/* Lock screen slides up to reveal desktop */}
          <div 
            className="absolute inset-0 z-50"
            style={{
              visibility: stage === "lock" ? "visible" : "hidden",
              pointerEvents: stage === "lock" ? "auto" : "none"
            }}
          >
            <LockScreen goNext={() => setStage("desktop")} isLocked={stage === "lock"} />
          </div>
        </Suspense>
      )}
    </div>
  );
}
