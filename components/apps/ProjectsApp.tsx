import { ExternalLink, Github } from "lucide-react";
import { profile, projects } from "@/lib/data";

export function ProjectsApp() {
  return (
    <div className="app projects">
      <div className="pathbar">
        <span className="pathbar-path">~/projects</span>
        <span className="pathbar-count">{projects.length} projects</span>
      </div>

      <ul className="project-list">
        {projects.map((p) => (
          <li key={p.id} className="project">
            <div className="project-head">
              <h3>{p.name}</h3>
              <span className="project-status">
                <span className="status-dot" aria-hidden="true" />
                {p.status}
              </span>
            </div>
            <p className="project-desc">{p.description}</p>
            <ul className="tag-list" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
            <div className="project-actions">
              <a className="btn-soft" href={p.link} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" />
                Visit site
              </a>
              <a className="btn-ghost" href={p.gitlink} target="_blank" rel="noreferrer">
                <Github aria-hidden="true" />
                Source
              </a>
            </div>
          </li>
        ))}
      </ul>

      <a className="more-row" href={profile.github.url} target="_blank" rel="noreferrer">
        <Github aria-hidden="true" />
        <span>
          <strong>More on GitHub</strong>
          <span>Experiments, forks and work in progress at {profile.github.handle}</span>
        </span>
      </a>
    </div>
  );
}
