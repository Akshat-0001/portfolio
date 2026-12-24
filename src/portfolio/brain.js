// "Ask Me": tries the LLM endpoint (api/ask.js) and falls back to these built-in answers.
(() => {
  const P = globalThis.PROFILE;
  const proj = (id) => P.projects.find((p) => p.id === id);
  const allSkills = Object.values(P.skills).flat();
  const has = (text, term) =>
    new RegExp(`(^|[^a-z0-9+#])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9+#])`).test(text.toLowerCase());

  const projectAnswer = (id) => {
    const p = proj(id);
    return [`${p.name}: ${p.summary}\n\n• ${p.points.join("\n• ")}\n\nStack: ${p.stack.join(", ")}`, "Projects"];
  };

  const intents = [
    [/hobb|chess|guitar|free time|spare time|outside (of )?work|interests|for fun/i, () => [`Chess, mostly: at least an hour a day, ${P.hobbies.chess.games.toLocaleString("en-US")} games in the last ${P.hobbies.chess.days} days, about ${(P.hobbies.chess.games / P.hobbies.chess.days).toFixed(1)} a day. I also play guitar.`, "Akshat"]],
    [/why.*(hire|you)|strength|stand out|should we/i, () => [
      `Three reasons:\n• Ships to production: a weighbridge app with 20+ releases used at real sites, and a dispatch system migrated off AWS with no password resets.\n• Works with AI agents seriously: MCP-connected agents daily, plus an MCP-based appointment agent (Doctor Appointment Assistant).\n• Depth: an IEEE paper on AI bias mitigation and top 10% in NPTEL Deep Learning.`, "Resume and GitHub"]],
    [/discord|\bbots?\b|fivem|freelanc|fiverr/i, () => [P.experience.filter((e) => e.early).map((e) => `${e.title}, ${e.org} (${e.when})\n• ${e.points.join("\n• ")}`).join("\n\n"), "LinkedIn"]],
    [/cgpa|gpa|grade|marks/i, () => [`${P.education.grade} in ${P.education.degree}, ${P.education.school}.`, "LinkedIn: Education"]],
    [/weighbridge|truck|serial|median/i, () => projectAnswer("weighbridge")],
    [/odts|dispatch|dealer|aws|migrat/i, () => projectAnswer("odts")],
    [/policy|rag|langgraph|guardrail|retriev|eval/i, () => projectAnswer("doctor-app")],
    [/team ?finder|hackathon|mobile|android|play store/i, () => projectAnswer("teamfinder")],
    [/\bmcp\b|agent|llm|claude|\bai\b/i, () => [
      `AI skills: ${P.skills["AI and LLMs"].join(", ")}.\n\nAt work, coding agents connected to MCP servers (Supabase, Neon, Azure SQL, Vercel, Render) inspect schemas, run queries and migrations and check deployments, and every change is reviewed before it ships. Doctor Appointment Assistant shows the agent side.`, "Resume: Skills and Experience"]],
    [/project|built|portfolio|made/i, () => [P.projects.map((p) => `• ${p.name}: ${p.tag}`).join("\n"), "Projects"]],
    [/skill|stack|tech|language|framework|know/i, () => [Object.entries(P.skills).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n\n"), "Resume: Skills"]],
    [/experience|work|job|intern|company|mochan|storyvord/i, () => [P.experience.map((e) => `${e.title}, ${e.org} (${e.when})\n• ${e.points.join("\n• ")}`).join("\n\n"), "Resume: Experience"]],
    [/educat|college|universit|degree|graduat|study/i, () => [`${P.education.degree}, ${P.education.school} (${P.education.when}).`, "Resume: Education"]],
    [/award|publication|paper|ieee|certif|isro|nptel|achieve/i, () => [P.awards.map((a) => `• ${a[0]}: ${a[1]}`).join("\n"), "Resume: Awards"]],
    [/contact|email|reach|hire|linkedin|github|resume|cv/i, () => [`Email: ${P.email}\nLinkedIn: ${P.links.linkedin}\nGitHub: ${P.links.github}\nThe Resume app has the PDF.`, "Contact"]],
    [/about|yourself|who are|introduce/i, () => [`I'm ${P.name}, ${P.role}. ${P.pitch}\n\nI'm currently a Software Developer at Mochan Labs.`, "Resume: Summary"]],
    [/^\s*(hi|hey|hello|yo)\b/i, () => ["Hi! Ask me about projects, skills or experience, or paste a job description and I'll match it against my resume.", null]],
  ];

  // A long pasted job description gets an evidence-based match, including the gaps.
  const COMMON = ["Java", "Go", "Golang", "Rust", "Angular", "Vue", "Django", "Flask", "FastAPI", "Spring", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Terraform", "Kafka", "Redis", "GraphQL", "Pinecone", "PyTorch", "TensorFlow", "Kotlin", "Swift", "PHP", "Ruby", ".NET", "CI/CD"];
  function matchJob(jd) {
    const evidence = (s) => {
      const t = s.replace(/\.js$/, "");
      const where = [
        ...P.experience.filter((e) => has(e.points.join(" "), t)).map((e) => e.org),
        ...P.projects.filter((p) => has([...p.stack, ...p.points].join(" "), t)).map((p) => p.name),
      ];
      return [...new Set(where)].slice(0, 3);
    };
    const hits = allSkills.filter((s) => has(jd, s) || has(jd, s.replace(/\.js$/, "")));
    const asked = COMMON.filter((s) => has(jd, s) && !allSkills.includes(s));
    const shown = asked.filter((s) => evidence(s).length);
    const gaps = asked.filter((s) => !evidence(s).length);
    const lines = [...hits, ...shown].map((s) => `✅ ${s}${evidence(s).length ? ": " + evidence(s).join(", ") : ": listed skill"}`);
    if (!lines.length && !gaps.length) return ["I couldn't spot technologies I recognise in that text. Try pasting the requirements section.", "Job match"];
    return [`Matched against my resume and projects:\n\n${lines.join("\n") || "No direct matches."}${gaps.length ? `\n\nMentioned in the job but not shown in my work: ${gaps.join(", ")}.` : ""}\n\nThis is a keyword match, so read the projects for depth.`, "Job match"];
  }

  function local(q) {
    if (q.length > 280) return matchJob(q);
    const asked = /^(do|can|have) (you|u)\b|experience (with|in)/i.test(q) && allSkills.find((s) => has(q, s.replace(/\.js$/, "")));
    if (asked) return [`Yes, ${asked} is one of my listed skills. Open Projects to see where I've used the stack.`, "Resume: Skills"];
    const hit = intents.find(([re]) => re.test(q));
    if (hit) return hit[1]();
    const skill = allSkills.find((s) => has(q, s));
    if (skill) return [`Yes, ${skill} is one of my listed skills. Open Projects to see where I've used the stack.`, "Resume: Skills"];
    return [`I don't have that in my resume or projects, so I won't guess. Email me at ${P.email}.`, null];
  }

  let llmDown = false;
  async function ask(question, history) {
    if (!llmDown && location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ question, history: history.slice(-6) }),
          signal: AbortSignal.timeout(30000),
        });
        if (res.ok) {
          const { answer } = await res.json();
          if (answer) return { text: answer, source: "AI answer, from my resume and projects" };
        }
        if ([404, 405, 501, 503].includes(res.status)) llmDown = true; // no endpoint or no key
      } catch { /* network or timeout: use built-in answers */ }
    }
    let [text, source] = local(question);
    // the AI exists but is busy: say that, not "I don't know"
    if (!source && !llmDown) text = "I'm getting a lot of messages right now 😅 Give me a minute and ask again.";
    return { text, source: source && `Built-in answer · source: ${source}` };
  }

  globalThis.Brain = { ask, local };
})();
