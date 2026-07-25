import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LINKS as SITE } from '../config.js'

const LINKS = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['work', 'Work'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <motion.header
        className={`nav ${scrolled ? 'nav--solid' : ''}`}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <a className="nav__logo" data-hover onClick={() => go('hero')}>
          PK<span className="dot">.</span>
        </a>
        <nav className="nav__links">
          {LINKS.map(([id, label]) => (
            <a key={id} data-hover onClick={() => go(id)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          <a className="nav__resume" data-hover href={SITE.resume} download={SITE.resumeDownloadName}>
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
            </svg>
            Resume
          </a>
          <a className="nav__cta" data-hover href={`mailto:${SITE.email}`}>
            Let's talk
          </a>
        </div>
        <button
          className={`nav__burger ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          <span /><span />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {LINKS.map(([id, label]) => (
              <a key={id} onClick={() => go(id)}>{label}</a>
            ))}
            <div className="mobile-menu__foot">
              <a href={SITE.resume} download={SITE.resumeDownloadName} onClick={() => setOpen(false)}>Download Resume ↓</a>
              <div className="mobile-menu__social">
                <a href={SITE.github} target="_blank" rel="noopener">GitHub</a>
                <a href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
