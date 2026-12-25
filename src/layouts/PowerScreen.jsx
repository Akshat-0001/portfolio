import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BootTitle from "./BootTitle";

export default function PowerScreen({ goNext, autoBoot = false }) {
  const [bootStarted, setBootStarted] = useState(autoBoot);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }
  };

  const startBoot = () => {
    enterFullscreen();
    setBootStarted(true);
  };

  useEffect(() => {
    if (!bootStarted) return;

    // Simulate boot loading
    const duration = 4200; // long enough for the name to decode
    const interval = 30; // Update every 30ms
    const increment = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment + (Math.random() * 2 - 1); // Add slight randomness
        if (next >= 100) {
          clearInterval(timer);
          setIsComplete(true);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [bootStarted]);

  useEffect(() => {
    if (isComplete) {
      // Small delay before transitioning
      const timeout = setTimeout(() => {
        goNext();
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isComplete, goNext]);

  return (
    <div
      className="w-screen h-screen flex flex-col items-center justify-center overflow-hidden bg-cover bg-center bg-black relative"
      style={{ backgroundImage: !bootStarted ? "url('/icons/hello.webp')" : "none" }}
    >
      <AnimatePresence mode="wait">
        {!bootStarted ? (
          <motion.div
            key="power-off"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center z-10 absolute bottom-28"
          >
            {/* Continue Button */}
            <motion.button
              onClick={startBoot}
              className="px-8 py-2 rounded-full bg-[#E5E5EA]/85 hover:bg-[#D1D1D6]/90 active:bg-[#C7C7CC] text-[#1c1c1e] text-sm font-medium backdrop-blur-xl border border-white/30 shadow-sm transition-all duration-200 select-none cursor-pointer"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Continue
            </motion.button>
          </motion.div>
        ) : !isComplete && (
          <motion.div
            key="boot-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.15, filter: "blur(14px)", transition: { duration: 0.5, ease: "easeIn" } }}
            className="z-10"
          >
            <BootTitle progress={progress} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}