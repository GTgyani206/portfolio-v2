// Single source of truth for portfolio content. Windows and the terminal both read from here.

export const profile = {
  name: "Gyanendra Thakur",
  initials: "GT",
  tagline: "A coder trying to bring some impact",
  role: "Full-Stack Developer",
  focus: ["Web Dev", "Gen AI", "Automation", "Open Source"],
  languages: ["TypeScript", "Python", "Rust"],
  status: "Available for hire",
  location: "India",
  email: "gyanendrathakur4135stella@gmail.com",
  github: { url: "https://github.com/GTgyani206", handle: "@GTgyani206" },
  linkedin: {
    url: "https://www.linkedin.com/in/gyanedrathakur/",
    handle: "/in/gyanedrathakur",
  },
};

export const stats = [
  { value: "500+", label: "Commits" },
  { value: "10+", label: "Projects" },
  { value: "∞", label: "Coffee" },
];

export type Project = {
  id: string;
  name: string;
  description: string;
  tech: string[];
  status: string;
  link: string;
  gitlink: string;
};

export const projects: Project[] = [
  {
    id: "IECS26",
    name: "IEEE IECS26",
    description: "Official conference website for IEEE IECS",
    tech: ["Next.js", "Tailwind", "TypeScript"],
    status: "Production",
    link: "https://iecs26.com/",
    gitlink: "https://github.com/GTgyani206/",
  },
  {
    id: "VORTEX-lang",
    name: "VORTEX-lang",
    description: "GPU-accelerated language in Rust",
    tech: ["Rust", "WASM"],
    status: "Production",
    link: "https://vortex-lang.onrender.com",
    gitlink: "https://github.com/GTgyani206/VORTEX-lang",
  },
  {
    id: "do-sakhi",
    name: "Do Sakhi",
    description: "AI-powered storyteller",
    tech: ["OpenAI", "Next.js", "WebSocket"],
    status: "Production",
    link: "https://animegirl-bogy.onrender.com",
    gitlink: "https://github.com/GTgyani206/animeGirl",
  },
  {
    id: "vibe-code",
    name: "Windows XP Bot",
    description: "Retro 90s chatbot experience",
    tech: ["YouWare", "Creativity"],
    status: "Production",
    link: "https://lmdmlyep2u.app.youware.com/",
    gitlink: "https://www.youware.com/profile/XVuQJ807ZfWm6H4DqPWYPWFK4ZY2",
  },
];

export type SkillCategory = {
  id: "languages" | "frontend" | "backend" | "genai" | "devops";
  name: string;
  skills: { name: string; level: number }[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    name: "Languages",
    skills: [
      { name: "Javascript", level: 95 },
      { name: "Java", level: 85 },
      { name: "Rust", level: 75 },
      { name: "Python", level: 60 },
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    skills: [
      { name: "React", level: 92 },
      { name: "NextJS", level: 70 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Framer Motion", level: 85 },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    skills: [
      { name: "Node.js", level: 88 },
      { name: "PostgreSQL", level: 80 },
      { name: "MongoDB", level: 78 },
      { name: "Redis", level: 70 },
    ],
  },
  {
    id: "genai",
    name: "GenAI",
    skills: [
      { name: "OpenAI/LLMs", level: 85 },
      { name: "LangChain", level: 75 },
      { name: "Neo4j", level: 60 },
    ],
  },
  {
    id: "devops",
    name: "DevOps",
    skills: [
      { name: "Docker", level: 82 },
      { name: "Kubernetes", level: 65 },
      { name: "CI/CD", level: 80 },
      { name: "AWS/GCP", level: 72 },
    ],
  },
];
