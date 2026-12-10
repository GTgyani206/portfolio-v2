"use client";

import { memo, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { KoiGarden, type GardenHandle } from "@/components/garden/KoiGarden";
import { AboutApp } from "@/components/apps/AboutApp";
import { ProjectsApp } from "@/components/apps/ProjectsApp";
import { SkillsApp } from "@/components/apps/SkillsApp";
import { ContactApp } from "@/components/apps/ContactApp";
import { TerminalApp } from "@/components/apps/TerminalApp";
import { profile } from "@/lib/data";
import { APP_ORDER, APPS, type AppId } from "./apps";
import { BootScreen } from "./BootScreen";
import { Dock } from "./Dock";
import { Launcher } from "./Launcher";
import { TopBar } from "./TopBar";
import { Window } from "./Window";
import { boundsRect, clampRect, focusedId, wmReducer, type Bounds, type Rect } from "./windowManager";

const TOP_SPACE = 56;
const COMPACT_BELOW = 768;
const ease = [0.22, 1, 0.36, 1] as const;

function useViewport() {
  const [vp, setVp] = useState({ w: 1280, h: 800, ready: false, coarse: false });
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const read = () => setVp({ w: window.innerWidth, h: window.innerHeight, ready: true, coarse: coarse.matches });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return vp;
}

const AppContent = memo(function AppContent({
  id,
  active,
  onOpenApp,
}: {
  id: AppId;
  active: boolean;
  onOpenApp: (id: AppId) => void;
}) {
  switch (id) {
    case "about":
      return <AboutApp />;
    case "projects":
      return <ProjectsApp />;
    case "skills":
      return <SkillsApp />;
    case "contact":
      return <ContactApp />;
    case "terminal":
      return <TerminalApp active={active} onOpenApp={onOpenApp} />;
  }
});

export default function Desktop() {
  const vp = useViewport();
  const compact = vp.w < COMPACT_BELOW;
  const bounds = useMemo<Bounds>(
    () => ({ top: TOP_SPACE, left: 8, right: vp.w - 8, bottom: vp.h - (compact ? 84 : 92) }),
    [vp.w, vp.h, compact],
  );
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  const [wm, dispatch] = useReducer(wmReducer, { wins: [] });
  const [booted, setBooted] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [gardenPaused, setGardenPaused] = useState(false);
  const gardenRef = useRef<GardenHandle>(null);
  const autoOpened = useRef(false);

  const focused = focusedId(wm);
  const running = useMemo(() => new Set(wm.wins.map((w) => w.id)), [wm.wins]);

  const openApp = useCallback((id: AppId) => dispatch({ type: "open", id, bounds: boundsRef.current }), []);
  const focusApp = useCallback((id: AppId) => dispatch({ type: "focus", id }), []);
  const closeApp = useCallback((id: AppId) => dispatch({ type: "close", id }), []);
  const minimizeApp = useCallback((id: AppId) => dispatch({ type: "minimize", id }), []);
  const toggleMax = useCallback((id: AppId) => dispatch({ type: "toggleMax", id }), []);
  const setRect = useCallback((id: AppId, rect: Rect) => dispatch({ type: "rect", id, rect }), []);
  const closeLauncher = useCallback(() => setLauncherOpen(false), []);
  const onBootDone = useCallback(() => setBooted(true), []);

  // First visit lands on a useful desktop: profile and terminal side by side on wide screens.
  useEffect(() => {
    if (!booted || !vp.ready || autoOpened.current) return;
    autoOpened.current = true;
    if (vp.w >= 1024) {
      openApp("terminal");
      openApp("about");
    } else if (!compact) {
      openApp("about");
    }
  }, [booted, vp.ready, vp.w, compact, openApp]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLauncherOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onDockActivate = useCallback(
    (id: AppId) => {
      const win = wm.wins.find((w) => w.id === id);
      if (!win) openApp(id);
      else if (win.minimized || focused !== id) focusApp(id);
      else minimizeApp(id);
    },
    [wm.wins, focused, openApp, focusApp, minimizeApp],
  );

  const chrome = (delay: number, from: { x?: number; y?: number }) => ({
    initial: { opacity: 0, ...from },
    animate: booted ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...from },
    transition: { duration: 0.7, ease, delay: booted ? delay : 0 },
  });

  // Stable DOM order (stacking is done with z-index) so raising a window never steals focus.
  const stack = wm.wins.map((w) => w.id);
  const ordered = [...wm.wins].sort((a, b) => APP_ORDER.indexOf(a.id) - APP_ORDER.indexOf(b.id));

  return (
    <MotionConfig reducedMotion="user">
      <div className="os">
        <KoiGarden ref={gardenRef} paused={gardenPaused} />

        <div
          className="desktop"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) gardenRef.current?.poke(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            if (e.target === e.currentTarget) gardenRef.current?.hover(e.clientX, e.clientY);
            else gardenRef.current?.hover(null);
          }}
          onPointerLeave={() => gardenRef.current?.hover(null)}
        >
          {!compact && (
            <motion.ul className="desktop-icons" aria-label="Desktop" {...chrome(0.25, { x: -12 })}>
              {APP_ORDER.map((id) => {
                const app = APPS[id];
                const Icon = app.icon;
                return (
                  <li key={id}>
                    <button type="button" className="desktop-icon" onClick={() => openApp(id)}>
                      <span className="app-glyph app-glyph-lg" style={{ background: app.tint.bg, color: app.tint.fg }}>
                        <Icon aria-hidden="true" />
                      </span>
                      <span className="desktop-icon-label">{app.name}</span>
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          )}

          <motion.aside className="signature glass" aria-label="Welcome" {...chrome(0.45, { y: 12 })}>
            <p className="signature-name">{profile.name}</p>
            <p className="signature-role">{profile.role}, India</p>
            <p className="signature-hint">
              {vp.coarse ? "Tap" : "Click"} the water to feed the koi
              {compact ? ", or open an app from the dock." : "."}
            </p>
          </motion.aside>
        </div>

        <AnimatePresence>
          {ordered.map((win) => {
            const z = 10 + stack.indexOf(win.id);
            const rect = compact || win.maximized ? boundsRect(bounds) : clampRect(win.rect, bounds);
            const isFocused = focused === win.id;
            return (
              <Window
                key={win.id}
                app={APPS[win.id]}
                rect={rect}
                z={z}
                focused={isFocused}
                minimized={win.minimized}
                maximized={win.maximized}
                compact={compact}
                bounds={bounds}
                onFocus={focusApp}
                onClose={closeApp}
                onMinimize={minimizeApp}
                onToggleMax={toggleMax}
                onRect={setRect}
              >
                <AppContent id={win.id} active={win.id === "terminal" && isFocused} onOpenApp={openApp} />
              </Window>
            );
          })}
        </AnimatePresence>

        <motion.div className="topbar-wrap" {...chrome(0.1, { y: -16 })}>
          <TopBar
            activeName={focused ? APPS[focused].name : null}
            launcherOpen={launcherOpen}
            onLauncher={() => setLauncherOpen((o) => !o)}
            gardenPaused={gardenPaused}
            onToggleGarden={() => setGardenPaused((p) => !p)}
          />
        </motion.div>

        <motion.div className="dock-wrap" {...chrome(0.18, { y: 20 })}>
          <Dock running={running} focused={focused} onActivate={onDockActivate} />
        </motion.div>

        <Launcher open={launcherOpen} onClose={closeLauncher} onOpenApp={openApp} />
        <BootScreen onDone={onBootDone} />
      </div>
    </MotionConfig>
  );
}
