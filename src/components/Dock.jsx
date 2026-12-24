import React, { useState, useRef, useEffect } from "react";
import { useAppStore } from "../store/Appstore.js";
import {
  LazySettings as Settings,
  LazyMacGallery as MacGallery,
  LazyTrash as Trash,
  LazyLaunchpad as Launchpad,
} from "../app/lazyApps.js";
import { art, MAIN, PROFILE, openPortfolio } from "../portfolio/registry";

import { GlassSurface } from "./ui/glass-surface";

const getWindowTitle = (win) => {
  if (win.appId === "TextEdit") {
    return win.component?.props?.file?.name || "untitled.txt";
  }
  if (win.appId === "PDFViewer") {
    return win.component?.props?.file?.name || "document.pdf";
  }
  if (win.appId === "Finder") {
    const path = win.component?.props?.initialPath || "/icloud";
    const segment = path.split("/").pop();
    return `Finder (${segment || "Home"})`;
  }
  return win.appId;
};

const getWindowIcon = (win, apps) => {
  if (win.appId === "Finder") {
    return "https://upload.wikimedia.org/wikipedia/commons/c/c9/Finder_Icon_macOS_Big_Sur.png";
  }
  if (win.appId === "TextEdit") {
    return "https://s3.macosicons.com/macosicons/icons/aExwB3ULuk/lowResPngFile_a819aac512e7261fee3310f1bbdaada7_aExwB3ULuk.png";
  }
  if (win.appId === "PDFViewer") {
    return "https://s3.macosicons.com/macosicons/icons/ayIhAsqzsY/lowResPngFile_55b757e27580fefb9bd856a23abf6d0f_low_res_Pdf_Document.png";
  }
  const dockApp = apps?.find((a) => a.id === win.appId);
  return dockApp?.icon || "https://s3-new.macosicons.com/macosicons/parse/MacOS_Default_Folder_icon_GecwaBmkFQ_lowResPng-6d37abc4ac.png";
};

const BASE = 48;
const MAX = 84;
const RANGE = 140;

export default function Dock() {
  const openApp = useAppStore((s) => s.openApp);
  const windows = useAppStore((s) => s.windows);
  const restoreApp = useAppStore((s) => s.restoreApp);
  const focusApp = useAppStore((s) => s.focusApp);
  const closeApp = useAppStore((s) => s.closeApp);
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const [hoveredApp, setHoveredApp] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [bouncingAppId, setBouncingAppId] = useState(null);

  const leaveTimeoutRef = useRef(null);

  const [hasTrashedItems, setHasTrashedItems] = useState(() => {
    try {
      const saved = localStorage.getItem("os_trash");
      return saved ? JSON.parse(saved).length > 0 : false;
    } catch {
      return false;
    }
  });

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleTrashUpdated = (e) => {
      setHasTrashedItems(e.detail.hasFiles);
    };
    
    // Also listen to Finder deleting file directly (as back up / instant refresh)
    const handleFileTrashed = () => {
      setHasTrashedItems(true);
    };

    window.addEventListener("os_trash_updated", handleTrashUpdated);
    window.addEventListener("os_file_trash", handleFileTrashed);
    return () => {
      window.removeEventListener("os_trash_updated", handleTrashUpdated);
      window.removeEventListener("os_file_trash", handleFileTrashed);
    };
  }, []);

  const handleMouseLeave = () => {
    if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    leaveTimeoutRef.current = setTimeout(() => {
      setHoveredApp(null);
      setHoveredIndex(null);
    }, 250);
  };

  const handleMouseEnterIcon = (app, index) => {
    if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    setHoveredApp(app);
    setHoveredIndex(index);
  };

  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    };
  }, []);

  const system = (id, label, image, comp) => ({ id, label, icon: image, comp });
  const mine = MAIN.map((a) => ({ ...a, action: () => openPortfolio(a.key) }));
  const apps = [
    mine[1],
    system("Launchpad", "Launchpad", art("launchpad"), <Launchpad />),
    mine[0], ...mine.slice(2),
    system("Photos", "Wallpapers", art("wallpapers"), <MacGallery />),
    system("Settings", "Settings", art("settings"), <Settings />),
    { divider: true },
    { id: "Github", label: "GitHub", icon: art("github"), url: PROFILE.links.github },
    { id: "linkedin", label: "LinkedIn", icon: art("linkedin"), url: PROFILE.links.linkedin },
    { divider: true },
    system("Trash", "Trash", art("trash"), <Trash />),
  ];

  // Check if an app is currently open
  const isAppOpen = (appId) => {
    if (appId === "Finder") {
      return windows.some((w) => w.appId === "Finder" || w.appId === "TextEdit" || w.appId === "PDFViewer");
    }
    return windows.some((w) => w.appId === appId);
  };
  
  // Check if an app is minimized
  const isAppMinimized = (appId) => windows.some((w) => w.appId === appId && w.minimized);

  // Magnification follows the cursor continuously. Sizes are written straight to
  // the DOM each frame, so moving the mouse never re-renders the dock.
  const rowRef = useRef(null);
  const mag = useRef({ x: null, frame: 0, boxes: null });

  const magnify = () => {
    const m = mag.current;
    let moving = false;
    m.boxes.forEach((box) => {
      const away = m.x === null ? RANGE : Math.min(RANGE, Math.abs(m.x - box.center));
      const target = BASE + (MAX - BASE) * Math.cos((away / RANGE) * (Math.PI / 2)) ** 2;
      box.size += (target - box.size) * 0.28;
      if (Math.abs(target - box.size) > 0.1) moving = true;
      else box.size = target;
      box.el.style.width = box.el.style.height = `${box.size}px`;
    });
    m.frame = moving ? requestAnimationFrame(magnify) : 0;
  };

  const handleMouseMove = (e) => {
    if (isMobile || localStorage.getItem("dock_magnify") === "off") return;
    const m = mag.current;
    if (!m.boxes || (m.x === null && !m.frame)) {
      // dock is at rest: remember where each icon sits before anything grows
      m.boxes = [...rowRef.current.querySelectorAll("[data-icon]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { el, center: r.left + r.width / 2, size: r.width };
      });
    }
    m.x = e.clientX;
    if (!m.frame) m.frame = requestAnimationFrame(magnify);
  };

  const releaseDock = () => {
    const m = mag.current;
    m.x = null;
    if (m.boxes && !m.frame) m.frame = requestAnimationFrame(magnify);
    handleMouseLeave();
  };

  useEffect(() => () => cancelAnimationFrame(mag.current.frame), []);

  const handleAppClick = (app) => {
    setBouncingAppId(app.id);

      // clicking the icon of the app already in front minimises it
      const front = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
      if (front && front.appId === app.id) {
        useAppStore.getState().minimizeApp(front.id);
      } else if (app.url) {
        window.open(app.url, "_blank");
      } else if (app.action) {
        app.action();
      } else {
        // Check if app is already open
        const existingWindow = windows.find((w) => w.appId === app.id);
        if (existingWindow) {
          if (existingWindow.minimized) {
            // Restore minimized app
            restoreApp(existingWindow.id);
          } else {
            // Focus existing app
            focusApp(existingWindow.id);
          }
        } else {
          // Open new app
          openApp(app.id, app.comp);
        }
      }
      setTimeout(() => setBouncingAppId(null), 450);
  };

  return (
    <div
      className={`motion-smooth absolute bottom-1 left-1/2 -translate-x-1/2 flex items-end px-1 sm:px-1.5 py-1 rounded-2xl h-[48px] sm:h-[56px] dock-scrollbar transition-colors duration-200 ${isMobile ? "max-w-[calc(100vw-12px)] overflow-x-auto" : ""} z-[99999] backdrop-blur-[4px] border shadow-[0_10px_30px_rgba(0,0,0,0.18)] ${
        isDarkMode
          ? "bg-black/15 border-white/15"
          : "bg-white/10 border-white/25"
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={releaseDock}
    >
      <div ref={rowRef} className="flex items-end gap-0.5 sm:gap-1 px-1 min-w-max h-full">
        {apps.map((app, index) => {
          if (app.divider)
            return (
              <div
                key={index}
                className="w-px bg-white/20 rounded-full mx-0.5 self-stretch my-1 shrink-0"
              />
            );

          const iconSize = isMobile ? 36 : BASE;
          const appWindows = windows.filter((w) => {
            if (app.id === "Finder") {
              return w.appId === "Finder" || w.appId === "TextEdit" || w.appId === "PDFViewer";
            }
            return w.appId === app.id;
          });
          const hasWindows = appWindows.length > 0;

          return (
            <div
              key={app.id}
              data-dock={app.id}
              onMouseEnter={() => handleMouseEnterIcon(app, index)}
              onClick={() => handleAppClick(app)}
              className={`
                relative
                flex flex-col items-center justify-end
                cursor-pointer shrink-0
                ${bouncingAppId === app.id ? "animate-bounceOnce" : ""}
              `}
              style={{
                transformOrigin: "bottom center",
              }}
            >
              {/* Tooltip / Window Previews - positioned above each icon (hidden on small mobile screens to prevent clutter) */}
              {!isMobile && hoveredApp?.id === app.id && (
                (hasWindows && app.id === "Finder") ? (
                  <div
                    className="
                      absolute -top-[140px] left-1/2 -translate-x-1/2
                      flex gap-3 p-3 rounded-xl
                      bg-gray-950/90 text-white shadow-2xl
                      backdrop-blur-xl pointer-events-auto
                      animate-fadeSlide z-50
                      border border-white/10 min-w-[150px]
                    "
                    onClick={(e) => e.stopPropagation()}
                    onMouseEnter={() => {
                      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
                    }}
                    onMouseLeave={handleMouseLeave}
                  >
                    {appWindows.map((win) => {
                      const title = getWindowTitle(win);
                      const iconUrl = getWindowIcon(win, apps);
                      return (
                        <div
                          key={win.id}
                          onClick={() => {
                            restoreApp(win.id);
                            focusApp(win.id);
                          }}
                          className={`
                            relative group/preview flex flex-col items-center gap-1.5 p-2 rounded-lg 
                            transition duration-150 cursor-pointer min-w-[95px] max-w-[130px]
                            ${win.minimized ? "bg-white/5 opacity-75 hover:opacity-100 hover:bg-white/10" : "bg-white/10 hover:bg-white/15"}
                          `}
                        >
                          {/* Miniature window mockup */}
                          <div className="w-16 h-12 rounded bg-black/40 flex items-center justify-center relative shadow-inner border border-white/5">
                            <img src={iconUrl} alt="" className="w-8 h-8 object-contain" />
                            {win.minimized && (
                              <span className="absolute bottom-1 right-1 text-[8px] bg-yellow-500/80 text-black px-1 rounded font-semibold scale-90">min</span>
                            )}
                          </div>
                          
                          {/* Title */}
                          <span className="text-[10px] font-medium text-center truncate w-full text-gray-300 group-hover/preview:text-white px-0.5">
                            {title}
                          </span>

                          {/* Close button on hover */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              closeApp(win.id);
                            }}
                            className="
                              absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500/90 text-white 
                              flex items-center justify-center text-[10px] font-bold shadow-md opacity-0 
                              group-hover/preview:opacity-100 transition-opacity hover:bg-red-600
                            "
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-gray-955/90 rotate-45 border-r border-b border-white/10" />
                  </div>
                ) : (
                  <div
                    className="
                      absolute -top-9
                      px-3 py-1 rounded-md
                      bg-gray-900/95 text-white shadow-xl
                      text-xs font-medium backdrop-blur-xl
                      animate-fadeSlide pointer-events-none
                      whitespace-nowrap z-50
                      border border-white/10
                    "
                  >
                    {app.label}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-gray-900/95 rotate-45 border-r border-b border-white/10" />
                  </div>
                )
              )}
              
              <div
                data-icon
                className="flex items-center justify-center"
                style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
              >
                <img
                  src={app.icon}
                  alt={app.label}
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              </div>
              
              {/* Dot indicator for open apps */}
              {isAppOpen(app.id) && (
                <div 
                  className="absolute -bottom-0.5 w-1 h-1 bg-white/90 rounded-full"
                  style={{
                    boxShadow: "0 0 4px rgba(255,255,255,0.6)"
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
