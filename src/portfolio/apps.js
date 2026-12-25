// Each app returns { title, w, h, side?, cls?, render(body) }. render may return a cleanup function.
(() => {
  const P = globalThis.PROFILE;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chips = (list) => `<div class="chips">${list.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`;
  const list = (items) => `<ul>${items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
  const ext = (url, label, cls = "btn") => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}</a>`;
  const awards = () => P.awards.map(([t, d, u]) => `<article class="card"><a href="${u}" target="_blank" rel="noopener"><b>${esc(t)}</b> ↗</a><div class="mute">${esc(d)}</div></article>`).join("");
  const jobs = () => P.experience.map((e) => `<article><b>${e.title} · ${e.org}</b><div class="mute">${e.when}${e.note ? " · " + e.note : ""}</div>${list(e.points)}</article>`).join("");

  // Line glyphs in the style of macOS sidebars
  const GLYPHS = {
    Overview: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 17c.8-3.4 3.2-5 6.5-5s5.700 1.600 6.500 5",
    Hobbies: "M7 17h6M8 17c.6-2.4.9-4.2.9-6H7.500l1-2.200h-.3a2.800 2.800 0 1 1 3.6 0h-.3l1 2.200h-1.400c0 1.800.3 3.600.9 6z",
    Skills: "M10 2.500l1.800 5.700L17.500 10l-5.700 1.800L10 17.500l-1.800-5.700L2.500 10l5.700-1.800z",
    Education: "M1.500 7.500 10 3.500l8.500 4L10 11.500zM5 9.500V14c1.400 1.400 3 2 5 2s3.600-.6 5-2V9.500M18 8v5",
    Awards: "M6 3h8v5a4 4 0 0 1-8 0zM6 5H3c0 2.500 1.200 4 3.200 4M14 5h3c0 2.500-1.200 4-3.200 4M10 12v3M6.500 17h7",
    work: "M3 7h14v9H3zM7 7V4.500h6V7M3 11h14",
    "All Projects": "M3.500 3.500h5v5h-5zM11.500 3.500h5v5h-5zM3.500 11.500h5v5h-5zM11.500 11.500h5v5h-5z",
    Production: "M10 2.500l6.500 2.500v5c0 4-3 6.500-6.500 7.500C6.500 16.500 3.500 14 3.500 10V5zM7 10l2.200 2.200L13.500 8",
    AI: "M5 5h10v10H5zM8 8h4v4H8zM8 2.500V5M12 2.500V5M8 15v2.500M12 15v2.500M2.500 8H5M2.500 12H5M15 8h2.500M15 12h2.500",
    "Full-stack": "M10 3 17 6.500 10 10 3 6.500zM3 10.500 10 14l7-3.500M3 14l7 3.500 7-3.500",
  };
  const glyph = (label) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${GLYPHS[label] || GLYPHS.work}"/></svg>`;

  const hobbies = () => {
    const { chess, other } = P.hobbies;
    const board = Array.from({ length: 64 }, (_, i) => `<i class="${((i >> 3) + i) % 2 ? "d" : ""}">${{ 2: "♝", 12: "♚", 27: "♞", 44: "♘", 51: "♕", 62: "♔" }[i] || ""}</i>`).join("");
    return `<h2>Chess</h2><p class="lead">I play for at least an hour a day.</p>
      <div class="chess"><div class="board" aria-hidden="true">${board}</div><div class="tally">
        <div><b>${chess.games.toLocaleString("en-US")}</b><span>games in the last ${chess.days} days</span></div>
        <div><b>${(chess.games / chess.days).toFixed(1)}</b><span>games a day, on average</span></div>
      </div></div><h3>Also</h3><div class="card">🎸 ${other.join(", ")}</div>`;
  };

  // Sidebar + content layout. pages: [id, label, colour, html]
  function sidebar(el, heading, pages, onDraw) {
    el.classList.add("split");
    el.innerHTML = `<aside><h4>${heading}</h4>${pages.map(([id, label, colour]) => `<button data-page="${id}">${glyph(label)}<span>${label}</span></button>`).join("")}</aside><div class="main"></div>`;
    const main = el.querySelector(".main");
    const show = (id) => {
      el.querySelectorAll("aside button").forEach((b) => b.classList.toggle("on", b.dataset.page === id));
      main.innerHTML = `<div class="page">${pages.find((p) => p[0] === id)[3]()}</div>`;
      main.scrollTop = 0;
      onDraw?.(main);
    };
    el.querySelector("aside").onclick = (e) => { const b = e.target.closest("[data-page]"); if (b) show(b.dataset.page); };
    show(pages[0][0]);
  }

  const notes = { "weighbridge-mobile": "Test data; a party name and number are masked", odts: "Real screens; names, address and phone number are masked", weighbridge: "Demo data", "license-portal": "Client names, keys and addresses are masked", "discord-bot": "Recreated chat, not a screenshot" };
  const gallery = (p) => {
    const shots = globalThis.shotsFor?.(p.id) || [];
    if (!shots.length) return "";
    const note = shots[0].cover ? "Illustration, not a screenshot" : notes[p.id] || "Screenshots";
    return `<div class="shots">${shots.map((s, i) => `<button class="shot" aria-label="Enlarge picture ${i + 1}"><img src="${s.src}" alt="${esc(p.name)} ${s.cover ? "illustration" : "screenshot " + (i + 1)}" loading="lazy"></button>`).join("")}</div><small class="mute">${note}</small>`;
  };

  const projectApp = (p) => ({
    title: p.name, w: 760, h: 620,
    render(el) {
      el.innerHTML = `<div class="hero">${icon(p.id)}<div><h2>${esc(p.name)}</h2><div class="mute">${p.tag}</div></div></div>
        <p class="lead">${esc(p.summary)}</p>${chips(p.stack)}${gallery(p)}
        ${p.problem ? `<h3>The hard part</h3><p class="card">${esc(p.problem)}</p>` : ""}<h3>What I did</h3>${list(p.points)}
        <div class="row">${p.live ? ext(p.live, "Get it on Google Play") : ""}${p.repo ? ext(p.repo, "View code", "btn plain") : ""}</div>`;
      el.querySelectorAll(".shot").forEach((shot) => (shot.onclick = () => {
        const view = document.createElement("dialog");
        view.className = "shot-view";
        view.innerHTML = `<img src="${shot.firstChild.src}" alt="${shot.firstChild.alt}">`;
        view.onclick = () => view.close();
        view.onclose = () => view.remove();
        document.body.append(view);
        view.showModal();
      }));
    },
  });

  const apps = {
    about: () => ({
      title: "About Me", w: 760, h: 540, side: true,
      render(el) {
        sidebar(el, "Akshat", [
          ["me", "Overview", "#0a84ff", () => `<div class="profile"><img src="assets/photo.jpg" alt="Akshat Shukla"><h2>${P.name}</h2><div class="mute">${P.role}</div><div class="bio">${P.about.map((x) => `<p>${esc(x)}</p>`).join("")}</div><div class="row center"><button class="btn" data-open="ask">Ask me anything</button><button class="btn plain" data-open="resume">Resume</button></div><p class="bio-source">${ext(P.links.repo, "This site is open source on GitHub ↗", "")}</p></div>`],
          ["skills", "Skills", "#bf5af2", () => Object.entries(P.skills).map(([k, v]) => `<h3>${k}</h3><div class="card">${chips(v)}</div>`).join("")],
          ["hobbies", "Hobbies", "#ff375f", hobbies],
          ["edu", "Education", "#ff9f0a", () => `<h2>Education</h2><div class="card"><b>${P.education.degree}</b><div class="mute">${P.education.school} · ${P.education.when} · ${P.education.grade}</div></div>`],
          ["awards", "Awards", "#30d158", () => `<h2>Publications and awards</h2>${awards()}`],
        ]);
      },
    }),

    experience: () => ({
      title: "Experience", w: 760, h: 540, side: true,
      render(el) {
        sidebar(el, "Where I've worked", P.experience.map((e, i) => [String(i), e.org, ["#0a84ff", "#ff9f0a", "#5e5ce6", "#30d158"][i % 4], () => `<div class="mute">${e.when}</div><h2>${e.title}</h2><div class="lead">${e.org}</div>${e.note ? `<p class="mute">${e.note}</p>` : ""}${e.points.map((x) => `<p class="card">${esc(x)}</p>`).join("")}`]));
      },
    }),

    projects: () => ({
      title: "Projects", w: 820, h: 540, side: true,
      render(el) {
        const grid = (test) => () => {
          const found = P.projects.filter(test);
          return `<div class="files">${found.map((p, i) => `<button data-open="p:${p.id}" style="--i:${i}">${icon(p.id)}<b>${esc(p.name)}</b><small>${p.tag}</small></button>`).join("")}</div><div class="status">${found.length} items</div>`;
        };
        sidebar(el, "Favourites", [
          ["all", "All Projects", "#0a84ff", grid(() => true)],
          ["prod", "Production", "#30d158", grid((p) => p.tag.includes("Production"))],
          ["ai", "AI", "#bf5af2", grid((p) => /AI|LangGraph|RAG/.test([p.tag, ...p.stack, ...p.points].join(" ")))],
          ["full", "Full-stack", "#ff9f0a", grid((p) => p.tag.includes("Full-stack"))],
        ]);
      },
    }),

    resume: () => ({
      title: "Akshat_Shukla_Resume.pdf", w: 720, h: 700,
      render(el) {
        el.classList.add("flush");
        el.innerHTML = `<div class="toolbar"><a class="btn" href="${P.links.resume}" download>Download</a>${ext(P.links.resume, "Open in new tab", "btn plain")}</div>${document.documentElement.classList.contains("phone")
          // phone browsers can't show a PDF inside a page, so this is a picture of it
          ? `<div class="pages"><img src="assets/resume-1.png" alt="Akshat Shukla's resume, page 1"></div>`
          : `<iframe src="${P.links.resume}#view=FitH" title="Resume"></iframe>`}`;
      },
    }),

    contact: () => ({
      title: "New Message", w: 580, h: 500,
      render(el) {
        el.classList.add("flush");
        el.innerHTML = `<form class="mail"><label>To:<span class="token">${P.email}</span><button type="button" class="link" data-copy>Copy</button></label><label>Subject:<input name="s" value="Opportunity for Akshat"></label><textarea name="b" required placeholder="Hi Akshat, we're hiring for…"></textarea><div class="toolbar">${ext(P.links.linkedin, "LinkedIn", "btn plain")}${ext(P.links.github, "GitHub", "btn plain")}<span class="spacer"></span><button class="btn">Send with my mail app</button></div></form>`;
        el.querySelector("[data-copy]").onclick = async (e) => {
          try { await navigator.clipboard.writeText(P.email); e.target.textContent = "Copied"; } catch { e.target.textContent = "Select to copy"; }
        };
        el.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          location.href = `mailto:${P.email}?subject=${encodeURIComponent(e.target.s.value)}&body=${encodeURIComponent(e.target.b.value)}`;
        };
      },
    }),

    ask: () => ({
      title: "Ask Me", w: 460, h: 620,
      render(el) {
        el.classList.add("chat");
        const qs = ["Why should we hire you?", "Tell me about yourself", "What AI work have you done?", "Show your projects", "What's your tech stack?"];
        el.innerHTML = `<div class="log" aria-live="polite"></div><div class="suggest">${qs.map((q) => `<button type="button">${q}</button>`).join("")}</div>
          <form><textarea rows="1" maxlength="4000" placeholder="Ask, or paste a job description" aria-label="Your question"></textarea><button class="send" aria-label="Send"><svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg></button></form>`;
        const log = el.querySelector(".log"), box = el.querySelector("textarea"), send = el.querySelector(".send"), history = [];
        const add = (cls, text, source) => {
          const d = document.createElement("div");
          d.className = "msg " + cls;
          d.textContent = text;
          if (source) d.appendChild(Object.assign(document.createElement("small"), { textContent: source }));
          log.appendChild(d);
          log.scrollTo({ top: cls === "bot" ? d.offsetTop - 60 : log.scrollHeight, behavior: "smooth" });
          return d;
        };
        const run = async (q) => {
          q = q.trim();
          if (!q || send.disabled) return;
          send.disabled = true;
          box.value = "";
          add("me", q.length > 400 ? q.slice(0, 400) + "…" : q);
          const wait = add("bot typing", "");
          wait.innerHTML = "<i></i><i></i><i></i>";
          const [{ text, source }] = await Promise.all([Brain.ask(q, history), new Promise((r) => setTimeout(r, 650))]);
          wait.remove();
          add("bot", text, source);
          history.push({ role: "user", content: q.slice(0, 4000) }, { role: "assistant", content: text.slice(0, 4000) });
          send.disabled = false;
        };
        add("bot", "Hi 👋 Ask me anything about my work. Paste a job description and I'll show where I match, and where I don't.");
        el.querySelector("form").onsubmit = (e) => { e.preventDefault(); run(box.value); };
        box.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); run(box.value); } };
        el.querySelectorAll(".suggest button").forEach((b) => (b.onclick = () => run(b.textContent)));
      },
    }),

    terminal: () => ({
      title: "Terminal", w: 640, h: 420, cls: "dark",
      render(el) {
        el.classList.add("term");
        el.innerHTML = `<div data-out></div><form><label>akshat@mac ~ %</label><input autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Command"></form>`;
        const out = el.querySelector("[data-out]"), input = el.querySelector("input"), past = [];
        let at = 0;
        const print = (t) => { out.appendChild(document.createTextNode(t + "\n")); el.scrollTop = el.scrollHeight; };
        const cmds = {
          help: () => "help  whoami  ls  open <name>  skills  contact  ask <question>  clear  sudo hire akshat",
          whoami: () => `${P.name} · ${P.role}\n${P.pitch}`,
          ls: () => [...P.projects.map((p) => p.id), ...Object.keys(apps).filter((a) => !a.startsWith("p:"))].join("  "),
          skills: () => Object.entries(P.skills).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n"),
          contact: () => `${P.email}\n${P.links.github}\n${P.links.linkedin}`,
          open: (a) => (OS.open(P.projects.some((p) => p.id === a) ? "p:" + a : a) ? `opening ${a}…` : `open: ${a || "?"}: not found (try ls)`),
          ask: (a) => (a ? Brain.local(a)[0] : "usage: ask <question>"),
          sudo: () => (OS.open("contact"), "Permission granted ✅ Opening Mail…"),
          clear: () => ((out.textContent = ""), ""),
        };
        print("Type 'help' to see commands.");
        el.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          const line = input.value.trim();
          input.value = "";
          if (!line) return;
          at = past.push(line);
          const [c, ...rest] = line.split(/\s+/);
          print(`% ${line}`);
          const fn = Object.hasOwn(cmds, c.toLowerCase()) && cmds[c.toLowerCase()];
          const res = fn ? fn(rest.join(" ")) : `zsh: command not found: ${c}`;
          if (res) print(res);
        };
        input.onkeydown = (e) => {
          if (e.key === "ArrowUp" && at > 0) { input.value = past[--at]; e.preventDefault(); }
          if (e.key === "ArrowDown" && at < past.length) input.value = past[++at] || "";
        };
        el.addEventListener("click", () => getSelection().isCollapsed && input.focus({ preventScroll: true }));
        setTimeout(() => input.focus({ preventScroll: true }), 450);
      },
    }),

  };
  P.projects.forEach((p) => (apps["p:" + p.id] = () => projectApp(p)));

  // A picture of each project built from its own screenshots, so no two look alike
  const COVERS = { teamfinder: [2, 3, 1], weighbridge: [0], "weighbridge-mobile": [0, 1], odts: [0], "doctor-app": [1] };
  const cover = (id) => {
    const shots = globalThis.shotsFor?.(id) || [];
    const picked = (COVERS[id] || [0]).map((i) => (shots[i] || shots[0])?.src).filter(Boolean);
    return `<span class="cv cv-${id}">${picked.map((src) => `<img src="${src}" alt="" loading="lazy" draggable="false">`).join("")}</span>`;
  };
  globalThis.coverFor = cover;

  const HOOKS = {
    teamfinder: ["On Google Play", "Find hackathon teammates, with AI suggestions"],
    weighbridge: ["20+ releases", "Truck weighing software running at crusher sites"],
    "weighbridge-mobile": ["Live on phones", "Owners see each plant's sales from anywhere"],
    odts: ["In production", "Orders and stock for 79 dealers"],
    "doctor-app": ["Agentic AI", "Book a doctor by chatting, powered by MCP"],
  };
  globalThis.HOOKS = HOOKS;

  const work = (p) => `<article class="qv-work">
    <button class="qv-shot" data-open="p:${p.id}" aria-label="Open ${esc(p.name)}">${cover(p.id)}</button>
    <div class="qv-info"><em class="qv-tag qv-tag-${p.id}">${HOOKS[p.id]?.[0] || esc(p.tag)}</em><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>
    <div class="qv-chips">${p.stack.slice(0, 5).map((s) => `<span>${esc(s)}</span>`).join("")}</div>
    <div class="qv-links">${p.live ? ext(p.live, "Google Play ↗", "") : ""}${p.repo ? ext(p.repo, "Code ↗", "") : ""}<button data-open="p:${p.id}">Screenshots →</button></div></div></article>`;

  const quickView = () => {
    const [main, early] = [P.experience.filter((e) => !e.early), P.experience.filter((e) => e.early)];
    const { chess } = P.hobbies;
    return `<div class="page qv">
    <div class="top"><a class="btn" href="${P.links.resume}" download>Download resume</a><a class="btn plain" href="mailto:${P.email}">Email me</a><button class="btn plain" data-close-quick>✕ Desktop view</button></div>
    <div class="qv-hero">
      <div class="qv-intro"><h1>${P.name}</h1><p class="qv-role">${P.role}</p>${P.summary.map((x) => `<p class="qv-pitch">${esc(x)}</p>`).join("")}
      <div class="qv-who">${ext(P.links.github, "GitHub", "")}${ext(P.links.linkedin, "LinkedIn", "")}${ext(P.links.repo, "Source of this site", "")}<a href="mailto:${P.email}">${P.email}</a></div></div>
      <img src="/assets/photo.jpg" alt="${P.name}"></div>
    <h2>Selected work</h2><div class="qv-grid">${P.projects.filter((p) => p.featured).map(work).join("")}</div>
    <h2>Experience</h2><div class="qv-time">${main.map((e) => `<article><i></i><small>${e.when}</small><h3>${e.title} <span>· ${e.org}</span></h3>${list(e.points)}</article>`).join("")}
      <article><i></i><small>Earlier</small>${early.map((e) => `<h3>${e.title} <span>· ${e.org} · ${e.when}</span></h3>`).join("")}</article></div>
    <h2>Skills</h2><div class="qv-skills">${Object.entries(P.skills).map(([k, v]) => `<div><b>${k}</b><div class="qv-chips">${v.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`).join("")}</div>
    <h2>Education and awards</h2><div class="qv-grid">
      <div class="qv-card"><b>${P.education.school}</b><p>${P.education.degree}</p><p>${P.education.when} · ${P.education.grade}</p></div>
      ${P.awards.map(([t, d, u]) => `<a class="qv-card" href="${u}" target="_blank" rel="noopener"><b>${esc(t)} ↗</b><p>${esc(d)}</p></a>`).join("")}
      <div class="qv-card"><b>Outside work</b><p>♞ ${chess.games.toLocaleString("en-US")} chess games in the last year, about ${(chess.games / chess.days).toFixed(1)} a day.</p><p>🎸 Guitar</p></div></div>
    <footer class="qv-end"><h3>Like what you see?</h3><p>Let's talk about what I can build for your team.</p><a href="mailto:${P.email}">Email me</a></footer></div>`;
  };

  globalThis.Apps = apps;
  globalThis.quickView = quickView;
  // slides the recruiter view away, then lets the caller remove it
  globalThis.closeQuick = (el, done) => {
    if (el.dataset.closing) return;
    el.dataset.closing = "1";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const out = el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: still ? "none" : "translateY(48px) scale(.97)" }],
      { duration: 340, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    let over = false;
    const finish = () => { if (!over) { over = true; done(); } };
    out.onfinish = finish;
    setTimeout(finish, 500); // a hidden tab may never report the end
  };
})();
