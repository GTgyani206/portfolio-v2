"use client";

import { useEffect, useState } from "react";
import { BatteryFull, Pause, Play, Wifi } from "lucide-react";

export function Enso({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M19.2 8.4A8 8 0 1 0 20 12.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.1" fill="var(--koi)" />
    </svg>
  );
}

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

type TopBarProps = {
  activeName: string | null;
  launcherOpen: boolean;
  onLauncher: () => void;
  gardenPaused: boolean;
  onToggleGarden: () => void;
};

export function TopBar({ activeName, launcherOpen, onLauncher, gardenPaused, onToggleGarden }: TopBarProps) {
  const now = useClock();
  const day = now?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const time = now?.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  return (
    <header className="topbar glass">
      <div className="topbar-start">
        <button
          type="button"
          className="topbar-launch"
          onClick={onLauncher}
          aria-expanded={launcherOpen}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K"
        >
          <Enso className="enso" />
          <span className="topbar-mark" lang="ja">
            庭
          </span>
          <span className="sr-only">Open launcher</span>
        </button>
        {activeName && <span className="topbar-active">{activeName}</span>}
      </div>

      <time className="topbar-clock" suppressHydrationWarning>
        {now ? (
          <>
            <span className="topbar-day">{day}</span>
            <span>{time}</span>
          </>
        ) : (
          " "
        )}
      </time>

      <div className="topbar-tray">
        <button
          type="button"
          className="tray-btn"
          onClick={onToggleGarden}
          aria-pressed={gardenPaused}
          aria-label={gardenPaused ? "Resume garden animation" : "Pause garden animation"}
          title={gardenPaused ? "Resume garden" : "Pause garden"}
        >
          {gardenPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
        <span className="tray-status" aria-hidden="true">
          <Wifi />
          <BatteryFull />
        </span>
      </div>
    </header>
  );
}
