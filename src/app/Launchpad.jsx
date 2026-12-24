import React, { useState } from "react";
import { useAppStore } from "../store/Appstore";
import Settings from "./Settings";
import MacGallery from "./Gallary";
import { art, MAIN, PROJECTS, PROFILE, openPortfolio } from "../portfolio/registry";

import TrafficLights from "../components/TrafficLights";

export default function Launchpad({ windowId }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const openApp = useAppStore((s) => s.openApp);
  const windows = useAppStore((s) => s.windows);
  const restoreApp = useAppStore((s) => s.restoreApp);
  const focusApp = useAppStore((s) => s.focusApp);

  const [expandedSections, setExpandedSections] = useState({
    suggestions: false,
    productivity: false,
    creativity: false,
    info: false,
  });

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleLaunch = (app) => {
    if (app.key) {
      openPortfolio(app.key);
    } else if (app.url) {
      window.open(app.url, "_blank");
    } else {
      const existingWindow = windows.find((w) => w.appId === app.appId);
      if (existingWindow) {
        if (existingWindow.minimized) {
          restoreApp(existingWindow.id);
        } else {
          focusApp(existingWindow.id);
        }
      } else {
        openApp(app.appId, app.comp);
      }
    }
  };

  const asApp = (a) => ({ ...a, appId: a.id });
  const system = [
    { appId: "Photos", label: "Wallpapers", icon: art("wallpapers"), comp: <MacGallery /> },
    { appId: "Settings", label: "Settings", icon: art("settings"), comp: <Settings /> },
    { appId: "Github", label: "GitHub", icon: art("github"), url: PROFILE.links.github },
    { appId: "linkedin", label: "LinkedIn", icon: art("linkedin"), url: PROFILE.links.linkedin },
  ];
  const categories = [
    { id: "suggestions", title: "About Akshat", apps: MAIN.map(asApp) },
    { id: "productivity", title: "Projects", apps: PROJECTS.map(asApp) },
    { id: "info", title: "System", apps: system },
  ].map((c) => ({ ...c, actionLabel: "Show All", actionLabelActive: "Show Less" }));

  return (
    <div 
      className="flex flex-col h-full w-full select-none text-[13px]"
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
      }}
    >
      {/* Top Header */}
      <header className="window-drag-handle flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <TrafficLights windowId={windowId} />
          <div className="flex items-center gap-2">
            <img 
              src="https://s3-new.macosicons.com/macosicons/parse/App_Store__MacOS_Tahoe__ZTpqalXxE3_lowResPng-b755fc1237.png"
              alt="App Store icon" 
              className="w-5 h-5 object-contain"
            />
            <span className={`font-semibold text-[15px] ${isDarkMode ? "text-white/90" : "text-gray-900/90"}`}>Apps</span>
          </div>
        </div>

      </header>

      {/* Main categories scrollable list */}
      <div 
        className="flex-1 overflow-y-auto px-6 py-4 space-y-6 notes-no-scrollbar"
        style={{ scrollbarWidth: "none" }}
      >
        {categories.map((cat) => {
          const isExpanded = expandedSections[cat.id];
          const displayApps = isExpanded ? cat.apps : cat.apps.slice(0, 5);
          
          return (
            <div key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`font-semibold text-[14px] ${isDarkMode ? "text-white/60" : "text-black/60"}`}>
                  {cat.title}
                </span>
                {cat.apps.length > 5 && (
                  <button 
                    onClick={() => toggleSection(cat.id)}
                    className="text-blue-500 hover:text-blue-600 text-[12px] font-medium transition"
                  >
                    {isExpanded ? cat.actionLabelActive : cat.actionLabel}
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-5 gap-x-2 gap-y-5 items-start">
                {displayApps.map((app) => (
                  <div 
                    key={app.appId} 
                    onClick={() => handleLaunch(app)}
                    className="flex min-w-0 w-full flex-col items-center gap-1.5 cursor-pointer group text-center"
                    title={app.label}
                  >
                    <div className="relative w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
                      <img 
                        src={app.icon} 
                        alt={app.label} 
                        className="w-full h-full object-cover rounded-xl"
                        draggable={false}
                      />
                    </div>
                    <span className={`text-[11px] font-medium line-clamp-3 w-full leading-tight transition ${
                      isDarkMode ? "text-white/80 group-hover:text-white" : "text-gray-800 group-hover:text-black"
                    }`}>
                      {app.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
