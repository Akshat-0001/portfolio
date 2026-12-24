import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Cross-fades to a new wallpaper only once the picture has finished decoding,
// so a large image never paints in strips over the desktop.
export default function WallpaperLayer({ src }) {
  const [layers, setLayers] = useState([src]);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.src = src;
    const show = () => {
      if (!cancelled) setLayers((all) => (all[all.length - 1] === src ? all : [all[all.length - 1], src]));
    };
    image.decode().then(show, show);
    return () => { cancelled = true; };
  }, [src]);

  return layers.map((layer, i) => (
    <motion.div
      key={layer}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center"
      style={{ backgroundImage: `url("${layer}")` }}
      initial={i === 0 ? false : { opacity: 0, scale: 1.05 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
      onAnimationComplete={() => i > 0 && setLayers([layer])}
    />
  ));
}
