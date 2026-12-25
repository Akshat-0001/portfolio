<div align="center">

# Akshat Shukla · Portfolio

**A portfolio you use like a computer.** A macOS-style desktop on laptops, an iPhone-style phone on mobile,
and an AI that answers questions about me.

### [▶ Open the live site](https://akshat-shukla-folio.vercel.app)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=000)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=fff)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-animation-0055ff?logo=framer&logoColor=fff)
![License](https://img.shields.io/badge/code-MIT-green)

[![Walkthrough: the desktop, projects, Ask Me and the phone version](docs/walkthrough.gif)](https://akshat-shukla-folio.vercel.app)

</div>

## On a phone

The same site turns into a phone: lock screen, home screen, swipe gestures, app switcher,
notification and control centres.

![Lock screen, home screen and Ask Me on a phone](docs/phone.jpg)

## What's inside

| | |
|---|---|
| **Ask Me** | Chat about my work, or paste a job description to see where I match and where I don't. |
| **Recruiter view** | Work, experience and resume on one page, for someone with 30 seconds. |
| **Projects** | Screenshots and the hard part of each build, including apps running in production. |
| **Desktop** | Draggable windows, dock magnification, genie minimise, menus, dark mode, wallpapers. |
| **Music** | A player with a pill in the menu bar, like the Dynamic Island. |
| **Guided tour** | A title intro, a short welcome and a spotlight walk around the dock. |

| Title intro | Welcome |
|---|---|
| ![Title intro](docs/intro.jpg) | ![Welcome cards](docs/welcome.jpg) |

![Recruiter view](docs/recruiter.jpg)

## How "Ask Me" works

```
Browser  ──question──▶  /api/ask (Vercel function)  ──profile + question──▶  Groq (open-weight model)
   ▲                                                                                 │
   └────────────────────────────── plain-language answer ◀───────────────────────────┘
```

- Every fact comes from one file, [`src/portfolio/data.js`](src/portfolio/data.js). The site and the AI read the same source.
- The whole profile is small enough to send with each question, so there is no vector database.
- The prompt tells the model not to invent experience or numbers.
- The API key stays on the server. If the model is unavailable, the page falls back to built-in answers.

## Run it

```bash
npm install
npm run dev
```

"Ask Me" needs a free [Groq](https://console.groq.com) API key: copy `.env.example` to `.env` and fill in `GROQ_API_KEY`.

## Make it yours

1. Edit [`src/portfolio/data.js`](src/portfolio/data.js): your name, links, experience and projects.
2. Replace the photo, resume and screenshots with your own.
3. Put your own audio in `src/portfolio/songs/`, named `Title - Artist.mp3`.

## Credits and licence

- The desktop shell started from [MacOS-Web-Simulator](https://github.com/LikhithSP/MacOS-Web-Simulator) by Likhith SP (MIT).
- Code is under the MIT License, see [`LICENSE`](LICENSE).
- The MIT License does not cover the music, photos, resume or project screenshots. The songs belong to their artists and labels.
- This is a fan-made homage. It is not affiliated with or endorsed by Apple.
