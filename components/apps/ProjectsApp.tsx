import { ExternalLink, Github, Sparkles } from "lucide-react";
import { apify, apifyActorUrl, apifyActors, profile, projects } from "@/lib/data";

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

      <div className="pathbar pathbar-section">
        <span className="pathbar-path">~/projects/apify</span>
        <span className="pathbar-count">{apifyActors.length} actors</span>
      </div>

      <ul className="project-list">
        {apifyActors.map((a) => (
          <li key={a.slug} className="project">
            <div className="project-head">
              <h3>{a.name}</h3>
            </div>
            <p className="project-desc">{a.description}</p>
            <ul className="tag-list" aria-label="Platform">
              <li className="tag">Apify Store</li>
            </ul>
            <div className="project-actions">
              <a className="btn-soft" href={apifyActorUrl(a.slug)} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" />
                Try it on Apify
              </a>
            </div>
          </li>
        ))}
      </ul>

      <a className="more-row" href={apify.signUpUrl} target="_blank" rel="noreferrer">
        <Sparkles aria-hidden="true" />
        <span>
          <strong>New to Apify?</strong>
          <span>The free plan gives you $5 of usage every month, with no credit card needed. (Referral link)</span>
        </span>
      </a>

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
