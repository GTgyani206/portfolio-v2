import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import { profile, stats } from "@/lib/data";

export function AboutApp() {
  return (
    <div className="app about">
      <header className="about-head">
        <div className="monogram" aria-hidden="true">
          {profile.initials}
        </div>
        <div>
          <h1 className="about-name">{profile.name}</h1>
          <p className="about-tagline">{profile.tagline}</p>
          <p className="about-meta">
            <span className="status-dot" aria-hidden="true" />
            {profile.status}
            <span className="about-loc">
              <MapPin aria-hidden="true" />
              {profile.location}
            </span>
          </p>
        </div>
      </header>

      <figure className="code-card">
        <figcaption>profile.json</figcaption>
        <pre>
          <code>
            <span className="tok-punct">{"{"}</span>
            {"\n  "}
            <span className="tok-key">&quot;role&quot;</span>: <span className="tok-str">&quot;{profile.role}&quot;</span>,
            {"\n  "}
            <span className="tok-key">&quot;focus&quot;</span>: <span className="tok-str">{JSON.stringify(profile.focus).replace(/,/g, ", ")}</span>,
            {"\n  "}
            <span className="tok-key">&quot;languages&quot;</span>: <span className="tok-str">{JSON.stringify(profile.languages).replace(/,/g, ", ")}</span>,
            {"\n  "}
            <span className="tok-key">&quot;status&quot;</span>: <span className="tok-str">&quot;{profile.status}&quot;</span>,
            {"\n  "}
            <span className="tok-key">&quot;location&quot;</span>: <span className="tok-str">&quot;{profile.location}&quot;</span>
            {"\n"}
            <span className="tok-punct">{"}"}</span>
          </code>
        </pre>
      </figure>

      <dl className="about-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="link-row">
        <li>
          <a className="chip-link" href={profile.github.url} target="_blank" rel="noreferrer">
            <Github aria-hidden="true" />
            GitHub
          </a>
        </li>
        <li>
          <a className="chip-link" href={profile.linkedin.url} target="_blank" rel="noreferrer">
            <Linkedin aria-hidden="true" />
            LinkedIn
          </a>
        </li>
        <li>
          <a className="chip-link" href={`mailto:${profile.email}`}>
            <Mail aria-hidden="true" />
            Email
          </a>
        </li>
      </ul>
    </div>
  );
}
