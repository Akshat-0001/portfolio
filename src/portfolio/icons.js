// Original app icons drawn in SVG: rounded "squircle" tiles with a glass sheen
// and a raised glyph, in the current macOS / iOS style.
(() => {
  const pts = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    pts.push(`${(50 + 48 * Math.sign(c) * Math.abs(c) ** 0.42).toFixed(2)} ${(50 + 48 * Math.sign(s) * Math.abs(s) ** 0.42).toFixed(2)}`);
  }
  const SQ = "M" + pts.join("L") + "Z";
  const line = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const W = "url(#W)"; // soft white used for the raised glyphs

  const gear = (teeth, r, w, h) => Array.from({ length: teeth }, (_, i) => `<rect x="${50 - w / 2}" y="${50 - r}" width="${w}" height="${h}" rx="2" transform="rotate(${(i * 360) / teeth} 50 50)"/>`).join("");
  const grid = ["#ff6b6b", "#ffa94d", "#ffd43b", "#51cf66", "#22b8cf", "#4c6ef5", "#9775fa", "#f06595", "#868e96"]
    .map((c, i) => `<rect x="${20 + (i % 3) * 22}" y="${20 + Math.floor(i / 3) * 22}" width="16" height="16" rx="5.5" fill="${c}"/>`).join("");
  const petals = ["#ff5e57", "#ffa801", "#ffdd59", "#0be881", "#0fbcf9", "#575fcf", "#c56cf0", "#ff6b9d"]
    .map((c, i) => `<rect x="41" y="14" width="18" height="34" rx="9" fill="${c}" opacity=".86" transform="rotate(${i * 45} 50 50)"/>`).join("");

  // [top colour, bottom colour, glyph]
  const ICONS = {
    music: ["#fb6b80", "#f5213c", `<path d="M40 70V30l34-7v39" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M40 41l34-7" stroke="#fff" stroke-width="6"/><ellipse cx="31.5" cy="71" rx="11" ry="9" fill="#fff"/><ellipse cx="65.5" cy="63" rx="11" ry="9" fill="#fff"/>`],
    about: ["#7cc8ff", "#1463e6", `<circle cx="50" cy="38" r="15" fill="${W}"/><path d="M22 77c2-15 13-22 28-22s26 7 28 22q0 5-6 5H28q-6 0-6-5z" fill="${W}"/>`],
    projects: ["#ffffff", "#d5e6fb", `<path d="M16 31q0-6 6-6h17l8 8h31q6 0 6 6v10H16z" fill="#2a86d8"/><rect x="16" y="39" width="68" height="39" rx="8" fill="url(#B)"/><rect x="16" y="39" width="68" height="3" rx="1.5" fill="#fff" opacity=".65"/>`],
    experience: ["#ffc259", "#f2720c", `<path d="M38 33v-5q0-6 6-6h12q6 0 6 6v5" ${line("#fff", 6)}/><rect x="18" y="32" width="64" height="44" rx="11" fill="${W}"/><path d="M18 50q32 12 64 0" ${line("#f2720c", 3)}/><rect x="43" y="49" width="14" height="11" rx="4" fill="#f2720c"/>`],
    resume: ["#ffffff", "#e8eaf0", `<rect x="25" y="14" width="50" height="72" rx="8" fill="#fff" stroke="#d7dae2"/><rect x="33" y="24" width="14" height="14" rx="7" fill="#ff453a"/><path d="M53 28h14M53 35h10M33 48h34M33 56h34M33 64h34M33 72h22" ${line("#9aa0ac", 3.4)}/>`],
    terminal: ["#585c66", "#111216", `<rect x="11" y="17" width="78" height="66" rx="12" fill="#0a0b0e"/><path d="M25 36l13 11-13 11" ${line("#5ef2c4", 6)}/><path d="M46 62h22" ${line("#fff", 6)}/>`],
    contact: ["#5fd2ff", "#1466f0", `<rect x="15" y="27" width="70" height="47" rx="9" fill="${W}"/><path d="M19 33l27 22q4 3 8 0l27-22M19 70l23-21M81 70L58 49" ${line("#3b93ef", 3)}/>`],
    ask: ["#2a2a3a", "#05050a", `<defs><radialGradient id="s1"><stop offset="0" stop-color="#ff2d78"/><stop offset=".55" stop-color="#ff2d78" stop-opacity=".75"/><stop offset="1" stop-color="#ff2d78" stop-opacity="0"/></radialGradient><radialGradient id="s2"><stop offset="0" stop-color="#19d3ff"/><stop offset=".55" stop-color="#19d3ff" stop-opacity=".75"/><stop offset="1" stop-color="#19d3ff" stop-opacity="0"/></radialGradient><radialGradient id="s3"><stop offset="0" stop-color="#7a4dff"/><stop offset=".55" stop-color="#7a4dff" stop-opacity=".75"/><stop offset="1" stop-color="#7a4dff" stop-opacity="0"/></radialGradient><radialGradient id="s4"><stop offset="0" stop-color="#3dffb0"/><stop offset=".55" stop-color="#3dffb0" stop-opacity=".75"/><stop offset="1" stop-color="#3dffb0" stop-opacity="0"/></radialGradient><radialGradient id="s5"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".75"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><clipPath id="orb"><circle cx="50" cy="50" r="35"/></clipPath></defs><circle cx="50" cy="50" r="35" fill="#141238"/><g clip-path="url(#orb)" style="mix-blend-mode:screen"><ellipse cx="34" cy="40" rx="34" ry="24" fill="url(#s2)" transform="rotate(-32 34 40)" style="mix-blend-mode:screen"/><ellipse cx="66" cy="42" rx="32" ry="22" fill="url(#s1)" transform="rotate(38 66 42)" style="mix-blend-mode:screen"/><ellipse cx="54" cy="70" rx="34" ry="21" fill="url(#s3)" transform="rotate(-8 54 70)" style="mix-blend-mode:screen"/><ellipse cx="36" cy="64" rx="24" ry="15" fill="url(#s4)" transform="rotate(34 36 64)" style="mix-blend-mode:screen"/><ellipse cx="50" cy="50" rx="27" ry="9" fill="url(#s5)" transform="rotate(-24 50 50)" style="mix-blend-mode:screen"/><circle cx="50" cy="50" r="10" fill="url(#s5)"/></g><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`],
    scale: ["#3c7bf0", "#0c2a72", `<path d="M50 25v49M33 75h34M24 34h52" ${line("#fff", 5)}/><path d="M24 34l-10 22M24 34l10 22M76 34L66 56M76 34l10 22" ${line("#fff", 2.6)}/><path d="M13 56h22q-2 11-11 11T13 56zM65 56h22q-2 11-11 11T65 56z" fill="url(#G)"/><circle cx="50" cy="26" r="7" fill="url(#G)"/>`],
    settings: ["#e3e6eb", "#8d939d", `<g fill="#4a4f59">${gear(24, 38, 5, 10)}</g><circle cx="50" cy="50" r="31" fill="#4a4f59"/><circle cx="50" cy="50" r="24" fill="#c3c8d0"/><g fill="#4a4f59">${gear(3, 24, 6, 24)}</g><circle cx="50" cy="50" r="9" fill="#4a4f59"/><circle cx="50" cy="50" r="4" fill="#dfe2e7"/>`],
    launchpad: ["#f4f6fa", "#c3cad6", grid],
    wallpapers: ["#ffffff", "#e9ecf2", petals],
    trash: ["#eef1f5", "#b9c1cd", `<path d="M28 32h44l-5 47q-1 5-6 5H39q-5 0-6-5z" fill="#fff" stroke="#8b95a5" stroke-width="2.5"/><path d="M24 29h52M41 28v-5h18v5" ${line("#8b95a5", 4)}/><path d="M40 42l2 31M50 42v31M60 42l-2 31" ${line("#a8b1bf", 3)}/>`],
    github: ["#3d424d", "#0d1117", `<path d="M38 36L24 50l14 14M62 36l14 14-14 14M56 30L44 70" ${line("#fff", 6.5)}/>`],
    linkedin: ["#2e9bea", "#0a5cad", `<circle cx="30" cy="30" r="7" fill="${W}"/><rect x="24" y="42" width="12" height="35" rx="2" fill="${W}"/><path d="M45 42h11v5q4-6 12-6 12 0 12 16v20H68V60q0-7-6-7t-6 7v17H45z" fill="${W}"/>`],
    weighbridge: ["#4b8dff", "#1b3491", `<rect x="13" y="33" width="44" height="30" rx="5" fill="${W}"/><path d="M59 42h15l13 13v8H59z" fill="url(#G)"/><circle cx="29" cy="65" r="8" fill="#0c1533" stroke="#fff" stroke-width="3.5"/><circle cx="71" cy="65" r="8" fill="#0c1533" stroke="#fff" stroke-width="3.5"/><path d="M13 81h74" ${line("#fff", 5)}/>`],
    odts: ["#ffba45", "#ee5513", `<path d="M50 16l31 16-31 16-31-16z" fill="#fff"/><path d="M19 32l31 16v36L19 68z" fill="#ffe3cc"/><path d="M81 32L50 48v36l31-16z" fill="#ffd0ac"/><path d="M34 24l31 16v13" ${line("#ee5513", 4)}/>`],
    teamfinder: ["#ff82b4", "#8035ee", `<circle cx="25" cy="43" r="9" fill="#fff" opacity=".75"/><circle cx="75" cy="43" r="9" fill="#fff" opacity=".75"/><path d="M11 71q1-15 14-15 9 0 11 7-7 5-7 8zM89 71q-1-15-14-15-9 0-11 7 7 5 7 8z" fill="#fff" opacity=".75"/><circle cx="50" cy="36" r="13" fill="${W}"/><path d="M29 77q0-23 21-23t21 23q0 4-5 4H34q-5 0-5-4z" fill="${W}"/>`],
    "doc-processor": ["#93a6ff", "#3f34c4", `<rect x="22" y="16" width="42" height="54" rx="7" fill="#fff" opacity=".5"/><rect x="33" y="27" width="45" height="58" rx="7" fill="${W}"/><path d="M43 44h25M43 55h25M43 66h15" ${line("#3f34c4", 4.5)}/>`],
    "license-portal": ["#ffd56b", "#d98a00", `<circle cx="37" cy="50" r="18" ${line("#fff", 9)}/><path d="M55 50h29M73 50v13M84 50v10" ${line("#fff", 8)}/>`],
    "doctor-app": ["#ff8f9c", "#e0284a", `<path d="M40 20h20v20h20v20H60v20H40V60H20V40h20z" fill="${W}"/><path d="M27 50h13l6-12 8 24 6-12h13" ${line("#e0284a", 4)}/>`],
    cosmos: ["#35307a", "#090a1f", `<path d="M22 68L38 38l20 14 20-28M58 52l8 26" ${line("#9fb4ff", 2.5)}/><g fill="#fff"><circle cx="22" cy="68" r="5"/><circle cx="38" cy="38" r="6"/><circle cx="58" cy="52" r="5"/><circle cx="78" cy="24" r="7"/><circle cx="66" cy="78" r="4"/></g>`],
    "discord-bot": ["#99a3ff", "#404bc9", `<path d="M40 66V29l35-9v39" ${line("#fff", 6)}/><ellipse cx="31" cy="67" rx="12" ry="10" fill="${W}"/><ellipse cx="66" cy="60" rx="12" ry="10" fill="${W}"/>`],
    "sql-studio": ["#55d4ff", "#0467a0", `<path d="M22 27v46c0 7 13 12 28 12s28-5 28-12V27z" fill="${W}"/><ellipse cx="50" cy="27" rx="28" ry="12" fill="#fff" stroke="#0467a0" stroke-width="2.5"/><path d="M22 43c0 7 13 12 28 12s28-5 28-12M22 59c0 7 13 12 28 12s28-5 28-12" ${line("#0467a0", 3)}/>`],
  };

  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  // the apps' own launcher icons, taken from their repositories
  const REAL = ["teamfinder", "weighbridge", "weighbridge-mobile"];

  let n = 0;
  globalThis.icon = (name) => {
    if (REAL.includes(name)) {
      const id = "r" + ++n;
      return `<svg xmlns="http://www.w3.org/2000/svg" class="ico" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SQ}"/></clipPath></defs><image href="${location.origin}/assets/icons/${name}.png" x="2" y="2" width="96" height="96" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/></svg>`;
    }
    const [top, bottom, art] = ICONS[name] || ICONS.projects;
    const k = "i" + ++n + "-";
    const defs = grad("bg", top, bottom) + grad("W", "#ffffff", "#e7eefc") + grad("B", "#86d3ff", "#349fee") + grad("G", "#ffe07a", "#ffac1f") +
      `<linearGradient id="O" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fd8"/><stop offset=".5" stop-color="#7b6cff"/><stop offset="1" stop-color="#2fe0d0"/></linearGradient>` +
      `<linearGradient id="S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="R" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>` +
      `<filter id="D" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".22"/></filter>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="ico" viewBox="0 0 100 100" aria-hidden="true"><defs>${defs}</defs><path d="${SQ}" fill="url(#bg)"/><path d="${SQ}" fill="url(#S)"/><g filter="url(#D)">${art}</g><path d="${SQ}" fill="none" stroke="url(#R)" stroke-width="1.6"/></svg>`;
    // ids must be unique when several icons are inlined on one page
    return svg.replace(/id="(\w+)"/g, `id="${k}$1"`).replace(/url\(#(\w+)\)/g, `url(#${k}$1)`);
  };
})();
