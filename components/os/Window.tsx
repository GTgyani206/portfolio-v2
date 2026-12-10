"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import type { AppId, AppMeta } from "./apps";
import { clampRect, MIN_H, MIN_W, type Bounds, type Rect } from "./windowManager";

type Mode = "move" | "e" | "w" | "s" | "se" | "sw";

type WindowProps = {
  app: AppMeta;
  rect: Rect;
  z: number;
  focused: boolean;
  minimized: boolean;
  maximized: boolean;
  /** Phone layout: windows fill the screen and cannot be dragged or resized. */
  compact: boolean;
  bounds: Bounds;
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMax: (id: AppId) => void;
  onRect: (id: AppId, rect: Rect) => void;
  children: ReactNode;
};

export function Window({
  app,
  rect,
  z,
  focused,
  minimized,
  maximized,
  compact,
  bounds,
  onFocus,
  onClose,
  onMinimize,
  onToggleMax,
  onRect,
  children,
}: WindowProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const Icon = app.icon;
  const fixed = compact || maximized;

  // Move keyboard focus into a window when it opens (the terminal focuses its own prompt).
  useEffect(() => {
    if (app.id !== "terminal") sectionRef.current?.focus({ preventScroll: true });
  }, [app.id]);

  // Drag and resize write straight to the DOM, then commit once on release.
  const begin = (e: React.PointerEvent, mode: Mode) => {
    if (e.button !== 0 || compact) return;
    if (mode === "move" && (maximized || (e.target as Element).closest("button"))) return;
    const el = frameRef.current;
    if (!el) return;
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const r0 = rect;
    let next = r0;
    el.dataset.interacting = "true";
    document.documentElement.classList.add("is-interacting");

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (mode === "move") {
        next = clampRect({ ...r0, x: r0.x + dx, y: r0.y + dy }, bounds);
      } else {
        let { x, w, h } = r0;
        if (mode === "e" || mode === "se") w = r0.w + dx;
        if (mode === "s" || mode === "se" || mode === "sw") h = r0.h + dy;
        if (mode === "w" || mode === "sw") {
          w = Math.max(MIN_W, r0.w - dx);
          x = Math.max(bounds.left, r0.x + r0.w - w);
          w = r0.x + r0.w - x;
        }
        w = Math.max(MIN_W, Math.min(w, bounds.right - x));
        h = Math.max(MIN_H, Math.min(h, bounds.bottom - r0.y));
        next = { x, y: r0.y, w, h };
      }
      el.style.left = `${next.x}px`;
      el.style.top = `${next.y}px`;
      el.style.width = `${next.w}px`;
      el.style.height = `${next.h}px`;
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      delete el.dataset.interacting;
      document.documentElement.classList.remove("is-interacting");
      if (next !== r0) onRect(app.id, next);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return (
    <div
      ref={frameRef}
      className="win-frame"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: z }}
      onPointerDownCapture={() => {
        if (!focused) onFocus(app.id);
      }}
    >
      <motion.section
        ref={sectionRef}
        className="win"
        data-focused={focused}
        aria-label={app.title}
        tabIndex={-1}
        inert={minimized}
        aria-hidden={minimized || undefined}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={
          minimized
            ? { opacity: 0, scale: 0.72, y: 140, transitionEnd: { visibility: "hidden" } }
            : { opacity: 1, scale: 1, y: 0, visibility: "visible" }
        }
        exit={{ opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.16, ease: "easeIn" } }}
        transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
        style={{ transformOrigin: minimized ? "50% 100%" : "50% 30%" }}
      >
        <header
          className="win-bar"
          data-draggable={!fixed}
          onPointerDown={(e) => begin(e, "move")}
          onDoubleClick={(e) => {
            if (!compact && !(e.target as Element).closest("button")) onToggleMax(app.id);
          }}
        >
          <span className="app-glyph app-glyph-sm" style={{ background: app.tint.bg, color: app.tint.fg }}>
            <Icon aria-hidden="true" />
          </span>
          <h2 className="win-title">{app.title}</h2>
          <div className="win-controls">
            <button type="button" className="win-btn" aria-label={`Minimize ${app.name}`} onClick={() => onMinimize(app.id)}>
              <Minus aria-hidden="true" />
            </button>
            {!compact && (
              <button
                type="button"
                className="win-btn"
                aria-label={maximized ? `Restore ${app.name}` : `Maximize ${app.name}`}
                onClick={() => onToggleMax(app.id)}
              >
                {maximized ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
              </button>
            )}
            <button type="button" className="win-btn win-btn-close" aria-label={`Close ${app.name}`} onClick={() => onClose(app.id)}>
              <X aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="win-body">{children}</div>
        {!fixed && (
          <>
            <span className="win-grip win-grip-e" onPointerDown={(e) => begin(e, "e")} aria-hidden="true" />
            <span className="win-grip win-grip-w" onPointerDown={(e) => begin(e, "w")} aria-hidden="true" />
            <span className="win-grip win-grip-s" onPointerDown={(e) => begin(e, "s")} aria-hidden="true" />
            <span className="win-grip win-grip-se" onPointerDown={(e) => begin(e, "se")} aria-hidden="true" />
            <span className="win-grip win-grip-sw" onPointerDown={(e) => begin(e, "sw")} aria-hidden="true" />
          </>
        )}
      </motion.section>
    </div>
  );
}
