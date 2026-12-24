// macOS-style genie: the window itself is stretched into a funnel that pours into
// its dock icon. Keyframes are computed once and played by the browser, so there
// is no per-frame JavaScript and nothing is cloned.
const DURATION = 520;
const FRAMES = 36;
const EDGE = 18; // points along each side of the funnel
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, t) => a + (b - a) * t;

export function genie(node, icon, restoring, done) {
  const rect = node.getBoundingClientRect();
  const to = icon.getBoundingClientRect();
  const targetY = to.top + to.height / 2;
  const mouth = to.width * 0.55;
  const mouthLeft = to.left + (to.width - mouth) / 2;

  const frames = Array.from({ length: FRAMES + 1 }, (_, f) => {
    const p = f / FRAMES;
    const bend = smooth(clamp(p / 0.5)); // sides curve in and the bottom reaches the dock
    const slide = clamp((p - 0.28) / 0.72) ** 1.8; // then the whole sheet pours in
    const top = mix(rect.top, targetY - 2, slide);
    const bottom = Math.max(top + 2, mix(rect.bottom, targetY, bend));
    const sides = (y) => {
      const s = smooth(clamp((y - rect.top) / (targetY - rect.top))) * bend;
      return [mix(rect.left, mouthLeft, s), mix(rect.right, mouthLeft + mouth, s)];
    };
    const height = bottom - top;
    const samples = Array.from({ length: EDGE + 1 }, (_, i) => {
      const y = mix(top, bottom, i / EDGE);
      return [y, ...sides(y)];
    });
    // a trapezoid that just encloses the curved funnel
    const [, lt0, rt0] = samples[0];
    const [, lb0, rb0] = samples[EDGE];
    const out = (col, from, end, dir) => Math.max(0, ...samples.map((s, i) => (s[col] - mix(from, end, i / EDGE)) * dir));
    const padL = out(1, lt0, lb0, -1), padR = out(2, rt0, rb0, 1);
    const leftTop = lt0 - padL, leftBottom = lb0 - padL;
    const widthTop = rt0 + padR - leftTop, widthBottom = rb0 + padR - leftBottom;

    // perspective transform mapping the window's rectangle onto that trapezoid,
    // so the content is squeezed with the shape instead of being cut off
    const k = widthTop / widthBottom;
    const tx = leftTop - rect.left, ty = top - rect.top;
    const q = (k - 1) / rect.height;
    const c = (k * (leftBottom - rect.left) - tx) / rect.height;
    const d = ty * q + (height * k) / rect.height;
    const matrix = [widthTop / rect.width, 0, 0, 0, c, d, 0, q, 0, 0, 1, 0, tx, ty, 0, 1];

    // the curve itself is a clip path, expressed in the window's own coordinates
    const local = (x, y) => {
      const v = (y - top) / (height * k - (k - 1) * (y - top));
      const u = ((x - rect.left) * (1 + (k - 1) * v) - tx - v * (k * (leftBottom - rect.left) - tx)) / widthTop;
      return `${(u * 100).toFixed(2)}% ${(v * 100).toFixed(2)}%`;
    };
    const points = [...samples.map(([y, l]) => local(l, y)), ...samples.map(([y, , r]) => local(r, y)).reverse()];
    return {
      transformOrigin: "0 0",
      transform: `matrix3d(${matrix.map((n) => n.toFixed(6)).join(",")})`,
      clipPath: `polygon(${points.join(",")})`,
      opacity: p > 0.92 ? (1 - p) / 0.08 : 1,
    };
  });

  node.style.visibility = "visible"; // stays on screen while its wrapper is already hidden
  const animation = node.animate(frames, { duration: DURATION, easing: "linear", fill: "both", direction: restoring ? "reverse" : "normal" });
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(safety);
    node.style.visibility = "";
    animation.cancel();
    done?.();
  };
  animation.onfinish = finish;
  const safety = setTimeout(finish, DURATION + 250); // onfinish can stall in a background tab
  return finish;
}

// Open and close: the window grows out of its dock icon and shrinks back into it
// (or scales around its centre when it has none). Only transform and opacity
// change, so the browser can run it off the main thread.
const EASE = "cubic-bezier(.32,.72,0,1)";

function shrunk(node, icon) {
  const rect = node.getBoundingClientRect();
  const to = icon?.getBoundingClientRect();
  return to
    ? `translate(${to.left + to.width / 2 - (rect.left + rect.width / 2)}px, ${to.top + to.height / 2 - (rect.top + rect.height / 2)}px) scale(${to.width / rect.width}, ${to.height / rect.height})`
    : "translateY(24px) scale(.82)";
}

export function zoomOpen(node, icon) {
  const animation = node.animate(
    [{ transform: shrunk(node, icon), opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }],
    { duration: 520, easing: EASE, fill: "backwards" },
  );
  // hold the first frame until the window's content is painted, or the stall eats the animation
  animation.pause();
  let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => animation.play())));
  const safety = setTimeout(() => animation.play(), 250);
  animation.onfinish = () => clearTimeout(safety);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(safety);
    animation.cancel();
  };
}

export function zoomClose(node, icon, done) {
  node.style.pointerEvents = "none";
  const animation = node.animate(
    [{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.45 }, { transform: shrunk(node, icon), opacity: 0 }],
    { duration: 400, easing: EASE, fill: "forwards" },
  );
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    done();
  };
  animation.onfinish = finish;
  setTimeout(finish, 650);
}
