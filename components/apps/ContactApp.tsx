"use client";

import { useState } from "react";
import { Github, Linkedin, Mail, Send } from "lucide-react";
import { profile } from "@/lib/data";

export function ContactApp() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [opened, setOpened] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  // No backend: hand the message to the visitor's own mail app, already written.
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `Portfolio message from ${form.name}`;
    const body = `${form.message}\n\n${form.name}\n${form.email}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <div className="app contact">
      <div className="contact-main">
        <h2 className="app-heading">Get in touch</h2>
        <p className="app-lede">Let&apos;s build something together. I usually reply within a day.</p>

        <form className="form" onSubmit={send}>
          <label className="field">
            <span>Name</span>
            <input required autoComplete="name" value={form.name} onChange={update("name")} placeholder="Your name" />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              placeholder="you@example.com"
            />
          </label>
          <label className="field">
            <span>Message</span>
            <textarea required rows={5} value={form.message} onChange={update("message")} placeholder="What are you working on?" />
          </label>
          <button type="submit" className="btn-primary">
            <Send aria-hidden="true" />
            Send message
          </button>
          <p className="form-note" role="status">
            {opened ? "Your email app should be open with the message ready to send." : "Opens your email app with the message filled in."}
          </p>
        </form>
      </div>

      <aside className="contact-side" aria-label="Other ways to reach me">
        <a className="contact-link" href={`mailto:${profile.email}`}>
          <Mail aria-hidden="true" />
          <span>
            <strong>Email</strong>
            <span className="contact-handle">{profile.email}</span>
          </span>
        </a>
        <a className="contact-link" href={profile.github.url} target="_blank" rel="noreferrer">
          <Github aria-hidden="true" />
          <span>
            <strong>GitHub</strong>
            <span className="contact-handle">{profile.github.handle}</span>
          </span>
        </a>
        <a className="contact-link" href={profile.linkedin.url} target="_blank" rel="noreferrer">
          <Linkedin aria-hidden="true" />
          <span>
            <strong>LinkedIn</strong>
            <span className="contact-handle">{profile.linkedin.handle}</span>
          </span>
        </a>
        <dl className="contact-facts">
          <div>
            <dt>Response time</dt>
            <dd>Under 24 hours</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>{profile.status}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
