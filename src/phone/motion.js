// Spring physics for the phone shell, handed to the browser as CSS linear() easing so the
// animations run off the main thread and stay smooth while an app is still building.
function spring(response, damping) {
  const w = (2 * Math.PI) / response;
  const wd = w * Math.sqrt(1 - damping * damping);
  const seconds = Math.log(500) / (damping * w);
  const points = Array.from({ length: 48 }, (_, i) => {
    const t = (seconds * i) / 47;
    return +(1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t))).toFixed(4);
  });
  points[47] = 1;
  const supported = window.CSS?.supports?.("animation-timing-function", "linear(0, 1)");
  return { duration: Math.round(seconds * 1000), easing: supported ? `linear(${points.join(",")})` : "cubic-bezier(.32,.72,0,1)" };
}

export const OPEN = spring(0.36, 0.82);
export const CLOSE = spring(0.32, 0.9);
export const SLIDE = spring(0.32, 0.95);

export function animate(node, frames, motion, more) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return node.animate(frames, { ...motion, ...(still ? { duration: 1 } : null), ...more });
}

// Follows a finger (or mouse). move(dx, dy) while it is down; end(dx, dy, vx, vy) on release,
// with the speed of the last moments in px per millisecond, so a quick flick counts.
export function drag(e, { move, end }) {
  const x = e.clientX, y = e.clientY;
  let trail = [[x, y, e.timeStamp]];
  const onMove = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    trail = [...trail.filter((p) => ev.timeStamp - p[2] < 90), [ev.clientX, ev.clientY, ev.timeStamp]];
    move?.(ev.clientX - x, ev.clientY - y);
  };
  const onUp = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    const [px, py, pt] = trail[0];
    const time = Math.max(16, ev.timeStamp - pt);
    end(ev.clientX - x, ev.clientY - y, (ev.clientX - px) / time, (ev.clientY - py) / time, ev.type === "pointercancel");
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}
