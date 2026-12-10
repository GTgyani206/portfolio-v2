"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile, projects, skillCategories } from "@/lib/data";
import type { AppId } from "@/components/os/apps";

type Entry = { type: "input" | "output" | "error"; content: string };

type TerminalAppProps = {
  /** True while this window is focused: the prompt takes keyboard focus. */
  active: boolean;
  onOpenApp: (id: AppId) => void;
  initialCommands?: string[];
};

const ARCH_ASCII = `
                   -\`
                  .o+\`
                 \`ooo/
                \`+oooo:
               \`+oooooo:
               -+oooooo+:
             \`/:-:++oooo+:
            \`/++++/+++++++:
           \`/++++++++++++++:
          \`/+++ooooooooooooo/\`
         ./ooosssso++osssssso+\`
        .oossssso-\`\`\`\`/ossssss+\`
       -osssssso.      :ssssssso.
      :osssssss/        osssso+++.
     /ossssssss/        +ssssooo/-
   \`/ossssso+/:-        -:/+osssso+-
  \`+sso+:-\`                 \`.-/+oso:
 \`++:.                           \`-/+/
 .\`                                 \`/
`;

const SYSTEM_INFO: [string, string][] = [
  ["OS", "Arch Linux x86_64"],
  ["Kernel", "6.7.0-arch1-1"],
  ["Uptime", "∞"],
  ["Packages", "42 (pacman)"],
  ["Shell", "zsh 5.9"],
  ["DE", "庭 (koi pond)"],
  ["WM", "庭-wm"],
  ["Terminal", "kitty"],
  ["Font", "M PLUS 1 Code"],
  ["CPU", "Intel i7-12700K @ 5.0GHz"],
  ["GPU", "NVIDIA RTX 4090"],
  ["Memory", "32GB / 64GB"],
];

const STATIC: Record<string, string> = {
  ls: "about.md  projects/  skills.json  contact.md  .config/  .secrets/",
  pwd: "/home/gyanendra",
  whoami: "gyanendra",
  uname: "Linux 庭 6.7.0-arch1-1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
  hostname: "庭",
  arch: "x86_64",
};

const COMPLETIONS = ["neofetch", "help", "about", "projects", "skills", "ls", "cat", "cd", "open", "htop", "cmatrix", "clear"];

const APP_ALIASES: Record<string, AppId> = {
  about: "about",
  "about.md": "about",
  projects: "projects",
  "projects/": "projects",
  skills: "skills",
  "skills.json": "skills",
  ".config": "skills",
  contact: "contact",
  "contact.md": "contact",
  terminal: "terminal",
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const line = (cls: string, text: string) => `<span class="${cls}">${text}</span>`;

function neofetch() {
  const info = [
    `${line("t-green t-bold", "gyanendra")}${line("t-gray", "@")}${line("t-koi t-bold", "庭")}`,
    line("t-gray", "──────────────────────"),
    ...SYSTEM_INFO.map(([k, v]) => `${line("t-label", k)}${line("t-gray", ":")} ${v}`),
    "",
    ["--koi", "--moss-500", "--gold", "--sky-ink", "--sakura-ink", "--teal", "--ink"]
      .map((v) => `<span style="color:var(${v})">███</span>`)
      .join(""),
  ];
  return `<div class="neofetch"><pre class="neofetch-art">${ARCH_ASCII}</pre><div class="neofetch-info">${info
    .map((l) => `<div>${l}</div>`)
    .join("")}</div></div>`;
}

function skillsOut() {
  const all = skillCategories.flatMap((c) => c.skills);
  const pad = Math.max(...all.map((s) => s.name.length)) + 2;
  const rows = skillCategories
    .map((cat) => {
      const head = `<div class="t-teal t-bold t-gap">${esc(cat.name)}</div>`;
      const body = cat.skills
        .map((s) => {
          const filled = Math.round(s.level / 5);
          const bar = line("t-green", "█".repeat(filled)) + line("t-faint", "░".repeat(20 - filled));
          return `<div>${line("t-gold", esc(s.name.padEnd(pad)))}${bar} ${line("t-plum", `${s.level}%`)}</div>`;
        })
        .join("");
      return head + body;
    })
    .join("");
  return `<div>${line("t-gray", "// skills.json")}${rows}</div>`;
}

function projectsOut() {
  const rows = projects
    .map(
      (p, i) =>
        `<div class="t-gap">${line("t-green", `[${i + 1}]`)} ${line("t-gold t-bold", esc(p.name))}</div>` +
        `<div class="t-indent">${line("t-gray", "├──")} ${esc(p.description)}</div>` +
        `<div class="t-indent">${line("t-gray", "├──")} ${line("t-plum", esc(p.tech.join(", ")))}</div>` +
        `<div class="t-indent">${line("t-gray", "└──")} <a class="t-link" href="${esc(p.link)}" target="_blank" rel="noreferrer">${esc(p.link)}</a></div>`,
    )
    .join("");
  return `<div>${line("t-gray", "// ~/projects")}${rows}</div>`;
}

function aboutOut() {
  return `<div>
<div>${line("t-gray", "// about.md")}</div>
<div>${line("t-gold", "Name:")} ${esc(profile.name)}</div>
<div>${line("t-gold", "Role:")} Full-Stack Developer &amp; AI Enthusiast</div>
<div>${line("t-gold", "Location:")} ${esc(profile.location)}</div>
<div class="t-gap">Passionate about creating innovative solutions at the intersection of technology and creativity. Specialized in building secure, scalable applications with a focus on user experience.</div>
<div class="t-gap">${line("t-green", "Status:")} ${line("t-green t-bold", `● ${esc(profile.status)}`)}</div>
</div>`.replace(/\n/g, "");
}

function htopOut() {
  return `<div>
<div>${line("t-green", "CPU[")}${line("t-green", "████████")}${line("t-faint", "░░░░░░░░░░")}${line("t-green", "]")} 42.0%</div>
<div>${line("t-blue", "Mem[")}${line("t-blue", "██████████████")}${line("t-faint", "░░░░")}${line("t-blue", "]")} 32.0G/64.0G</div>
<div>${line("t-gold", "Swp[")}${line("t-gold", "██")}${line("t-faint", "░░░░░░░░░░░░░░░░")}${line("t-gold", "]")} 1.2G/8.0G</div>
<div class="t-gap t-bold">  PID USER       CPU% MEM%   TIME+  Command</div>
<div>${line("t-green", " 1337 gyanendra  12.0  0.8 42:00.00 code")}</div>
<div>${line("t-green", " 2048 gyanendra   8.0  0.6 24:00.00 庭-wm")}</div>
<div>${line("t-green", " 3141 gyanendra   4.0  0.4 12:00.00 kitty")}</div>
<div>${line("t-green", " 4096 gyanendra   2.0  0.2  6:00.00 koi-pond")}</div>
<div class="t-gap">${line("t-gold", "Press 'q' to exit (just kidding, this is a fake htop)")}</div>
</div>`.replace(/\n/g, "");
}

function helpOut() {
  const cmds: [string, string][] = [
    ["neofetch", "Display system information"],
    ["about", "Show about me"],
    ["projects", "List all projects"],
    ["skills", "Display skill bars"],
    ["ls", "List files"],
    ["cat [file]", "View file contents"],
    ["open [app]", "Open about, projects, skills or contact"],
    ["htop", "Fake process viewer"],
    ["cmatrix", "Matrix rain effect"],
    ["clear", "Clear terminal"],
  ];
  return `<div>${cmds
    .map(([c, d]) => `<div>${line("t-green", c.padEnd(13))}${line("t-gray", "-")} ${d}</div>`)
    .join("")}<div class="t-gap">${line("t-gold", 'Tip: try "sudo rm -rf /" for fun')}</div></div>`;
}

export function TerminalApp({ active, onOpenApp, initialCommands = ["neofetch"] }: TerminalAppProps) {
  const [history, setHistory] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const [matrix, setMatrix] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const run = useCallback(
    (raw: string): Entry | null => {
      const parts = raw.trim().toLowerCase().split(/\s+/);
      const command = parts[0];
      const arg = parts[1] ?? "";

      const openApp = (id: AppId | undefined, label: string) => {
        if (!id) return { type: "error" as const, content: line("t-red", `${label}: ${esc(arg)}: No such file or directory`) };
        onOpenApp(id);
        return { type: "output" as const, content: line("t-green", `Opening ${id}...`) };
      };

      switch (command) {
        case "":
          return { type: "output", content: "" };
        case "neofetch":
          return { type: "output", content: neofetch() };
        case "skills":
        case "skill":
          return { type: "output", content: skillsOut() };
        case "projects":
        case "project":
          return { type: "output", content: projectsOut() };
        case "about":
          return { type: "output", content: aboutOut() };
        case "htop":
        case "top":
          return { type: "output", content: htopOut() };
        case "date":
          return { type: "output", content: esc(new Date().toString()) };
        case "cat":
          if (arg === "about.md" || arg === "about") return { type: "output", content: aboutOut() };
          if (arg === "skills.json" || arg === "skills") return { type: "output", content: skillsOut() };
          if (arg === ".secrets/password.txt") return { type: "output", content: line("t-red", "Nice try! 😏") };
          return { type: "error", content: line("t-red", `cat: ${esc(arg || "?")}: No such file or directory`) };
        case "cd":
          if (!arg || arg === "~") return { type: "output", content: line("t-gray", "Already home.") };
          return openApp(APP_ALIASES[arg], "cd");
        case "open":
        case "xdg-open":
          return openApp(APP_ALIASES[arg], command);
        case "clear":
        case "cls":
          setHistory([]);
          return null;
        case "cmatrix":
          setMatrix(true);
          window.setTimeout(() => setMatrix(false), 5000);
          return { type: "output", content: line("t-green", "Starting cmatrix... (auto-stops in 5s)") };
        case "sudo":
          if (parts.slice(1).join(" ").includes("rm -rf")) {
            return {
              type: "error",
              content: `<div>${line("t-red t-bold", "CRITICAL ERROR")}</div><div>${line("t-red", "rm: cannot remove '/': Operation not permitted")}</div><div>${line("t-gold", "Nice try! The portfolio is protected by:")}</div><div>${line("t-green", "  ✓ Common sense")}</div><div>${line("t-green", "  ✓ Good vibes")}</div><div>${line("t-green", "  ✓ This being a fake terminal")}</div>`,
            };
          }
          return {
            type: "error",
            content: `<div>${line("t-gold", "[sudo] password for gyanendra: ******")}</div><div>${line("t-red", "sudo: 3 incorrect password attempts")}</div>`,
          };
        case "exit":
        case "quit":
          return {
            type: "output",
            content: `<div>${line("t-gold", "Why would you want to leave? 🥺")}</div><div>${line("t-gray", "Use the close button on this window if you really must.")}</div>`,
          };
        case "help":
        case "man":
        case "--help":
        case "-h":
          return { type: "output", content: helpOut() };
        default:
          if (STATIC[command]) return { type: "output", content: esc(STATIC[command]) };
          return {
            type: "error",
            content: `<div>${line("t-red", `zsh: command not found: ${esc(command)}`)}</div><div>${line("t-gray", "Type 'help' for available commands")}</div>`,
          };
      }
    },
    [onOpenApp],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = run(input);
    if (result) setHistory((h) => [...h, { type: "input", content: input }, result]);
    if (input.trim()) setPast((p) => [...p, input]);
    setInput("");
    setCursor(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!past.length) return;
      const next = cursor === -1 ? past.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(past[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cursor === -1) return;
      const next = cursor + 1;
      setCursor(next >= past.length ? -1 : next);
      setInput(next >= past.length ? "" : past[next]);
    } else if (e.key === "Tab") {
      e.preventDefault();
      const hits = COMPLETIONS.filter((c) => c.startsWith(input.toLowerCase()));
      if (hits.length === 1) setInput(hits[0]);
    } else if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      setHistory([]);
    }
  };

  useEffect(() => {
    setHistory(
      initialCommands.flatMap((cmd) => {
        const result = run(cmd);
        return result ? [{ type: "input" as const, content: cmd }, result] : [];
      }),
    );
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [history]);

  // Take focus when the window is focused, but never pop a phone keyboard uninvited.
  useEffect(() => {
    if (active && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, [active]);

  const prompt = (
    <span className="prompt" aria-hidden="true">
      <span className="t-green t-bold">gyanendra</span>
      <span className="t-gray">@</span>
      <span className="t-koi t-bold" lang="ja">
        庭
      </span>
      <span className="t-gray">:</span>
      <span className="t-blue">~</span>
      <span className="t-plum t-bold"> $ </span>
    </span>
  );

  return (
    <div
      className="terminal"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
      }}
    >
      {matrix && (
        <div className="cmatrix" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${9 + Math.random() * 9}px`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            >
              {String.fromCharCode(0x30a0 + Math.floor(Math.random() * 96))}
            </span>
          ))}
        </div>
      )}
      <div ref={outputRef} className="terminal-scroll" role="log" aria-live="polite">
        {history.map((entry, i) =>
          entry.type === "input" ? (
            <div key={i} className="terminal-line">
              {prompt}
              <span>{entry.content}</span>
            </div>
          ) : (
            <div key={i} className="terminal-out" dangerouslySetInnerHTML={{ __html: entry.content }} />
          ),
        )}
        <form onSubmit={submit} className="terminal-line">
          {prompt}
          <label className="sr-only" htmlFor="terminal-input">
            Terminal command
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            className="terminal-input"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </form>
      </div>
    </div>
  );
}
