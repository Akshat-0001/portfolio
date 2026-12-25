// Every fact on the site and every answer the AI gives comes from this file. Edit here.
// Loaded by the page (<script>) and by api/ask.js (import), so it only sets a global.
globalThis.PROFILE = {
  name: "Akshat Shukla",
  role: "Software Developer · Agentic AI and Full-Stack",
  pitch: "Full-stack developer building agentic AI with LLMs, RAG, LangGraph and MCP. I build apps from scratch with React, Node.js and Postgres, and deploy them. Psst: one is on the Play Store.",
  // the About Me window: the personal story
  about: [
    "I got into code around 2020 by building things for people: freelance websites, and a Discord music bot called Chilli Oil that ended up on 150+ servers. Since then it has been game-server scripts, a hackathon teammate app that's on Google Play, and now production software at Mochan Labs.",
    "These days I'm most into agentic AI: agents that use real tools through MCP, and retrieval that keeps their answers grounded. I like taking an idea all the way, from the database schema to a deployed app, and I review what AI agents write before it ships.",
    "Away from the keyboard I play chess for an hour or more a day, and I play guitar.",
  ],
  // the recruiter view: what I do, for someone deciding whether to call
  summary: [
    "I'm a Software Developer at Mochan Labs, building software that businesses run on: a weighbridge system used at stone crusher sites, and an order dispatch system that I moved from AWS to Supabase and Render without anyone resetting a password.",
    "I work across React, Node.js, ASP.NET Core and Postgres, and build agentic AI with LLMs, RAG, LangGraph and MCP. Before this I interned in frontend at Storyvord, and I finished a B.E. in Computer Science at Chandigarh University in 2026.",
  ],
  email: "com.akshat.dev@gmail.com",
  links: {
    github: "https://github.com/Akshat-0001",
    repo: "https://github.com/Akshat-0001/portfolio", // the code of this site
    linkedin: "https://linkedin.com/in/akshat0603",
    resume: "assets/Akshat_Shukla_Resume.pdf",
  },
  stats: [
    ["20+", "releases of a weighbridge desktop app"],
    ["500+", "users on a password flow I built"],
    ["1", "IEEE publication (INCET 2025)"],
    ["Top 10%", "NPTEL Deep Learning, India"],
  ],
  skills: {
    "AI and LLMs": ["LLM APIs", "Prompt engineering", "LangChain", "LangGraph", "RAG", "Vector search", "LLM evals", "MCP", "Claude Code"],
    "Languages": ["Python", "TypeScript", "JavaScript", "C#", "SQL", "C/C++"],
    "Backend and APIs": ["Node.js", "Express.js", "ASP.NET Core", "Entity Framework Core", "REST APIs", "JSON", "SignalR"],
    "Frontend and Mobile": ["React.js", "Next.js", "React Native", "Electron", "Tailwind CSS"],
    "Data and Cloud": ["PostgreSQL", "SQL Server", "MongoDB", "Supabase", "Neon", "Azure SQL", "Vercel", "Render", "Git", "GitHub"],
  },
  experience: [
    {
      title: "Software Developer", org: "Mochan Labs", when: "Jun 2026 – Present",
      note: "Full-time from Aug 2026; Software Developer Trainee Jun – Aug 2026",
      points: [
        "Work with AI coding agents connected to MCP servers (Supabase, Neon, Azure SQL, Vercel, Render) that inspect schemas, run queries and migrations, and check deployments. I review every change before it ships.",
        "Built the Weighbridge Management System used at stone crusher sites; 20+ releases shipped.",
        "Built an Order Dispatch and Tracking System and migrated it from AWS to Supabase and Render: 79 dealers, 330 parties and 89 users, with no password resets.",
      ],
    },
    {
      title: "Frontend Developer Intern", org: "Storyvord", when: "Apr 2025 – Oct 2025",
      points: [
        "Turned 10+ Figma designs into responsive pages with Next.js, React and Tailwind CSS.",
        "Built the forgot and reset password flow with token-based links in 7+ languages, used by 500+ users.",
        "Built the networking feature (connection requests, suggestions, profile discovery), used by 200+ active users.",
      ],
    },
    {
      title: "Bot and game-server developer", org: "Discord community", when: "Nov 2020 – Nov 2023", early: true,
      points: [
        "Verified Bot Developer (Nov 2020 – Feb 2022): built a music bot deployed on 150+ servers, using Node.js.",
        "FiveM developer in Lua (May 2021 – Aug 2023).",
        "Bug Hunter (Aug 2021 – Feb 2022) and Active Developer (May 2022 – Nov 2023).",
      ],
    },
    {
      title: "Freelance Web Developer", org: "Fiverr", when: "Oct 2020 – Apr 2021", early: true,
      points: ["Freelance web development for clients, using AngularJS and CSS."],
    },
  ],
  projects: [
    {
      id: "teamfinder", name: "TeamFinder", tag: "Mobile app · On Google Play", icon: "🤝", featured: true,
      stack: ["React", "TypeScript", "Supabase", "PostgreSQL"],
      summary: "Teammate-finding app for hackathons: create teams, apply, manage applications and chat in real time.",
      problem: "Finding teammates for a hackathon usually means scattered group chats.",
      points: [
        "AI team suggestions that match users to teams by interests and categories.",
        "Built mostly through agentic development: planned each feature, had AI agents implement it, then reviewed and tested the code.",
        "15+ features including JWT login; 20+ tuned SQL queries behind the dashboards.",
      ],
      live: "https://play.google.com/store/apps/details?id=com.buildcore.teamfinder",
      repo: "https://github.com/Akshat-0001/teamfinder_android",
    },
    {
      id: "weighbridge", name: "Weighbridge Management System", tag: "Production · Mochan Labs", icon: "⚖️", featured: true,
      stack: ["C#", "ASP.NET Core", "React", "Electron", "SQL Server", "EF Core"],
      summary: "Desktop app that stone crusher sites use to weigh trucks: gate tokens, sale and purchase weighments, live serial-port readings, vehicle photos and printed slips.",
      problem: "Sites lose connectivity, scales send noisy readings, and the client already had years of data in SQL Server.",
      points: [
        "Final weight is the median of live readings, so one bad reading can't change it.",
        "Government MDTSS portal and Tally integration that queues and retries, so no weighment is lost offline.",
        "Mapped the existing SQL Server tables with EF Core, so no data had to be migrated.",
        "12+ reports with Excel and PDF export, accounting, roles and permissions, RSA-signed offline licence keys, and a one-click Windows installer.",
      ],
    },
    {
      id: "weighbridge-mobile", name: "Weighbridge Mobile", tag: "Mochan Labs · Mobile web app", icon: "📱",
      stack: ["Next.js", "TypeScript", "Neon Postgres", "Vercel", "PWA"],
      summary: "Read-only phone app for owners of weighbridge sites: sales, purchases and whether each plant computer is online.",
      points: ["A background sync agent on the plant PC checks in with the cloud.", "Read-only by design: nothing is operated or edited from the phone."],
    },
    {
      id: "odts", name: "Order Dispatch and Tracking System", tag: "Production · Mochan Labs", icon: "🚚", featured: true,
      stack: ["React", "Node.js", "Express", "PostgreSQL", "Supabase", "Render"],
      summary: "Dealers place orders, dispatchers send them out, stock updates automatically and receipts upload through signed URLs.",
      problem: "Orders moved over phone calls and registers, and the system needed to leave AWS without disrupting users.",
      points: [
        "Stock updates automatically on dispatch.",
        "Receipts upload through signed URLs.",
        "Migrated from AWS with 79 dealers, 330 parties and 89 users, and no password resets.",
      ],
    },
    {
      id: "license-portal", name: "Licence Portal", tag: "Mochan Labs · Admin web app", icon: "🔑",
      stack: ["Next.js", "TypeScript", "Neon Postgres", "Vercel"],
      summary: "Admin website that manages licences for Mochan Labs applications: create, extend, revoke and see which computers use each key.",
      points: ["Answers to the desktop app are RSA-signed, and the app only trusts signed answers.", "Each application gets its own database schema."],
    },
    {
      id: "doctor-app", name: "Doctor Appointment Assistant", tag: "Agentic AI · MCP", icon: "🩺", featured: true,
      stack: ["React", "FastAPI", "MCP", "Groq", "PostgreSQL", "Firebase"],
      summary: "Patients book appointments by chatting with an agent, and doctors get a dashboard with AI-written daily summaries.",
      points: ["The agent discovers and calls database tools through an MCP server.", "Google Calendar, email and real-time doctor notifications."],
      repo: "https://github.com/Akshat-0001/Doctor-Appointment-App",
    },
    {
      id: "cosmos", name: "CosMoS", tag: "Computer vision · Web and mobile", icon: "🌌",
      stack: ["Flutter", "JavaScript", "Roboflow"],
      summary: "Upload a photo of the night sky and see which constellations are in it.",
      points: ["Web dashboard plus a Flutter app.", "Detection runs on Roboflow models."],
      repo: "https://github.com/Akshat-0001/CosMoS-web-dashboard-",
    },
    {
      id: "doc-processor", name: "Async Document Processor", tag: "Full-stack", icon: "📄",
      stack: ["React", "TypeScript", "FastAPI", "PostgreSQL", "Celery", "Redis"],
      summary: "Upload documents, process them in background workers and follow progress live, then review and export results.",
      points: ["Celery workers run a 6-stage pipeline.", "Progress streamed to the browser with Redis Pub/Sub and Server-Sent Events."],
      repo: "https://github.com/Akshat-0001/text-extractor-project",
    },
    {
      id: "notes", name: "Versioned Notes", tag: "Full-stack", icon: "📝",
      stack: ["React", "Python", "Flask"],
      summary: "A Git-like notepad: every edit or revert creates a new version instead of overwriting.",
      points: ["Append-only history.", "Strict route, service and model layers."],
      repo: "https://github.com/Akshat-0001/Versioning-Notepad",
    },
    {
      id: "sql-studio", name: "SQL Studio", tag: "Full-stack", icon: "🗄️",
      stack: ["React", "Express", "PostgreSQL", "MongoDB"],
      summary: "Run real SQL queries against sample databases in the browser, with AI hints.",
      points: ["Assignments stored in MongoDB, queries run on PostgreSQL."],
      repo: "https://github.com/Akshat-0001/SQL-Studio",
    },
    {
      id: "discord-bot", name: "Chilli Oil", tag: "Discord music bot · 2020 – 2022", icon: "🎵",
      stack: ["Node.js", "HTML"],
      summary: "Chilli Oil, a music bot for Discord with full playback controls, deployed on 150+ servers.",
      points: ["Led to recognition as a Discord Verified Bot Developer."],
    },
  ],
  hobbies: {
    chess: { daily: "1 hour or more", games: 3432, days: 365 },
    other: ["Guitar"],
  },
  education: { grade: "8.13 CGPA", degree: "B.E. in Computer Science and Engineering", school: "Chandigarh University", when: "Aug 2022 – Jun 2026" },
  awards: [
    ["IEEE Publication, INCET 2025", "Assessing the Long-Term Impact of AI Bias Mitigation Techniques: a way to evaluate bias fixes over long deployments, showing where fairness and accuracy trade off.", "https://ieeexplore.ieee.org/document/11140364"],
    ["NPTEL Deep Learning (2025)", "Elite + Silver certificate, top 10 percentile in India.", "https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-ee16/Course/NPTEL25EE16S64310152104509760.pdf"],
    ["Python for Everybody, University of Michigan (2023)", "5-course specialization.", "https://coursera.org/verify/specialization/XTZIJ2Y94BC7"],
    ["ISRO Space Quiz, National Winner (2019)", "Invited to ISRO Bengaluru for the Chandrayaan-2 landing with PM Narendra Modi.", "https://drive.google.com/drive/u/0/folders/1_IShbTf1LPFSl1ILlnVvF16Z1MFm749B"],
  ],
};
