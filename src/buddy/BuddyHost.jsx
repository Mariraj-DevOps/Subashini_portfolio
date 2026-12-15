// Mounts the 3D helper and the small switch that turns it off and on.
// The choice is remembered; while it is off the helper (and its 3D files) are not loaded at all.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import './buddy-toggle.css'

const Buddy = lazy(() => import('./Buddy'))
const KEY = 'buddy-off'

const readOn = () => {
  try {
    return localStorage.getItem(KEY) !== '1'
  } catch {
    return true
  }
}
const saveOn = (on) => {
  try {
    localStorage.setItem(KEY, on ? '0' : '1')
  } catch {
    /* private mode: just not remembered */
  }
}

export default function BuddyHost({ who, messages }) {
  const [on, setOn] = useState(readOn)
  const [mounted, setMounted] = useState(on)
  const mountedRef = useRef(mounted)
  mountedRef.current = mounted

  useEffect(() => {
    if (on) {
      document.body.classList.remove('buddy-leaving')
      setMounted(true)
      return
    }
    if (!mountedRef.current) return
    // walk back off the edge while fading, then unmount
    window.dispatchEvent(new Event('buddy-hide'))
    document.body.classList.add('buddy-leaving')
    const t = window.setTimeout(() => {
      setMounted(false)
      document.body.classList.remove('buddy-leaving')
    }, 1300)
    return () => window.clearTimeout(t)
  }, [on])

  // "Show me around" while the helper is off: bring it back for the tour
  useEffect(() => {
    if (on) return
    const onTour = () => {
      if (!mountedRef.current) window.__buddyTourPending = true
      saveOn(true)
      setOn(true)
    }
    window.addEventListener('buddy-tour', onTour)
    return () => window.removeEventListener('buddy-tour', onTour)
  }, [on])

  const toggle = () => {
    const next = !on
    saveOn(next)
    setOn(next)
  }

  const label = on ? 'Hide the 3D helper' : 'Show the 3D helper'
  return (
    <>
      {mounted && (
        <Suspense fallback={null}>
          <Buddy who={who} messages={messages} />
        </Suspense>
      )}
      <button type="button" className={`buddy-toggle ${on ? '' : 'is-off'}`} onClick={toggle} aria-pressed={on} aria-label={label} title={label}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="6.5" r="3" />
          <path d="M6.5 20v-3.5a5.5 5.5 0 0 1 11 0V20" />
          {!on && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </>
  )
}
