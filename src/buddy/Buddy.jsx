// A tiny 3D helper that lives at the edges of the screen.
//
// - Every so often (and whenever a new section comes into view) it peeks out from the left or right edge,
//   leaning in like it is looking around a corner, does a little action and says a short message, then hides again.
// - Click it for a reaction.
// - Drag it with the mouse (or a finger): it dangles from the back of its shirt and swings as you move it.
//   Let go anywhere and it lands, walks to the nearest edge and hides there.
//
// It is drawn in its own small canvas that only renders while it is on screen, and only its body takes
// mouse clicks, so it never gets in the way of the page.
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Character, CHARACTERS } from './Character.jsx'
import { emotions, hangPose, walkPose, peekPose, sitPose, POSE_KEYS, MODEL_HEIGHT } from './poses.js'
import './buddy.css'

const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const REDUCED = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// size of the little canvas, and how many pixels one model unit takes (the character is MODEL_HEIGHT units tall)
function layout() {
  const small = window.innerWidth < 640
  return small ? { W: 112, H: 150, ppu: 66 } : { W: 150, H: 196, ppu: 90 }
}

// ---------------------------------------------------------------------------------------------- the 3D part
function Puppet({ who, state }) {
  const rigRef = useRef(null)
  const place = useRef()
  const body = useRef()
  const invalidate = useThree((s) => s.invalidate)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  // the canvas sets the camera looking at the origin; keep it looking straight ahead so the picture is not shifted
  useLayoutEffect(() => {
    camera.rotation.set(0, 0, 0)
    camera.updateMatrixWorld()
    invalidate()
  }, [camera, size, invalidate])
  useEffect(() => {
    state.current.invalidate = invalidate
  }, [invalidate, state])

  useFrame(() => {
    const st = state.current
    const rig = rigRef.current
    if (!rig || !place.current) return
    st.neckY = rig.neckY
    rig.applyPose(st.pose)
    const { ppu, H } = st.size
    // standing: turn around the feet; hanging: turn around the grabbed collar
    const pivot = THREE.MathUtils.lerp(0, rig.neckY - 0.02, st.hang)
    const standY = 3 / ppu + st.pose.lift * MODEL_HEIGHT
    const hangY = (H - st.grabPx) / ppu
    place.current.position.y = THREE.MathUtils.lerp(standY, hangY, st.hang)
    place.current.rotation.z = st.angle
    body.current.position.y = -pivot
    body.current.rotation.y = st.yaw
  })

  return (
    <group ref={place}>
      <group ref={body}>
        <Character rigRef={rigRef} who={who} />
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------------------------- the helper
const COMPANY_URL = 'https://candrix-pvt-ltd.onrender.com/'
// the width of the page without the scrollbar, so the character never sits under it
const viewW = () => document.documentElement.clientWidth || window.innerWidth

export default function Buddy({ who = 'mari', messages }) {
  const wrap = useRef(null)
  const hit = useRef(null)
  const [bubble, setBubble] = useState({ text: '', side: 'right', high: false })
  const [asking, setAsking] = useState(false)
  const [size, setSize] = useState(layout)
  const state = useRef(null)

  if (!state.current) {
    state.current = {
      mode: 'hidden', // hidden | peek | drag | land | sit | ask | walk | run
      side: Math.random() < 0.5 ? 'left' : 'right',
      x: 0,
      y: 0,
      out: 0, // 0 = hidden behind the edge, 1 = peeking out
      t: 0, // time in the current mode
      wait: 2.2, // hidden: seconds until the next peek
      stay: 4.2, // peek: seconds to stay out
      emotion: 'wave',
      emotionT: 0,
      angle: 0,
      swing: 0, // swing speed while hanging
      hang: 0,
      yaw: 0,
      lean: 0,
      phase: 0,
      pose: Object.fromEntries(POSE_KEYS.map((k) => [k, 0])),
      pointer: null,
      hovered: false,
      grabPx: 0,
      neckY: 0.7,
      section: null,
      pendingSection: null,
      said: '',
      moveDir: 1, // walking / running direction (+1 = to the right)
      walkSpeed: 2.6, // model units per second
      scrollAcc: 0, // pixels scrolled since it was last checked
      lastScroll: 0,
      lastRun: performance.now(), // time of the last run across the screen
      jumpT: -1, // time into a jump while running (-1 = not jumping)
      size: layout(),
      invalidate: null,
    }
  }

  // which section of the page is in view
  useEffect(() => {
    const ids = Object.keys(messages.sections || {})
    const seen = new Map()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.intersectionRatio)
        let best = null
        let ratio = 0.25
        for (const [id, r] of seen) if (r > ratio) [best, ratio] = [id, r]
        const st = state.current
        if (best && best !== st.section) {
          st.section = best
          st.pendingSection = best
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    // sections can mount a little later than this component
    const attach = () => ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)))
    attach()
    const late = setTimeout(attach, 1500)
    return () => {
      clearTimeout(late)
      io.disconnect()
    }
  }, [messages])

  useEffect(() => {
    const onResize = () => {
      const l = layout()
      state.current.size = l
      setSize(l)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // ------------------------------------------------------------------ behaviour, one step per animation frame
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const st = state.current

    const say = (text) => {
      if (st.said === text) return
      st.said = text
      setBubble({ text, side: st.side, high: false })
    }
    const feel = (name, text) => {
      st.emotion = name
      st.emotionT = 0
      st.poked = false
      say(text || '')
    }
    const startPeek = (text, emotion) => {
      st.mode = 'peek'
      st.t = 0
      st.stay = 3.6 + (text ? 0.9 : 0)
      const { H } = st.size
      const vh = window.innerHeight
      // somewhere in the middle part of the screen, clear of the top bar
      st.y = clamp(vh * (0.32 + Math.random() * 0.36) - H / 2, 76, vh - H - 8)
      feel(emotion || pick(['wave', 'happy', 'shy', 'nod', 'thinking']), text)
      say('')
      st.pendingText = text
    }
    const hideAfter = (seconds) => {
      st.mode = 'hidden'
      st.t = 0
      st.wait = seconds
      st.poked = false
      say('')
    }
    // walk (or run) to the nearest edge, then come back to peek again soon after
    const goHome = (speed, text) => {
      const vw = viewW()
      st.side = st.x + st.size.W / 2 < vw / 2 ? 'left' : 'right'
      st.mode = 'walk'
      st.t = 0
      st.walkSpeed = speed
      st.emotion = 'calm'
      st.emotionT = 0
      st.poked = false
      setAsking(false)
      say(text || '')
    }
    st.goHome = goHome
    st.say = say
    // a little run across the screen while the page is being scrolled
    const startRun = () => {
      const { W, H } = st.size
      const vw = viewW()
      const vh = window.innerHeight
      const from = Math.random() < 0.5 ? 'left' : 'right'
      st.moveDir = from === 'left' ? 1 : -1
      st.x = from === 'left' ? -W - 6 : vw + 6
      st.y = Math.random() < 0.7 ? vh - H - 6 : clamp(vh * (0.45 + Math.random() * 0.25) - H / 2, 76, vh - H - 6)
      st.side = from === 'left' ? 'right' : 'left' // where it ends up
      st.mode = 'run'
      st.t = 0
      st.jumpT = -1
      st.willJump = Math.random() < 0.5
      st.lastRun = performance.now()
      st.out = 0
      const line = messages.run && Math.random() < 0.5 ? pick(messages.run) : ''
      say(line)
    }
    const onScroll = () => {
      const y = window.scrollY
      st.scrollAcc += Math.abs(y - (st.lastY ?? y))
      st.lastY = y
      st.lastScroll = performance.now()
    }
    st.lastY = window.scrollY
    window.addEventListener('scroll', onScroll, { passive: true })

    const step = (now) => {
      raf = requestAnimationFrame(step)
      const dt = Math.min((now - last) / 1000, 1 / 20)
      last = now
      const { W, H, ppu } = st.size
      const vw = viewW()
      const vh = window.innerHeight
      st.t += dt
      st.emotionT += dt
      let walking = 0
      let hanging = 0

      // where the canvas sits when hidden / half out at the current edge
      const hiddenX = st.side === 'right' ? vw + 6 : -W - 6
      // peeking: the middle of the body sits just past the edge, so only the head and hands come out
      const peekX = st.side === 'right' ? vw - W / 2 + 0.12 * ppu : -W / 2 - 0.12 * ppu

      if (st.mode === 'hidden') {
        st.out = damp(st.out, 0, 10, dt)
        st.x = THREE.MathUtils.lerp(hiddenX, peekX, st.out)
        const sec = st.pendingSection
        const scrolling = now - st.lastScroll < 250
        if (!REDUCED && scrolling && st.t > 1 && st.scrollAcc > 450 && now - st.lastRun > 25000 && now > 9000) {
          // now and then, while the page is scrolled, run across the screen (never more than every 25 s)
          st.scrollAcc = 0
          if (Math.random() < 0.6) startRun()
          else st.lastRun = now - 12000
        } else if (sec && st.t > 0.6) {
          st.pendingSection = null
          // a new section: come out on a side, sometimes switching sides
          if (Math.random() < 0.4) st.side = st.side === 'right' ? 'left' : 'right'
          const m = messages.sections?.[sec]
          startPeek(m?.say, m?.emotion)
        } else if (st.t > st.wait && !document.hidden) {
          if (Math.random() < 0.5) st.side = st.side === 'right' ? 'left' : 'right'
          startPeek(Math.random() < 0.55 ? pick(messages.idle) : '', null)
        }
      } else if (st.mode === 'peek') {
        const k = ease(clamp(st.t / 0.7, 0, 1))
        st.out = k
        st.x = THREE.MathUtils.lerp(hiddenX, peekX, st.out)
        if (st.pendingText && st.t > 0.55) {
          say(st.pendingText)
          st.pendingText = null
        }
        if (st.pendingSection && st.t > 1) {
          // scrolled to another section while out: just change the message
          const m = messages.sections?.[st.pendingSection]
          st.pendingSection = null
          if (m) {
            feel(m.emotion || 'happy', m.say)
            st.t = 0.7
          }
        }
        if (st.poked && st.emotionT > 1.5) {
          // poked: duck back behind the edge and pop out again a moment later
          hideAfter(1.2 + Math.random() * 0.8)
        } else if (!st.hovered && st.t > st.stay) {
          hideAfter(7 + Math.random() * 8)
        }
      } else if (st.mode === 'drag') {
        hanging = 1
        const p = st.pointer
        // pendulum: the hand moves the collar, the body swings under it
        // hand speed and acceleration measured per frame, so they fall to zero when the hand stops
        const fvx = (p.x - (st.lastPx ?? p.x)) / Math.max(dt, 1 / 240)
        st.lastPx = p.x
        st.fvx = (st.fvx ?? 0) * 0.5 + fvx * 0.5
        const ax = clamp(((st.fvx - (st.prevVx ?? 0)) / Math.max(dt, 1 / 240)) * 0.35, -30000, 30000)
        st.prevVx = st.fvx
        const L = Math.max(30, (st.neckY - 0.1) * ppu)
        const g = 1900
        st.swing += (-(g / L) * Math.sin(st.angle) - (ax / L) * Math.cos(st.angle) - 3.2 * st.swing) * dt
        st.swing = clamp(st.swing, -9, 9)
        st.angle = clamp(st.angle + st.swing * dt, -1.1, 1.1)
        st.x = p.x - W / 2
        st.y = p.y - st.grabPx
        st.yaw = damp(st.yaw, clamp(-st.fvx / 900, -0.5, 0.5), 6, dt)
      } else if (st.mode === 'land') {
        // let go: drop onto the feet, then head for the nearest edge
        st.angle = damp(st.angle, 0, 9, dt)
        st.swing = 0
        if (st.t > 0.55) goHome(2.6, pick(messages.bye))
      } else if (st.mode === 'sit') {
        // dropped in the middle of the screen: plop down flat, then stand up and ask
        st.angle = damp(st.angle, 0, 9, dt)
        st.swing = 0
        if (st.t > 1.3) {
          st.mode = 'ask'
          st.t = 0
          st.scrollAcc = 0
          st.emotion = 'wave'
          st.emotionT = 0
          st.poked = false
          setBubble({ text: messages.ask || 'Want to visit our company? 🏢', side: st.side, high: false })
          st.said = '__ask'
          setAsking(true)
        }
      } else if (st.mode === 'ask') {
        if (st.emotionT > 2.2 && st.emotion === 'wave') st.emotion = 'calm'
        // scrolling away, or no answer for a while: run back to the edge
        if (st.scrollAcc > 40) goHome(4.4, pick(messages.bye))
        else if (st.t > 15) goHome(2.6, pick(messages.bye))
      } else if (st.mode === 'walk') {
        walking = 1
        const dir = st.side === 'right' ? 1 : -1
        st.moveDir = dir
        const speed = st.walkSpeed * ppu
        st.x += dir * speed * dt
        st.phase += (speed * dt * Math.PI) / (0.2 * ppu)
        if (st.t > 1.6) say('')
        if ((dir > 0 && st.x >= hiddenX) || (dir < 0 && st.x <= hiddenX)) {
          st.out = 0
          // back behind the edge, and out again to peek within a couple of seconds
          hideAfter(1.2 + Math.random() * 0.8)
        }
      } else if (st.mode === 'run') {
        walking = 1
        const speed = 4.4 * ppu
        st.x += st.moveDir * speed * dt
        st.phase += (speed * dt * Math.PI) / (0.26 * ppu)
        if (st.t > 1.4) say('')
        // one jump half way across
        const mid = st.x + W / 2 - vw / 2
        if (st.willJump && st.jumpT < 0 && Math.abs(mid) < speed * dt * 1.5) st.jumpT = 0
        if (st.jumpT >= 0) {
          st.jumpT += dt
          if (st.jumpT > 0.6) {
            st.jumpT = -1
            st.willJump = false
          }
        }
        if ((st.moveDir > 0 && st.x >= vw + 6) || (st.moveDir < 0 && st.x <= -W - 6)) {
          st.out = 0
          hideAfter(5 + Math.random() * 5)
        }
      }

      // ------------------------------------------------ body
      st.hang = damp(st.hang, hanging, hanging ? 14 : 7, dt)
      const inward = st.side === 'right' ? -1 : 1 // towards the middle of the screen
      // standing and walking stay upright
      if (!hanging) st.angle = damp(st.angle, 0, 8, dt)
      const peeking = st.mode === 'peek' || st.mode === 'hidden'
      const facingUs = st.mode === 'sit' || st.mode === 'ask'
      const wantYaw = walking
        ? st.moveDir * 1.25
        : st.mode === 'drag'
          ? st.yaw
          : peeking
            ? inward * 0.25
            : facingUs
              ? inward * 0.15
              : inward * 0.4
      if (st.mode !== 'drag') st.yaw = damp(st.yaw, wantYaw, 7, dt)
      st.walk = damp(st.walk ?? 0, walking, 8, dt)

      let target
      if (st.hang > 0.02) target = hangPose(st.t, st.swing)
      else if (peeking && !st.poked) target = peekPose(REDUCED ? 0 : st.emotionT, inward)
      else if (st.mode === 'sit' && st.t < 1.0) target = sitPose(st.t)
      else if (st.jumpT >= 0) target = emotions.excited(0.25)
      else {
        const ctx = { contentOnLeft: st.side === 'right' }
        target = (emotions[st.emotion] || emotions.calm)(REDUCED ? 0 : st.emotionT, ctx)
      }
      // no walking legs in the air during a jump
      const wp = st.walk > 0.01 && st.jumpT < 0 ? walkPose(st.phase) : null
      for (const k of POSE_KEYS) {
        let v = target[k] || 0
        if (wp) v = v * (1 - st.walk) + (wp[k] || 0) * st.walk
        st.pose[k] = damp(st.pose[k], v, 14, dt)
      }

      // ------------------------------------------------ place the canvas and its hit area
      const el = wrap.current
      if (el) {
        const visible = st.mode !== 'hidden' || st.out > 0.01
        const hop = st.jumpT >= 0 ? Math.sin((st.jumpT / 0.6) * Math.PI) * 0.6 * ppu : 0
        el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${(st.y - hop).toFixed(1)}px, 0)`
        el.style.visibility = visible ? 'visible' : 'hidden'
        if (hit.current) {
          // the clickable area follows the body: around the feet when standing, under the hand when hanging
          const top = st.hang > 0.5 ? st.grabPx - 0.25 * ppu : H - MODEL_HEIGHT * ppu - 4
          hit.current.style.top = `${top}px`
          hit.current.style.pointerEvents = visible && st.mode !== 'walk' && st.mode !== 'run' ? 'auto' : 'none'
        }
        if (visible && st.invalidate) st.invalidate()
      }
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [messages])

  // ------------------------------------------------------------------ mouse and touch
  useEffect(() => {
    const el = hit.current
    if (!el) return
    const st = state.current
    let down = null

    const onDown = (e) => {
      if (st.mode === 'walk' || st.mode === 'run') return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false }
      st.pointer = { x: e.clientX, y: e.clientY, vx: 0, ax: 0, lt: performance.now() }
    }
    const onMove = (e) => {
      if (!down) return
      const p = st.pointer
      const now = performance.now()
      const dtm = Math.max(1, now - p.lt) / 1000
      const vx = (e.clientX - p.x) / dtm
      p.ax = clamp((vx - p.vx) / Math.max(dtm, 1 / 60), -40000, 40000) * 0.35
      p.vx = p.vx * 0.6 + vx * 0.4
      p.x = e.clientX
      p.y = e.clientY
      p.lt = now
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        down.moved = true
        // picked up by the back of the shirt
        st.mode = 'drag'; st.lastPx = undefined; st.fvx = 0; st.prevVx = 0
        st.t = 0
        st.swing = 0
        st.angle = 0
        st.grabPx = Math.round(st.size.H * 0.26)
        st.said = ''
        setBubble({ text: pick(messages.drag), side: st.side, high: true })
        st.said = '__drag'
        setAsking(false)
        document.body.classList.add('buddy-dragging')
      }
    }
    const onUp = () => {
      if (!down) return
      const wasDrag = down.moved
      down = null
      document.body.classList.remove('buddy-dragging')
      if (wasDrag) {
        const vw = viewW()
        // it drops from the hand onto its feet (the bottom of its little canvas), staying on screen
        st.y = clamp(st.y, 70, window.innerHeight - st.size.H)
        st.x = clamp(st.x, -st.size.W * 0.3, vw - st.size.W * 0.7)
        // dropped in the middle of the screen: sit down, then stand up and ask a question
        const mid = (st.x + st.size.W / 2) / vw
        st.mode = mid > 0.28 && mid < 0.72 ? 'sit' : 'land'
        st.t = 0
        setBubble({ text: '', side: st.side, high: false })
        st.said = ''
      } else {
        // a click: a happy little reaction, then duck behind the edge and come back
        if (st.mode === 'ask' || st.mode === 'sit') return
        st.emotion = pick(['excited', 'happy', 'shy'])
        st.emotionT = 0
        st.poked = true
        st.said = ''
        const text = pick(messages.poke)
        st.said = text
        setBubble({ text, side: st.side, high: st.mode === 'drag' })
      }
    }
    const onEnter = () => (st.hovered = true)
    const onLeave = () => (st.hovered = false)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [messages])

  // the answer to "visit our company?"
  const answer = (yes) => {
    const st = state.current
    if (yes) window.open(COMPANY_URL, '_blank', 'noopener,noreferrer')
    st.goHome?.(yes ? 2.6 : 4.4, yes ? messages.yes || 'Yay! See you there 🎉' : pick(messages.bye))
  }

  const { W, H, ppu } = size
  // the speech bubble sits just above the head (higher up while hanging from the hand)
  const headTop = bubble.high
    ? Math.round(H * 0.26) - (MODEL_HEIGHT - (state.current.neckY || 0.7)) * ppu
    : H - MODEL_HEIGHT * ppu - 4
  const camera = useMemo(() => ({ zoom: ppu, position: [0, H / 2 / ppu, 10], near: 0.1, far: 50 }), [H, ppu])

  return createPortal(
    <div className="buddy" ref={wrap} style={{ width: W, height: H }} aria-hidden={asking ? undefined : 'true'}>
      <Canvas
        orthographic
        camera={camera}
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.outputColorSpace = THREE.SRGBColorSpace
        }}
        style={{ width: W, height: H, pointerEvents: 'none' }}
      >
        <hemisphereLight args={['#fff8ee', '#b9a990', 1.5]} />
        <directionalLight position={[2.5, 4, 5]} intensity={2.3} color="#fff4e6" />
        <directionalLight position={[-4, 2, -2]} intensity={0.8} color="#e8eef5" />
        <Suspense fallback={null}>
          <Puppet who={who} state={state} />
        </Suspense>
      </Canvas>
      <div
        ref={hit}
        className="buddy-hit"
        style={{ left: W / 2 - 0.32 * ppu, width: 0.64 * ppu, height: MODEL_HEIGHT * ppu }}
        title="Drag me!"
      />
      {asking ? (
        <div className="buddy-ask" style={{ top: headTop }} role="dialog" aria-label={bubble.text}>
          <p>{bubble.text}</p>
          <div className="buddy-ask-buttons">
            <button type="button" className="buddy-yes" onClick={() => answer(true)}>
              Yes
            </button>
            <button type="button" className="buddy-no" onClick={() => answer(false)}>
              No
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`buddy-bubble buddy-bubble-${bubble.high ? 'center' : bubble.side} ${bubble.text ? 'is-on' : ''}`}
          style={{ top: headTop }}
          key={bubble.text}
        >
          {bubble.text}
        </div>
      )}
    </div>,
    document.body,
  )
}

export function preloadBuddy(who) {
  useGLTF.preload(CHARACTERS[who]?.url || CHARACTERS.mari.url)
}
