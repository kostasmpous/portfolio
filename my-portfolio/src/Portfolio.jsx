import { useEffect, useState } from 'react'
import { ArrowUpRight, Cloud, Gauge, Layers, Plug, Search, Shield, Sparkles } from 'lucide-react'
import avatar from './assets/avatar.webp'
import portrait from './assets/portrait.webp'
import {
  about, certifications, education, experience, profile, projects, skills,
} from './data'

const AREAS = {
  ai: { label: 'AI engineering', color: 'var(--warm)', tint: 'var(--ember-100)' },
  salesforce: { label: 'Salesforce', color: 'var(--accent)', tint: 'var(--sky-100)' },
  data: { label: 'Data & search', color: 'var(--green)', tint: 'var(--meadow-100)' },
}
const ICONS = { cloud: Cloud, plug: Plug, shield: Shield, gauge: Gauge, layers: Layers, search: Search, sparkles: Sparkles }

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap">
        <a href="#top" className="brand">
          <img src={avatar} alt="" width="32" height="32" />
          {profile.name}
        </a>
        <ul className="links">
          <li><a href="#work">Work</a></li>
          <li><a href="#experience">Experience</a></li>
          <li><a href="#about">About</a></li>
        </ul>
        <a href="#contact" className="btn primary">Contact</a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <span className="status"><i />{profile.status}</span>
          <h1>{profile.headline.before}{profile.headline.em && <em>{profile.headline.em}</em>}{profile.headline.after}</h1>
          <p className="lede">{profile.lede}</p>
          <div className="ctas">
            <a href="#work" className="btn primary">View my work</a>
            <a href={profile.links.github} className="btn" target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <ul className="meta">
            {profile.meta.map((m) => (
              <li key={m.text}>{m.strong && <b>{m.strong}</b>} {m.text}</li>
            ))}
          </ul>
        </div>
        <figure className="portrait">
          <img
            src={portrait}
            alt={`Illustrated portrait of ${profile.name}`}
            width="640"
            height="800"
            fetchPriority="high"
          />
        </figure>
      </div>
    </section>
  )
}

function ProjectCard({ p }) {
  const area = AREAS[p.area] ?? AREAS.ai
  const Icon = ICONS[p.icon] ?? Sparkles
  return (
    <li className="card">
      <div className="shot" style={{ '--tint': area.tint, '--tone': area.color }} aria-hidden="true">
        <Icon size={44} strokeWidth={1.5} />
        <span>{p.context}</span>
      </div>
      <div className="body">
        <div className="row">
          <span className="area"><i style={{ background: area.color }} />{area.label}</span>
          <span>{p.year}</span>
        </div>
        <h3>
          {p.url
            ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a>
            : p.title}
        </h3>
        <p className="desc">{p.desc}</p>
        <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </li>
  )
}

// Projects come from Salesforce (GET /api/projects) when it is configured and has records
// marked "Show on Website"; otherwise the static list in data.js stays on screen.
function useProjects() {
  const [items, setItems] = useState(projects)
  useEffect(() => {
    const ctrl = new AbortController()
    fetch('/api/projects', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (Array.isArray(d?.projects) && d.projects.length) setItems(d.projects) })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])
  return items
}

function Work() {
  const items = useProjects()
  return (
    <section className="block" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="head"><h2 id="work-h">Selected work</h2><p>Salesforce delivery, and AI built on top of it</p></div>
        <ul className="grid">{items.map((p) => <ProjectCard key={p.id ?? p.title} p={p} />)}</ul>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section className="block" id="experience" aria-labelledby="exp-h">
      <div className="wrap">
        <div className="head">
          <h2 id="exp-h">Experience</h2>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">Full history on LinkedIn →</a>
        </div>
        <ol className="jobs">
          {experience.map((j) => (
            <li key={j.role + j.period}>
              <h3>{j.role} <span>· {j.org}</span></h3>
              <time>{j.period}</time>
              <p>{j.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="block" id="about" aria-labelledby="about-h">
      <div className="wrap">
        <div className="head"><h2 id="about-h">About</h2></div>
        <div className="split">
          <div className="about">{about.map((t) => <p key={t.slice(0, 20)}>{t}</p>)}</div>
          <div className="facts">
            <div>
              <h3>Education</h3>
              <ul>{education.map((e) => <li key={e.title}><b>{e.title}</b><span>{e.meta}</span></li>)}</ul>
            </div>
            <div>
              <h3>Certifications</h3>
              <ul>{certifications.map((c) => <li key={c}><b>{c}</b></li>)}</ul>
            </div>
            <div>
              <h3>Skills</h3>
              <ul className="chips">{skills.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ContactForm() {
  // idle | sending | sent | error
  const [status, setStatus] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return <p className="form-note" role="status">Thanks, your message is in. I&apos;ll get back to you soon.</p>
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="cf-name">Name</label>
        <input id="cf-name" name="name" autoComplete="name" required maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="cf-email">Email</label>
        <input id="cf-email" name="email" type="email" autoComplete="email" required maxLength={80} />
      </div>
      <div className="field wide">
        <label htmlFor="cf-company">Company <span>(optional)</span></label>
        <input id="cf-company" name="company" autoComplete="organization" maxLength={255} />
      </div>
      <div className="field wide">
        <label htmlFor="cf-message">Message</label>
        <textarea id="cf-message" name="message" rows={5} required maxLength={5000} />
      </div>
      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="wide form-actions">
        <button type="submit" className="btn" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        {status === 'error' && (
          <p className="form-note" role="alert">
            That didn&apos;t go through. Please email me at{' '}
            <a href={`mailto:${profile.email}`}>{profile.email}</a> instead.
          </p>
        )}
      </div>
    </form>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <section className="contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <div className="cta">
          <h2 id="contact-h">Need a Salesforce developer who can bring AI into your org?</h2>
          <p>Send a message below or email me directly. I usually reply within a day.</p>
          <ContactForm />
          <div className="ctas">
            <a href={`mailto:${profile.email}`} className="btn ghost">{profile.email}</a>
            <button type="button" className="btn ghost" onClick={copy} aria-live="polite">
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <ul>
          <li><a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
    </footer>
  )
}

export default function Portfolio() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
