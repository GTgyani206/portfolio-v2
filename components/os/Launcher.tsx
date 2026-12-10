"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github, Linkedin, Mail, Search } from "lucide-react";
import { profile } from "@/lib/data";
import { APP_ORDER, APPS, type AppId } from "./apps";

type LauncherProps = {
  open: boolean;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
};

const LINKS = [
  { name: "GitHub", href: profile.github.url, icon: Github, keywords: "code repos source" },
  { name: "LinkedIn", href: profile.linkedin.url, icon: Linkedin, keywords: "career work" },
  { name: "Email", href: `mailto:${profile.email}`, icon: Mail, keywords: "mail contact" },
];

function matches(query: string, ...fields: string[]) {
  const q = query.trim().toLowerCase();
  return !q || fields.some((f) => f.toLowerCase().includes(q));
}

export function Launcher({ open, onClose, onOpenApp }: LauncherProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const restore = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      restore?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const apps = useMemo(
    () => APP_ORDER.filter((id) => matches(query, APPS[id].name, APPS[id].keywords)),
    [query],
  );
  const links = useMemo(() => LINKS.filter((l) => matches(query, l.name, l.keywords)), [query]);

  const launch = (id: AppId) => {
    onOpenApp(id);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="launcher-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Launcher"
            className="launcher glass"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
          >
            <label className="launcher-search">
              <Search aria-hidden="true" />
              <span className="sr-only">Search apps and links</span>
              <input
                ref={inputRef}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (apps[0]) launch(apps[0]);
                    else if (links[0]) window.open(links[0].href, "_blank", "noreferrer");
                  }
                }}
                placeholder="Search apps and links"
                spellCheck={false}
                autoComplete="off"
              />
            </label>

            {apps.length > 0 && (
              <ul className="launcher-grid">
                {apps.map((id) => {
                  const app = APPS[id];
                  const Icon = app.icon;
                  return (
                    <li key={id}>
                      <button type="button" className="launcher-app" onClick={() => launch(id)}>
                        <span className="app-glyph app-glyph-lg" style={{ background: app.tint.bg, color: app.tint.fg }}>
                          <Icon aria-hidden="true" />
                        </span>
                        <span>{app.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {links.length > 0 && (
              <ul className="launcher-links">
                {links.map((l) => (
                  <li key={l.name}>
                    <a href={l.href} target={l.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="launcher-link">
                      <l.icon aria-hidden="true" />
                      {l.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {apps.length === 0 && links.length === 0 && (
              <p className="launcher-empty">Nothing matches “{query}”. Try “projects” or “email”.</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
