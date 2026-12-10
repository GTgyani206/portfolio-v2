"use client";

import { Github, Linkedin } from "lucide-react";
import { profile } from "@/lib/data";
import { APP_ORDER, APPS, type AppId } from "./apps";

type DockProps = {
  running: Set<AppId>;
  focused: AppId | null;
  onActivate: (id: AppId) => void;
};

export function Dock({ running, focused, onActivate }: DockProps) {
  return (
    <nav className="dock glass" aria-label="Dock">
      <ul className="dock-list">
        {APP_ORDER.map((id) => {
          const app = APPS[id];
          const Icon = app.icon;
          const state = focused === id ? "focused" : running.has(id) ? "running" : "idle";
          return (
            <li key={id}>
              <button
                type="button"
                className="dock-item"
                data-state={state}
                onClick={() => onActivate(id)}
                aria-label={app.name}
                aria-current={focused === id ? "true" : undefined}
              >
                <span className="app-glyph" style={{ background: app.tint.bg, color: app.tint.fg }}>
                  <Icon aria-hidden="true" />
                </span>
                <span className="dock-tip" aria-hidden="true">
                  {app.name}
                </span>
              </button>
            </li>
          );
        })}
        <li className="dock-sep" aria-hidden="true" />
        <li className="dock-external">
          <a className="dock-item" href={profile.github.url} target="_blank" rel="noreferrer" aria-label="GitHub (opens in a new tab)">
            <span className="app-glyph app-glyph-plain">
              <Github aria-hidden="true" />
            </span>
            <span className="dock-tip" aria-hidden="true">
              GitHub
            </span>
          </a>
        </li>
        <li className="dock-external">
          <a className="dock-item" href={profile.linkedin.url} target="_blank" rel="noreferrer" aria-label="LinkedIn (opens in a new tab)">
            <span className="app-glyph app-glyph-plain">
              <Linkedin aria-hidden="true" />
            </span>
            <span className="dock-tip" aria-hidden="true">
              LinkedIn
            </span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
