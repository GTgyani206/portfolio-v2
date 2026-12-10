import { FolderGit2, Gauge, Mail, SquareTerminal, User, type LucideIcon } from "lucide-react";

export type AppId = "about" | "projects" | "skills" | "contact" | "terminal";

export type AppMeta = {
  id: AppId;
  name: string;
  title: string;
  icon: LucideIcon;
  /** Tile background and glyph colour, used by the dock, desktop and launcher. */
  tint: { bg: string; fg: string };
  size: { w: number; h: number };
  keywords: string;
};

export const APPS: Record<AppId, AppMeta> = {
  about: {
    id: "about",
    name: "About",
    title: "About me",
    icon: User,
    tint: { bg: "#f6dde4", fg: "#a8425f" },
    size: { w: 540, h: 620 },
    keywords: "profile bio me who",
  },
  projects: {
    id: "projects",
    name: "Projects",
    title: "Projects",
    icon: FolderGit2,
    tint: { bg: "#dbead2", fg: "#3a7049" },
    size: { w: 820, h: 600 },
    keywords: "work portfolio code repos",
  },
  skills: {
    id: "skills",
    name: "Skills",
    title: "Skills",
    icon: Gauge,
    tint: { bg: "#f5e6c3", fg: "#8a5f10" },
    size: { w: 760, h: 620 },
    keywords: "stack languages tools",
  },
  contact: {
    id: "contact",
    name: "Contact",
    title: "Contact",
    icon: Mail,
    tint: { bg: "#d5e8f2", fg: "#2b6585" },
    size: { w: 720, h: 600 },
    keywords: "email message hire reach",
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    title: "gyanendra@庭: ~",
    icon: SquareTerminal,
    tint: { bg: "#1d3634", fg: "#cfe8e2" },
    size: { w: 640, h: 460 },
    keywords: "shell console zsh kitty neofetch",
  },
};

export const APP_ORDER: AppId[] = ["about", "projects", "skills", "contact", "terminal"];
