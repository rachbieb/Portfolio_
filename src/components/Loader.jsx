import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Loader({ onDone }) {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let cur = 0
    const tick = setInterval(() => {
      cur += Math.random() * 16 + 4
      if (cur >= 100) {
        cur = 100
        clearInterval(tick)
        setTimeout(() => {
          setGone(true)
          onDone?.()
        }, 450)
      }
      setPct(Math.floor(cur))
    }, 130)
    return () => clearInterval(tick)
  }, [onDone])

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className="loader"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="loader__inner">
            <div className="loader__name">
              PANYAM <span>KARTHIKEYA</span>
            </div>
            <div className="loader__bar">
              <motion.span style={{ width: `${pct}%` }} />
            </div>
            <div className="loader__pct">{pct}%</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
