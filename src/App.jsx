import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import { motion } from 'framer-motion'
import Scene from './components/Scene.jsx'
import Cursor from './components/Cursor.jsx'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import { Reveal, SplitText, Magnetic, Tilt, Counter } from './components/ui.jsx'
import { LINKS as SITE, PROJECT_LINKS } from './config.js'
import './app.css'

const PROJECTS = [
  {
    num: '01',
    title: 'Foodies',
    desc: 'Full-stack food-ordering platform with modular REST APIs — catalog, cart, checkout, and real-time order tracking. Razorpay integrated end-to-end with idempotent retry logic and webhook callbacks.',
    points: [
      'JWT auth with role-based access control (RBAC)',
      'MongoDB indexing + pagination for low-latency endpoints',
      'Media offloaded to AWS S3 for a stateless backend',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'MongoDB', 'AWS S3'],
    link: PROJECT_LINKS.foodies,
  },
  {
    num: '02',
    title: 'Cloud Share',
    desc: 'Modular file-sharing platform with configurable public/private access control and shareable, auth-protected links. Subscription and payment workflows built for extensibility.',
    points: [
      'Razorpay subscription tiers without touching core logic',
      'Clean separation-of-concerns, independently testable',
      'Auth + payment flows validated across edge cases',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'MongoDB'],
    link: PROJECT_LINKS.cloudShare,
  },
  {
    num: '03',
    title: 'Smart City Traveller',
    desc: 'Android app surfacing real-time city insights — hospitals, hotels, and tourist attractions — powered by the Foursquare API, with categorized search and map-based navigation.',
    points: [
      'Foursquare API integration for live venue data',
      'Categorized search to explore cities efficiently',
      'Map-based navigation for on-the-go discovery',
    ],
    stack: ['Java', 'Android Studio', 'Spring Boot', 'Foursquare API'],
    link: PROJECT_LINKS.smartCity,
  },
]

const SKILLS = [
  ['Languages', ['Java', 'Python', 'C++', 'SQL', 'HTML', 'CSS']],
  ['Backend & APIs', ['Spring Boot', 'Django REST', 'JWT Auth', 'AI Integration', 'Docker', 'AWS S3', 'Query Optimization']],
  ['Databases', ['MongoDB', 'SQL', 'NoSQL Design']],
  ['Security', ['XSS Remediation', 'Injection', 'Rate Limiting', 'File-Upload Hardening', 'VAPT Analysis']],
  ['Core CS', ['DSA', 'OOP', 'System Design', 'OS', 'DBMS', 'SDLC']],
  ['Certifications', ['DSA · Microsoft', 'AI & ML · Microsoft', 'Python · Meta', 'Django · Meta']],
]

const EDU = [
  ['B.Tech, Computer Science Engineering — Bennett University', 'GPA 8.1 · 2026'],
  ["XII — Rao's Junior College, Nandyala, AP", '92.9% · 2022'],
  ['X — Sri Chaitanya Techno School, AP', '10.0 · 2020'],
]

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    let raf
    const loop = (t) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  return (
    <>
      <Loader onDone={() => setReady(true)} />
      <Cursor />
      <Scene />
      <div className="grain" />
      <ScrollProgress />
      <Nav />

      <div className="app">
        {/* HERO */}
        <section className="hero" id="hero">
          <div className="hero__content">
            <motion.div
              className="hero__badge"
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2, duration: 0.7 }}
            >
              <span className="pulse" /> Available for new roles · 2026
            </motion.div>

            <h1 className="hero__title">
              <span className="line">
                <motion.span
                  initial={{ y: '110%' }}
                  animate={ready ? { y: 0 } : {}}
                  transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  Panyam
                </motion.span>
              </span>
              <span className="line">
                <motion.span
                  className="grad"
                  initial={{ y: '110%' }}
                  animate={ready ? { y: 0 } : {}}
                  transition={{ delay: 0.48, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  Karthikeya
                </motion.span>
              </span>
            </h1>

            <motion.p
              className="hero__sub"
              initial={{ opacity: 0 }}
              animate={ready ? { opacity: 1 } : {}}
              transition={{ delay: 0.75, duration: 0.8 }}
            >
              Software Engineer building <em>secure</em>, <em>scalable</em> backend systems —
              from architecture to deployment-ready code.
            </motion.p>

            <motion.div
              className="hero__tags"
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.9, duration: 0.7 }}
            >
              <span>Java · Spring Boot</span>
              <span>Python · Django</span>
              <span>Security · VAPT</span>
              <span>REST · SQL/NoSQL</span>
            </motion.div>

            <motion.div
              className="hero__actions"
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 1.05, duration: 0.7 }}
            >
              <Magnetic>
                <a href="#work" className="btn btn--primary" data-hover
                   onClick={(e) => { e.preventDefault(); document.getElementById('work').scrollIntoView({ behavior: 'smooth' }) }}>
                  <span>View my work</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href={SITE.resume} className="btn btn--ghost" data-hover download={SITE.resumeDownloadName}>
                  <span>Download résumé ↓</span>
                </a>
              </Magnetic>
            </motion.div>
          </div>

          <div className="hero__scroll">
            <span>Scroll</span>
            <div className="hero__scroll-line"><i /></div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="marquee__group">
                <span>Backend Engineering</span><i>✦</i>
                <span>Security Remediation</span><i>✦</i>
                <span>Full-Stack Development</span><i>✦</i>
                <span>System Design</span><i>✦</i>
              </span>
            ))}
          </div>
        </div>

        {/* ABOUT */}
        <section className="section about" id="about">
          <div className="section-head">
            <span className="section-idx">01</span>
            <h2 className="section-title"><SplitText text="About" /></h2>
          </div>
          <div className="about__grid">
            <Reveal className="about__lead" as="p">
              Computer Science Engineering student (B.Tech, 2026) with hands-on experience
              securing and building production backend systems. Currently a Software Engineering
              Intern — remediating critical security vulnerabilities and shipping full-stack
              features on live production applications.
            </Reveal>
            <div className="about__stats">
              <Reveal className="stat" delay={0.05}><b><Counter to={30} suffix="+" /></b><span>vulnerabilities remediated</span></Reveal>
              <Reveal className="stat" delay={0.12}><b><Counter to={6} /></b><span>production apps hardened</span></Reveal>
              <Reveal className="stat" delay={0.19}><b><Counter to={8.1} decimals={1} /></b><span>GPA · Bennett University</span></Reveal>
              <Reveal className="stat" delay={0.26}><b><Counter to={4} /></b><span>professional certifications</span></Reveal>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section className="section experience" id="experience">
          <div className="section-head">
            <span className="section-idx">02</span>
            <h2 className="section-title"><SplitText text="Experience" /></h2>
          </div>
          <Reveal className="tl-item">
            <div className="tl-item__meta">
              <span className="tl-item__date">May 2026 — Present</span>
              <span className="tl-item__badge">Current</span>
            </div>
            <div className="tl-item__body">
              <h3>Software Engineering Intern <em>· Dataflow Group</em></h3>
              <ul>
                <li>Identified and remediated <b>30+ security vulnerabilities</b> across 6 production applications following a third-party VAPT audit — stored XSS, HTML/iframe injection, missing rate limiting, and malicious file-upload handling.</li>
                <li>Enhanced an internal Freshdesk-integrated support tool powered by the <b>Google Gemini API</b>, redesigning prompt and context-handling logic to cut AI operational costs without degrading quality.</li>
                <li>Designed and built a full-stack <b>issue-verification &amp; SLA-tracking platform</b> from scratch — auto-routing, collaboration, and automated email notifications at each stage.</li>
                <li>Built a manager/admin <b>analytics dashboard</b> to monitor team performance, SLA adherence, and turnaround time for leadership visibility.</li>
                <li>Shipped feature enhancements and bug fixes on a live production <b>Django/React</b> codebase.</li>
              </ul>
            </div>
          </Reveal>
        </section>

        {/* WORK */}
        <section className="section work" id="work">
          <div className="section-head">
            <span className="section-idx">03</span>
            <h2 className="section-title"><SplitText text="Selected Work" /></h2>
          </div>
          <div className="projects">
            {PROJECTS.map((p, i) => (
              <Reveal key={p.num} delay={i * 0.08}>
                <Tilt className="project">
                  <div className="project__num">{p.num}</div>
                  <div className="project__content">
                    <h3 className="project__title" data-hover>{p.title}</h3>
                    <p className="project__desc">{p.desc}</p>
                    <ul className="project__points">
                      {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                    <div className="project__stack">
                      {p.stack.map((s) => <span key={s}>{s}</span>)}
                    </div>
                  </div>
                  <a className="project__link" href={p.link} target="_blank" rel="noopener" data-hover>
                    <span>GitHub</span>
                    <svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" strokeWidth="2" d="M7 17L17 7M17 7H8M17 7v9" /></svg>
                  </a>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        {/* SKILLS */}
        <section className="section skills" id="skills">
          <div className="section-head">
            <span className="section-idx">04</span>
            <h2 className="section-title"><SplitText text="Skills & Stack" /></h2>
          </div>
          <div className="skills__grid">
            {SKILLS.map(([title, chips], i) => (
              <Reveal key={title} className="skill-card" delay={i * 0.05}>
                <h4>{title}</h4>
                <div className="chips">
                  {chips.map((c) => <span key={c}>{c}</span>)}
                </div>
              </Reveal>
            ))}
          </div>

          <div className="edu">
            <Reveal as="h3" className="edu__head">Education</Reveal>
            {EDU.map(([t, v], i) => (
              <Reveal key={t} className="edu__row" delay={i * 0.06}>
                <span className="edu__t">{t}</span>
                <span className="edu__v">{v}</span>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section className="section contact" id="contact">
          <div className="contact__inner">
            <Reveal as="p" className="contact__eyebrow">Have a role or a project?</Reveal>
            <h2 className="contact__title"><SplitText text="Let's build something solid." /></h2>
            <Magnetic strength={0.2}>
              <a href={`mailto:${SITE.email}`} className="contact__mail" data-hover>
                {SITE.email}
              </a>
            </Magnetic>
            <Reveal className="contact__links">
              <a href={`tel:${SITE.phoneRaw}`} data-hover>{SITE.phone}</a>
              <a href={SITE.github} target="_blank" rel="noopener" data-hover>GitHub</a>
              <a href={SITE.linkedin} target="_blank" rel="noopener" data-hover>LinkedIn</a>
              <a href={SITE.resume} download={SITE.resumeDownloadName} data-hover>Résumé ↓</a>
            </Reveal>
          </div>
          <footer className="footer">
            <span>© 2026 Panyam Karthikeya</span>
            <span>Built with React · Three.js · Framer Motion</span>
          </footer>
        </section>
      </div>
    </>
  )
}

function ScrollProgress() {
  const [w, setW] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setW(h > 0 ? (window.scrollY / h) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <div className="scroll-progress" style={{ width: `${w}%` }} />
}
