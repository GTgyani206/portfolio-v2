import { Brain, Code, Cpu, Database, Globe, type LucideIcon } from "lucide-react";
import { skillCategories, type SkillCategory } from "@/lib/data";

const ICONS: Record<SkillCategory["id"], LucideIcon> = {
  languages: Code,
  frontend: Globe,
  backend: Database,
  genai: Brain,
  devops: Cpu,
};

const SEGMENTS = 20;

function Meter({ level }: { level: number }) {
  const filled = Math.round((level / 100) * SEGMENTS);
  return (
    <span className="meter" aria-hidden="true">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} data-on={i < filled} />
      ))}
    </span>
  );
}

export function SkillsApp() {
  return (
    <div className="app skills">
      {skillCategories.map((cat) => {
        const Icon = ICONS[cat.id];
        return (
          <section key={cat.id} className="skill-group" aria-labelledby={`skill-${cat.id}`}>
            <h3 id={`skill-${cat.id}`}>
              <Icon aria-hidden="true" />
              {cat.name}
            </h3>
            <ul>
              {cat.skills.map((s) => (
                <li key={s.name} className="skill-row">
                  <span className="skill-name">{s.name}</span>
                  <Meter level={s.level} />
                  <span className="skill-pct">{s.level}%</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
