// A tiny 3D helper that lives at the edges of the screen.
//
// - Every so often (and whenever a new section comes into view) it peeks round the left or right edge:
//   the body stays behind the edge, the head leans out and the hands hold on to the edge.
// - Click it while it peeks: it laughs, steps out and stands beside the edge for a moment.
// - Drag it with the mouse (or a finger): it dangles from the back of its shirt and swings as you move it.
//   Let go and it runs back to the nearest edge, hides, and comes out again to stand there.
//   Let go in the middle of the screen and it sits down, stands up and asks whether you want to visit the company.
//   Let go on or near a photo and it jumps onto the shoulder and sits there for a while, legs swinging.
//   Spin it round (or shake it) while holding it: stars circle its head, and when you let go it plops
//   down, sits there dizzy for a moment, then walks it off.
// - It can be caught in the middle of a ride (or a fall): grab it off the rocket / plane, and wherever you
//   let go it sits down dizzy, stars round the head.
// - A scroll that starts after a short pause (under a second) gets an action: mostly a ride (Candy on a rocket,
//   Mari on a paper plane), sometimes a run across the screen, now and then (going down) a fall that ends
//   dizzy with stars round the head. Scrolling again sooner still gets one most times once the last action
//   is a few seconds old; otherwise a casual glance up or down.
// - When the page stops near a heading or a picture, it jumps up and sits on it, legs swinging
//   (the first time always, after that most times).
// - Jumping with the menu: a nearby section gets a jump (and it stays out), further down mostly a ride,
//   sometimes a run or a fall; further up a ride.
// - Left alone for a while it steps out and stands beside the edge; a bit longer and it walks to the middle
//   and asks whether you want to visit the company.
//
// It is drawn in its own small canvas that only renders while it is on screen, and only its body takes
// mouse clicks, so it never gets in the way of the page.
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Character, CHARACTERS } from './Character.jsx'
import {
  emotions,
  hangPose,
  walkPose,
  peekPose,
  sitPose,
  fallPose,
  rocketPose,
  ridePose,
  perchPose,
  dizzyPose,
  jumpUpPose,
  POSE_KEYS,
  MODEL_HEIGHT,
} from './poses.js'
import './buddy.css'

const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp
const lerp = THREE.MathUtils.lerp
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const REDUCED = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// sitting on the floor, the head rolling round (dizzy): legs and seat from sitPose, head and chest from dizzyPose
const DIZZY_KEYS = /^(head|chest)\.|^sway$/
const sitDizzyPose = (t) => {
  const o = sitPose(1 + t)
  for (const k of Object.keys(o)) if (DIZZY_KEYS.test(k)) delete o[k]
  const d = dizzyPose(t)
  for (const k of Object.keys(d)) if (DIZZY_KEYS.test(k)) o[k] = d[k]
  return o
}

const COMPANY_URL = 'https://www.candrix.org/'
// what each character rides on a long scroll, and how it sits on it (one is picked each time)
const PLANE = {
  url: '/models/plane.glb',
  pos: [0, 0, 0],
  scale: 0.92,
  elev: 0.42,
  pose: ridePose,
  pitch: [0.18, -0.14],
  rumble: 0.06,
  buzz: 4, // a slow sway
}
const ROCKET = {
  url: '/models/rocket.glb',
  pos: [0.08, 0.175, 0], // the top of the rocket just under the hips, the seat a little behind the window
  scale: 0.6,
  elev: 0.55,
  pose: rocketPose,
  pitch: [0.3, -0.22], // nose up while climbing / down while going down
  rumble: 0.03,
  buzz: 23, // the engine's shake
}
const RIDES = {
  candy: [ROCKET, PLANE],
  mari: [PLANE],
}
const ridesFor = (who) => RIDES[who] || RIDES.mari
// a scroll that starts after a pause this long (ms) gets an action
const ACTION_GAP = 2500
// sooner than that, a swipe still gets one (most times) when the last action began this long ago (ms):
// smooth scrolling covers the page in a few short swipes, and each should be able to start something
// kept calm: at most one big action (ride, run, fall, hop) in this long, and only now and then
const ACTION_REST = 14000
const ACTION_CHANCE = 0.3
// sitting on a heading / picture: how high the body sits inside its canvas (model units)
const PERCH_ELEV = 0.24
const SEAT_DROP = 0.06 // sit a touch into the ledge so there is no gap
// peeking: how far past the edge the feet stand, and how far the body leans in (model units / radians)
const PEEK_OUT = 0.28
const PEEK_LEAN = 0.34

// size of the little canvas, and how many pixels one model unit takes (the character is MODEL_HEIGHT units tall)
function layout() {
  const small = window.innerWidth < 640
  return small ? { W: 128, H: 168, ppu: 76 } : { W: 176, H: 230, ppu: 104 }
}
// the width of the page without the scrollbar, so the character never sits under it
const viewW = () => document.documentElement.clientWidth || window.innerWidth

// ---------------------------------------------------------------------------------------------- the 3D part
function Ride({ ride, idx, state }) {
  const { scene } = useGLTF(ride.url)
  const obj = useMemo(() => scene.clone(true), [scene])
  const fire = useMemo(() => obj.getObjectByName('fire'), [obj])
  const ref = useRef()
  useEffect(() => {
    const st = state.current
    st.rideReady = [...(st.rideReady || []), idx]
    st.rideLoaded = true
  }, [state, idx])
  useFrame(({ clock }) => {
    const st = state.current
    if (!ref.current) return
    ref.current.visible = !!st.rideOn && (st.rideIdx || 0) === idx
    // the nose points along +x; turn it round when flying to the left
    ref.current.rotation.y = st.moveDir > 0 ? 0 : Math.PI
    if (fire) {
      // the rocket's flame flickers, growing out of the nozzle
      const f = 1 + 0.18 * Math.sin(clock.elapsedTime * 41) + 0.1 * Math.sin(clock.elapsedTime * 67)
      fire.scale.set(f, 1, 1)
      fire.position.x = -0.62 * (1 - f)
    }
  })
  return (
    <group ref={ref} visible={false}>
      <group position={ride.pos} scale={ride.scale}>
        <primitive object={obj} />
      </group>
    </group>
  )
}

function Puppet({ who, state, withRide }) {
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
    const pivot = lerp(0, rig.neckY - 0.02, st.hang)
    const standY = 3 / ppu + st.pose.lift * MODEL_HEIGHT + st.elev
    const hangY = (H - st.grabPx) / ppu
    place.current.position.y = lerp(standY, hangY, st.hang)
    place.current.rotation.z = st.angle
    body.current.position.y = -pivot
    body.current.rotation.y = st.yaw
  })

  return (
    <group ref={place}>
      <group ref={body}>
        <Character rigRef={rigRef} who={who} />
      </group>
      {withRide && (
        <Suspense fallback={null}>
          {ridesFor(who).map((ride, idx) => (
            <Ride key={ride.url} ride={ride} idx={idx} state={state} />
          ))}
        </Suspense>
      )}
    </group>
  )
}

// ---------------------------------------------------------------------------------------------- the helper
export default function Buddy({ who = 'mari', messages }) {
  const wrap = useRef(null)
  const hit = useRef(null)
  const bubbleEl = useRef(null)
  const starsEl = useRef(null)
  const [bubble, setBubble] = useState({ text: '', side: 'right', high: false })
  const [asking, setAsking] = useState(false)
  const [withRide, setWithRide] = useState(false)
  const [size, setSize] = useState(layout)
  const state = useRef(null)

  if (!state.current) {
    state.current = {
      // hidden | peek | stepOut | stand | drag | land | sit | ask | walk | run | act
      mode: 'hidden',
      side: Math.random() < 0.5 ? 'left' : 'right',
      x: 0,
      y: 0,
      out: 0, // 0 = hidden behind the edge, 1 = peeking out
      t: 0, // time in the current mode
      wait: 2.2, // hidden: seconds until it comes out again
      stay: 4.2, // peek / stand: seconds to stay out
      afterHide: null, // 'stand' = come back out and stand beside the edge
      emotion: 'wave',
      emotionT: 0,
      angle: 0,
      swing: 0, // swing speed while hanging
      hang: 0,
      yaw: 0,
      elev: 0, // extra height inside the canvas (riding)
      phase: 0,
      pose: Object.fromEntries(POSE_KEYS.map((k) => [k, 0])),
      pointer: null,
      hovered: false,
      grabPx: 0,
      neckY: 0.7,
      section: null,
      pendingSection: null,
      said: '',
      moveDir: 1, // walking / running / flying direction (+1 = to the right)
      walkSpeed: 2.6, // model units per second
      scrollAcc: 0, // pixels scrolled (used while asking)
      navUntil: 0, // while the menu scrolls the page, plain scroll actions wait
      lastKind: '',
      act: null, // the action being played
      rideOn: false,
      rideLoaded: false,
      lastRide: 0,
      lastScrollAt: -1e9, // when the page last moved
      scrollDir: 0,
      burst: 0, // pixels scrolled in the current stretch of scrolling
      burstStart: 0,
      nextActAt: 0,
      lastActivity: performance.now(), // last scroll / touch from the visitor
      wantAction: false, // a scroll after a pause: do something
      glanceUntil: 0, // a quick look up / down while scrolling again soon
      glanceDir: 0,
      stopHandled: true, // the end of the last scroll was already looked at (maybe sit on a heading)
      perch: null, // what it sits on: { el, fx, fy, text }
      dizzy: false,
      idleStood: false, // already stepped out for this quiet spell
      askedAt: -1e9,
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
    // the ride is only needed later; load it once the page has settled
    const later = setTimeout(() => setWithRide(true), 6000)
    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(later)
    }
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
    const midY = () => {
      const vh = window.innerHeight
      // somewhere in the middle part of the screen, clear of the top bar
      return clamp(vh * (0.32 + Math.random() * 0.36) - st.size.H / 2, 76, vh - st.size.H - 8)
    }
    const startPeek = (text, emotion) => {
      st.mode = 'peek'
      st.t = 0
      st.stay = 3.6 + (text ? 0.9 : 0)
      st.y = midY()
      feel(emotion || 'calm', '')
      st.pendingText = text
    }
    const hideAfter = (seconds) => {
      st.mode = 'hidden'
      st.t = 0
      st.wait = seconds * 1.8 // a longer rest before it peeks out again
      st.poked = false
      st.act = null
      st.rideOn = false
      st.elev = 0
      st.jumpT = -1
      st.perch = null
      st.dizzy = false
      say('')
    }
    // walk (or run) to the nearest edge and hide; `after` = 'stand' to come straight back out and stand there
    const goHome = (speed, text, after = null) => {
      const vw = viewW()
      st.side = st.x + st.size.W / 2 < vw / 2 ? 'left' : 'right'
      st.mode = 'walk'
      st.t = 0
      st.walkSpeed = speed
      st.afterHide = after
      st.emotion = 'calm'
      st.emotionT = 0
      st.poked = false
      setAsking(false)
      say(text || '')
    }
    // step out from behind the edge and stand beside it
    const stepOut = (laugh) => {
      st.mode = 'stepOut'
      st.t = 0
      st.laugh = laugh
      st.afterHide = null
      if (st.out < 0.05) st.y = st.y || midY()
      st.emotion = 'calm'
      st.emotionT = 0
      say(laugh ? pick(messages.laugh || ['Hahaha! 😆']) : '')
    }
    // stand facing the visitor and ask the company question
    const startAsk = () => {
      st.mode = 'ask'
      st.t = 0
      st.scrollAcc = 0
      st.askedAt = performance.now()
      st.emotion = 'wave'
      st.emotionT = 0
      st.poked = false
      setBubble({ text: messages.ask || 'Want to visit our company? 🏢', side: st.side, high: false })
      st.said = '__ask'
      setAsking(true)
    }
    st.goHome = goHome
    st.stepOut = stepOut

    // ---------------------------------------------------------------- actions while scrolling / jumping with the menu
    const startAction = (kind, dir = st.scrollDir) => {
      const { W, H } = st.size
      const vw = viewW()
      const vh = window.innerHeight
      const wasOut = (st.mode === 'peek' || st.mode === 'stand' || st.mode === 'perch') && st.out > 0.05
      setAsking(false)
      st.poked = false
      st.rideOn = false
      st.elev = 0
      st.jumpT = -1
      st.perch = null
      st.dizzy = false
      st.lastKind = kind
      st.lastActAt = performance.now()
      st.t = 0
      if (kind === 'run') {
        // across the bottom of the screen (now and then a bit higher), with a jump half way
        const from = Math.random() < 0.5 ? 'left' : 'right'
        st.moveDir = from === 'left' ? 1 : -1
        st.x = from === 'left' ? -W - 6 : vw + 6
        st.y = Math.random() < 0.75 ? vh - H - 6 : clamp(vh * (0.45 + Math.random() * 0.25) - H / 2, 76, vh - H - 6)
        st.side = from === 'left' ? 'right' : 'left'
        st.mode = 'run'
        st.willJump = Math.random() < 0.6
        st.out = 0
        say(messages.run && Math.random() < 0.5 ? pick(messages.run) : '')
        return
      }
      st.mode = 'act'
      const a = { kind, dur: 1.5 }
      if (kind === 'hop') {
        // a jump out of the edge, landing beside it, and it stays there
        if (!wasOut) {
          st.side = Math.random() < 0.5 ? 'left' : 'right'
          st.y = midY()
          st.x = st.side === 'right' ? vw + 6 : -W - 6
        }
        a.side = st.side
        a.y = clamp(st.y, 76, vh - H - 8)
        a.from = st.x
        a.dur = 0.85
        say(messages.hop && Math.random() < 0.5 ? pick(messages.hop) : '')
      } else if (kind === 'fall') {
        // down the screen from the top, in a column near one side, landing on the bottom
        a.side = Math.random() < 0.5 ? 'left' : 'right'
        a.x = (a.side === 'right' ? vw * 0.8 : vw * 0.2) - W / 2
        a.land = vh - H - 6
        a.dur = 1.0
        say(pick(messages.fall || ['Whoaaa! 😱']))
      } else if (kind === 'ride') {
        // a ride across the screen: going up it climbs from low to high, going down the other way
        a.dir = Math.random() < 0.5 ? 1 : -1
        a.up = dir <= 0
        st.moveDir = a.dir
        st.lastRide = performance.now()
        a.dur = 3.4
        const low = vh * 0.78 - H / 2
        const high = vh * 0.1 - H / 2
        a.y0 = a.up ? low : high
        a.y1 = a.up ? high : low
        a.side = a.dir > 0 ? 'right' : 'left'
        // pick one of the loaded rides (Candy has the rocket and the paper plane)
        const ready = st.rideReady?.length ? st.rideReady : [0]
        st.rideIdx = ready[Math.floor(Math.random() * ready.length)]
        const isRocket = ridesFor(who)[st.rideIdx] === ROCKET
        say(pick((isRocket ? messages.rocket : messages.plane) || ['Wheee! ✈️']))
      }
      st.act = a
    }
    // which action for a scroll (or a menu jump) going down / up: mostly the ride, sometimes a run,
    // and going down now and then a fall
    const actionFor = (dir) => {
      const r = Math.random()
      const ride = st.rideLoaded ? 'ride' : 'run'
      if (dir > 0) {
        // rare (10%), but every visit gets to see it once: the third trip down falls if none has yet
        st.downActs = (st.downActs || 0) + 1
        const fall = r < 0.1 || (!st.fell && st.downActs === 3)
        if (fall) st.fell = true
        return fall ? 'fall' : r < 0.2 ? 'run' : ride
      }
      return r < 0.2 ? 'run' : ride
    }

    // ---------------------------------------------------------------- sitting on a heading or a picture
    // the top edge of the letters of a heading (not the whole block), or a marked spot on a picture
    const measure = document.createElement('canvas').getContext('2d')
    const range = document.createRange()
    // the screen box of one character of a text node
    const charRect = (node, i) => {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      return range.getBoundingClientRect()
    }
    // how far the ink of a character reaches above the top of its box (the box is the font's full height)
    const inkTop = (node, i, r) => {
      const cs = getComputedStyle(node.parentElement)
      measure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const m = measure.measureText(node.data[i])
      const asc = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.9
      const desc = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.25
      const baseline = r.top + (r.height - (asc + desc)) / 2 + asc
      return { top: baseline - (m.actualBoundingBoxAscent || asc * 0.7), ink: m.actualBoundingBoxAscent || 0 }
    }
    // where to sit: on top of one letter (the ink, not the line box), or a marked spot on a picture
    const perchSpot = (p) => {
      if (!p?.el?.isConnected) return null
      if (p.text) {
        if (!p.node?.isConnected) return null
        const r = charRect(p.node, p.i)
        if (!r.width) return null
        return { x: r.left + r.width / 2, y: inkTop(p.node, p.i, r).top, r }
      }
      const r = p.el.getBoundingClientRect()
      if (!r.width) return null
      return { x: r.left + r.width * p.fx, y: r.top + r.height * p.fy, r }
    }
    // a tall letter on the first line of a heading, away from its ends
    const pickLetter = (el, okSpot) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const chars = []
      let firstTop = null
      for (let n = walker.nextNode(); n && chars.length < 80; n = walker.nextNode()) {
        for (let i = 0; i < n.data.length; i++) {
          if (!/[A-Za-z0-9]/.test(n.data[i])) continue
          const r = charRect(n, i)
          if (!r.width) continue
          if (firstTop === null) firstTop = r.top
          if (Math.abs(r.top - firstTop) > r.height * 0.5) continue // first line only
          const { top, ink } = inkTop(n, i, r)
          chars.push({ node: n, i, x: r.left + r.width / 2, y: top, ink, w: r.width })
        }
      }
      if (chars.length < 3) return null
      const tall = Math.max(...chars.map((c) => c.ink))
      const good = chars.filter((c, k) => c.ink >= tall * 0.9 && k > 0 && okSpot(c))
      const pool = good.length ? good : chars.filter((c, k) => k > 0 && k < chars.length - 1 && okSpot(c))
      return pool.length ? pick(pool) : null
    }
    const findPerch = () => {
      const vw = viewW()
      const vh = window.innerHeight
      const { W } = st.size
      const found = []
      const ok = (spot) => spot && spot.y > 120 && spot.y < vh * 0.78 && spot.x > W * 0.45 && spot.x < vw - W * 0.45
      for (const el of document.querySelectorAll('h1, h2, [data-buddy-perch], [data-buddy-perch-text]')) {
        if (el.closest('.buddy')) continue
        const cs = getComputedStyle(el)
        if (cs.visibility === 'hidden' || Number(cs.opacity) < 0.5) continue
        const mark = el.getAttribute('data-buddy-perch')
        if (mark) {
          // a picture marked with where to sit, e.g. "0.62,0.3" (across, down)
          const [fx, fy] = mark.split(',').map(Number)
          const p = { el, fx, fy, text: false }
          if (ok(perchSpot(p))) found.push(p)
        } else {
          const r = el.getBoundingClientRect()
          if (r.bottom < 0 || r.top > vh || r.height < 18) continue
          const c = pickLetter(el, ok)
          if (c) found.push({ el, node: c.node, i: c.i, text: true })
        }
      }
      // not the same place twice in a row
      const fresh = found.filter((p) => p.el !== st.lastPerchEl)
      return fresh.length ? pick(fresh) : null
    }
    // dropped: let go of on (or near) a picture, it jumps straight from the hand onto the spot
    const startPerch = (p, dropped = false) => {
      const { W, H, ppu } = st.size
      const vw = viewW()
      const spot = perchSpot(p)
      if (!spot) return
      setAsking(false)
      st.lastPerchEl = p.el
      st.perch = p
      st.perchStay = dropped ? 40 : 16
      st.perchCount = (st.perchCount || 0) + 1
      // walk in along the bottom (from the nearer edge, or from where it stands), jump up onto the
      // letters / picture, take a step or two along the top, then sit
      const visible = st.mode !== 'hidden' && st.out > 0.05
      if (!visible) {
        st.side = spot.x < vw / 2 ? 'left' : 'right'
        st.x = st.side === 'right' ? vw + 6 : -W - 6
        st.y = window.innerHeight - H - 6
      }
      const x1 = spot.x - W / 2
      const x0 = st.x
      const dir = x1 >= x0 ? 1 : -1
      let xL = x1 - dir * 0.7 * ppu // where it lands
      let xJ = xL - dir * 0.4 * ppu // where it takes off
      if (dir * (xJ - x0) < 0) {
        // already close: jump from where it is, land half way
        xJ = x0
        xL = x0 + (x1 - x0) * 0.5
      }
      const yWalk = spot.y - H + 3
      // a picture or heading below where it stands: no need to jump, just walk over
      const rise = st.y - yWalk
      st.mode = 'act'
      st.t = 0
      st.angle = 0
      const jump = dropped || rise > 0.2 * ppu
      if (dropped) {
        xJ = x0
        xL = x1
      } else if (!jump) xJ = xL = x0
      st.act = {
        kind: 'perchIn', dur: 1e9, x0, y0: st.y, xJ, xL, dir, dropped,
        walkDur: dropped ? 0 : Math.abs(xJ - x0) / (2.2 * ppu),
        jumpDur: jump ? 0.62 + Math.min(0.35, rise / (9 * ppu)) : 0,
        stepDur: dropped ? 0.05 : jump ? Math.max(0.3, Math.abs(x1 - xL) / (1.6 * ppu)) : Math.max(0.7, Math.abs(x1 - x0) / (2.2 * ppu)),
      }
      say('')
    }
    // a picture marked with where to sit, on or near the point where it was let go
    // (checked at the hand and at the feet: anywhere over the photo, or close to it, counts)
    const photoAt = (points) => {
      const vh = window.innerHeight
      let best = null
      let bestD = Infinity
      for (const el of document.querySelectorAll('[data-buddy-perch]')) {
        if (el.closest('.buddy')) continue
        if (getComputedStyle(el).visibility === 'hidden') continue
        const r = el.getBoundingClientRect()
        if (!r.width) continue
        const pad = Math.max(1.6 * st.size.ppu, 0.18 * Math.min(r.width, r.height))
        const near = points.filter(([x, y]) => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad)
        if (!near.length) continue
        const [x, y] = near[0]
        const [fx, fy] = el.getAttribute('data-buddy-perch').split(',').map(Number)
        const p = { el, fx, fy, text: false }
        const spot = perchSpot(p)
        if (!spot || spot.y < 90 || spot.y > vh - 40) continue
        const d = Math.hypot(spot.x - x, spot.y - y)
        if (d < bestD) {
          bestD = d
          best = p
        }
      }
      return best
    }
    st.photoAt = photoAt
    st.startPerch = startPerch
    // jump off the ledge out of the nearer edge of the screen
    const leavePerch = () => {
      const { W } = st.size
      const vw = viewW()
      st.side = st.x + W / 2 < vw / 2 ? 'left' : 'right'
      st.mode = 'act'
      st.t = 0
      st.act = { kind: 'perchOut', dur: 0.9, x0: st.x, y0: st.y, x1: st.side === 'right' ? vw + 6 : -W - 6 }
      st.perch = null
      st.byeUntil = 0
      say('')
    }
    const idle = () => st.mode === 'hidden' || st.mode === 'peek' || st.mode === 'stand' || st.mode === 'perch'

    // keep track of the scrolling: which way, since when, and how far in this stretch
    // pages that scroll with Locomotive Scroll do not move the window: they send 'buddy-scroll' with the position
    const onScroll = (e) => {
      const now = performance.now()
      const y = typeof e?.detail === 'number' ? e.detail : window.scrollY
      const dy = y - (st.lastY ?? y)
      st.lastY = y
      if (!dy) return
      st.scrollAcc += Math.abs(dy)
      if (now < st.navUntil) return
      // the last tiny steps of a smooth scroll easing out do not count as still scrolling
      if (Math.abs(dy) < 1.5 && now - st.lastScrollAt < 500) {
        st.burst += dy
        return
      }
      st.lastActivity = now
      st.idleStood = false
      if (now - st.lastScrollAt > 500 || Math.sign(dy) !== st.scrollDir) {
        // a new stretch of scrolling: after a pause it gets an action, soon after the last one only a glance
        if (now - st.lastScrollAt >= ACTION_GAP) st.wantAction = true
        else if (now - (st.lastActAt || 0) > ACTION_REST && Math.random() < ACTION_CHANCE) st.wantAction = true
        else {
          st.glanceUntil = now + 1100
          st.glanceStart = now
          st.glanceDir = Math.sign(dy)
        }
        st.burst = 0
        st.burstStart = now
        st.stopHandled = false
      }
      st.lastScrollAt = now
      st.scrollDir = Math.sign(dy)
      st.burst += dy
    }
    st.lastY = window.scrollY
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('buddy-scroll', onScroll)

    // jumping with the menu: the page tells us where it is going
    const onNav = (e) => {
      const el = document.getElementById(e.detail)
      if (!el || REDUCED) return
      if (performance.now() - (st.lastActAt || 0) < ACTION_REST) return // still resting from the last one
      if (st.mode === 'drag' || st.mode === 'sit' || st.mode === 'sitDizzy' || st.mode === 'ask') return
      const vh = window.innerHeight
      const dy = el.getBoundingClientRect().top
      st.navUntil = performance.now() + 1800
      st.wantAction = false
      if (Math.abs(dy) < vh * 1.15) startAction('hop')
      else {
        const dir = dy > 0 ? 1 : -1
        st.scrollDir = dir
        startAction(actionFor(dir), dir)
      }
    }
    window.addEventListener('buddy-nav', onNav)

    // "Show me around": go through the sections one by one, sit on each heading and say what it is
    const TOUR = ['about', 'skills', 'projects', 'contact']
    const tourSpot = (id) => {
      const h = document.getElementById(id)?.querySelector('h2')
      if (!h) return null
      const vw = viewW()
      const vh = window.innerHeight
      const { W } = st.size
      const ok = (s) => s.y > 90 && s.y < vh - 60 && s.x > W * 0.45 && s.x < vw - W * 0.45
      const c = pickLetter(h, ok)
      return c ? { el: h, node: c.node, i: c.i, text: true } : null
    }
    const tourGo = () => {
      const T = st.tour
      T.phase = 'scroll'
      T.t = 0
      T.spoke = false
      T.sat = false
      st.navUntil = performance.now() + 2600
      st.wantAction = false
      st.stopHandled = true
      if (st.mode === 'perch') leavePerch()
      window.dispatchEvent(new CustomEvent('buddy-tour-scroll', { detail: T.steps[T.i] }))
    }
    const tourNext = () => {
      const T = st.tour
      T.i += 1
      if (T.i < T.steps.length) return tourGo()
      // the end: say goodbye, then hop off after a few seconds
      st.tour = null
      st.pendingSection = null
      st.said = ''
      say(messages.tour?.end || 'That was the tour! 👋')
      st.perchStay = st.t + 4.5
      st.byeUntil = st.t + 4.2
    }
    const onTour = () => {
      if (st.tour) {
        // pressed again: stop the tour
        st.tour = null
        if (st.mode === 'perch') leavePerch()
        return
      }
      if (st.mode === 'drag' || st.mode === 'sit' || st.mode === 'sitDizzy') return
      const steps = TOUR.filter((id) => document.getElementById(id))
      if (!steps.length) return
      st.tour = { steps, i: 0 }
      tourGo()
    }
    window.addEventListener('buddy-tour', onTour)
    // "Show me around" was pressed while the helper was switched off: it was just switched back on for it
    let tourLater = 0
    if (window.__buddyTourPending) {
      window.__buddyTourPending = false
      tourLater = window.setTimeout(onTour, 1200)
    }
    // switched off: stop whatever it is doing and walk back off the edge
    const onHide = () => {
      st.tour = null
      st.wantAction = false
      st.stopHandled = true
      if (st.mode === 'hidden') return
      if (st.mode === 'perch') leavePerch()
      else goHome(4.4, pick(messages.bye))
    }
    window.addEventListener('buddy-hide', onHide)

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
      let lean = 0 // the whole body leaning towards the screen (peeking)
      let target = null // a pose that replaces the emotion
      let wantYaw = null

      const inward = st.side === 'right' ? -1 : 1 // towards the middle of the screen
      // where the canvas sits when hidden / peeking / standing beside the edge
      const hiddenX = st.side === 'right' ? vw + 6 : -W - 6
      const peekX = st.side === 'right' ? vw - W / 2 + PEEK_OUT * ppu : -W / 2 - PEEK_OUT * ppu
      const standX = st.side === 'right' ? vw - W / 2 - 0.62 * ppu : -W / 2 + 0.62 * ppu

      // while the page is scrolling, keep doing something (as soon as the last action is over)
      const scrolling = now - st.lastScrollAt < 280 && now > st.navUntil
      const quiet = now - st.lastScrollAt > 700
      const quietFor = (now - st.lastActivity) / 1000 // seconds with no scrolling or touching
      // a scroll after a pause: one action (once the direction is clear)
      const ready = idle() && !REDUCED && now > 4000 && now >= st.nextActAt && now - (st.lastActAt || 0) > ACTION_REST
      if (st.wantAction && now - st.burstStart > 90) {
        st.wantAction = false
        if (ready && Math.abs(st.burst) > 8) startAction(actionFor(st.scrollDir))
      }
      // the page stopped: now and then jump up and sit on a heading or a picture near by
      if (!st.stopHandled && !st.tour && now - st.lastScrollAt > 1100 && now > st.navUntil) {
        if (st.mode === 'hidden' || st.mode === 'peek' || st.mode === 'stand') {
          st.stopHandled = true
          if (!REDUCED && now > 3500 && (!st.perchCount || Math.random() < 0.35)) {
            const p = findPerch()
            if (p) startPerch(p)
          }
        } else if (st.mode === 'perch' || st.mode === 'drag' || st.mode === 'sit' || st.mode === 'sitDizzy' || st.mode === 'ask') st.stopHandled = true
        // still busy (a ride, a run, walking back, dizzy): wait for it to finish, but not for ever
        else if (now - st.lastScrollAt > 9000) st.stopHandled = true
      }

      if (st.tour) {
        const T = st.tour
        T.t += dt
        if (st.mode === 'drag' || st.mode === 'sit' || st.mode === 'sitDizzy' || st.mode === 'ask') st.tour = null
        else if (T.phase === 'scroll' && T.t > 1.7 && st.mode !== 'act') {
          const p = tourSpot(T.steps[T.i])
          if (p) {
            startPerch(p)
            st.perchStay = 1e9
            T.phase = 'sit'
            T.t = 0
          } else if (T.t > 4) tourNext()
        } else if (T.phase === 'sit') {
          if (st.mode === 'perch') {
            T.sat = true
            if (!T.spoke && st.t > 0.4) {
              T.spoke = true
              st.said = ''
              const line = messages.tour?.[T.steps[T.i]]
              if (line) say(line)
            }
            if (!st.hovered && st.t > 5.4) tourNext()
          } else if (T.sat || T.t > 9) st.tour = null // the visitor moved the page away: stop
        }
      }

      if (st.mode === 'hidden') {
        st.out = damp(st.out, 0, 10, dt)
        st.x = lerp(hiddenX, peekX, st.out)
        lean = st.out
        const sec = st.pendingSection
        if (st.tour) {
          // the tour decides where to go next
        } else if (st.afterHide === 'stand' && st.t > st.wait) {
          stepOut(false)
          st.y = midY()
          st.x = hiddenX
        } else if (sec && st.t > 0.6 && quiet) {
          st.pendingSection = null
          // a new section: come out on a side, sometimes switching sides
          if (Math.random() < 0.4) st.side = st.side === 'right' ? 'left' : 'right'
          const m = messages.sections?.[sec]
          startPeek(m?.say, m?.emotion)
        } else if (quietFor > 20 && !st.idleStood && st.t > 1 && !REDUCED && !document.hidden) {
          // nothing happening: step out and stand beside the edge for a while
          st.idleStood = true
          st.idleStand = true
          stepOut(false)
          st.y = midY()
          st.x = hiddenX
        } else if (st.t > st.wait && !document.hidden) {
          if (Math.random() < 0.5) st.side = st.side === 'right' ? 'left' : 'right'
          startPeek(Math.random() < 0.55 ? pick(messages.idle) : '', null)
        }
      } else if (st.mode === 'peek') {
        st.out = ease(clamp(st.t / 0.7, 0, 1))
        st.x = lerp(hiddenX, peekX, st.out)
        lean = st.out
        if (st.pendingText && st.t > 0.55) {
          say(st.pendingText)
          st.pendingText = null
        }
        if (st.pendingSection && st.t > 1 && quiet) {
          // scrolled to another section while out: just change the message
          const m = messages.sections?.[st.pendingSection]
          st.pendingSection = null
          if (m) {
            say(m.say)
            st.t = 0.7
          }
        }
        if (!st.hovered && st.t > st.stay) hideAfter(7 + Math.random() * 8)
      } else if (st.mode === 'stepOut') {
        walking = 1
        st.moveDir = inward // walking inwards
        const speed = 2.4 * ppu
        st.x += inward * speed * dt
        st.phase += (speed * dt * Math.PI) / (0.2 * ppu)
        st.out = 1
        if ((inward < 0 && st.x <= standX) || (inward > 0 && st.x >= standX)) {
          st.x = standX
          st.mode = 'stand'
          st.t = 0
          const idleOut = st.idleStand
          st.stay = idleOut ? 30 : st.laugh ? 5.5 : 4.2
          st.idleStand = false
          st.emotion = st.laugh ? 'laugh' : 'wave'
          st.emotionT = 0
          if (!st.laugh) say(pick(idleOut ? messages.idle : messages.back || messages.idle))
        }
      } else if (st.mode === 'stand') {
        if (st.emotion === 'laugh' && st.emotionT > 2.2) st.emotion = 'calm'
        if (st.emotion === 'wave' && st.emotionT > 2) st.emotion = 'calm'
        if (st.t > 2.6 && st.emotion === 'calm') say('')
        if (quietFor > 40 && now - st.askedAt > 90000 && !REDUCED && !document.hidden) {
          // left alone long enough: walk to the middle and ask
          st.mode = 'toCenter'
          st.t = 0
          st.scrollAcc = 0
          st.emotion = 'calm'
          say('')
        } else if (!st.hovered && st.t > st.stay) goHome(2.2, '', null)
      } else if (st.mode === 'toCenter') {
        walking = 1
        const cx = vw / 2 - W / 2
        const dir = cx > st.x ? 1 : -1
        st.moveDir = dir
        const speed = 2.2 * ppu
        st.x += dir * speed * dt
        st.phase += (speed * dt * Math.PI) / (0.2 * ppu)
        if (st.scrollAcc > 40) goHome(4.4, pick(messages.bye), null)
        else if ((dir > 0 && st.x >= cx) || (dir < 0 && st.x <= cx)) {
          st.x = cx
          startAsk()
        }
      } else if (st.mode === 'perch') {
        // sitting on a heading / picture: stay with it while the page moves, legs swinging
        const spot = perchSpot(st.perch)
        if (!spot || spot.y < 70 || spot.y > vh - 30) leavePerch()
        else {
          st.x = spot.x - W / 2
          st.y = spot.y - H + (PERCH_ELEV - SEAT_DROP) * ppu
          target = perchPose(REDUCED ? 0 : st.t)
          wantYaw = 0.12 * Math.sin(st.t * 0.6)
          if (!st.tour && st.t > 1.2 && st.t < 1.3 && !st.said) {
            if (st.perchStay > 16 && messages.shoulder) say(pick(messages.shoulder))
            else {
              const m = messages.sections?.[st.section]
              if (m && Math.random() < 0.7) say(m.say)
            }
          }
          if (!st.tour && st.t > 4.5 && st.said && !(st.t < st.byeUntil)) say('')
          if (!st.hovered && st.t > (st.perchStay || 16)) leavePerch()
        }
      } else if (st.mode === 'dizzy') {
        // landed after a fall: stars round the head, then off to the nearest edge
        target = dizzyPose(REDUCED ? 0 : st.t)
        st.dizzy = st.t < 2.1
        if (st.t > 2.4) {
          st.dizzy = false
          goHome(2.6, '', null)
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
        // spun round (or shaken): the turning of the hand adds up, and slowly wears off
        st.spin = (st.spin || 0) * Math.exp(-dt / 2.5)
        if (st.spin > 3 * Math.PI && !st.spun) {
          st.spun = true
          say(pick(messages.dizzy || ['Ouch… so dizzy! 😵‍💫']))
        }
        st.dizzy = !!st.spun
      } else if (st.mode === 'land') {
        // let go: drop onto the feet, then run back to the nearest edge, hide, and come out again
        st.swing = 0
        if (st.t > 0.5) goHome(4.4, pick(messages.bye), 'stand')
      } else if (st.mode === 'sitDizzy') {
        // caught off a ride, or spun round: plop down, sit there dizzy with stars, then walk it off
        st.swing = 0
        st.angle = 0
        if (st.t < 0.9) target = sitPose(st.t)
        else target = sitDizzyPose(st.t - 0.9)
        st.dizzy = st.t > 0.5 && st.t < 3.6
        if (st.t > 3.9) {
          st.dizzy = false
          goHome(2.6, pick(messages.bye), 'stand')
        }
      } else if (st.mode === 'sit') {
        // dropped in the middle of the screen: plop down flat, then stand up and ask
        st.swing = 0
        if (st.t < 1.0) target = sitPose(st.t)
        if (st.t > 1.3) startAsk()
      } else if (st.mode === 'ask') {
        if (st.emotionT > 2.2 && st.emotion === 'wave') st.emotion = 'calm'
        // scrolling away, or no answer for a while: run back to the edge
        if (st.scrollAcc > 40) goHome(4.4, pick(messages.bye), 'stand')
        else if (st.t > 15) goHome(2.6, pick(messages.bye), 'stand')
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
          const back = st.afterHide === 'stand'
          hideAfter(back ? 1.2 + Math.random() * 0.6 : 6 + Math.random() * 6)
          if (back) st.afterHide = 'stand'
        }
      } else if (st.mode === 'run') {
        walking = 1
        const speed = 3.4 * ppu
        st.x += st.moveDir * speed * dt
        st.phase += (speed * dt * Math.PI) / (0.26 * ppu)
        if (st.t > 1.4) say('')
        // one jump half way across
        const mid = st.x + W / 2 - vw / 2
        if (st.willJump && st.jumpT < 0 && Math.abs(mid) < speed * dt * 1.5) st.jumpT = 0
        if (st.jumpT >= 0) {
          st.jumpT += dt
          target = emotions.excited(0.25)
          if (st.jumpT > 0.6) {
            st.jumpT = -1
            st.willJump = false
          }
        }
        if ((st.moveDir > 0 && st.x >= vw + 6) || (st.moveDir < 0 && st.x <= -W - 6)) {
          st.out = 0
          hideAfter(3 + Math.random() * 4)
        }
      } else if (st.mode === 'act') {
        const a = st.act
        const k = clamp(st.t / a.dur, 0, 1)
        if (a.kind === 'hop') {
          // out of the edge in an arc, landing beside it (it stays there)
          const aIn = a.side === 'right' ? -1 : 1
          const hid = a.side === 'right' ? vw + 6 : -W - 6
          const out = a.side === 'right' ? vw - W / 2 - 0.62 * ppu : -W / 2 + 0.62 * ppu
          const start = Math.abs(a.from - hid) < W * 1.5 ? a.from : hid
          st.x = lerp(start, out, ease(k))
          st.y = a.y - Math.sin(Math.PI * k) * 0.9 * ppu
          target = emotions.excited(0.25)
          wantYaw = aIn * 0.5
          st.side = a.side
          if (k >= 1) {
            st.mode = 'stand'
            st.t = 0
            st.out = 1
            st.stay = 5
            st.emotion = 'happy'
            st.emotionT = 0
          }
        } else if (a.kind === 'fall') {
          // falling faster and faster, then landing on the bottom of the screen, dizzy
          st.x = a.x
          st.y = lerp(-H - 10, a.land, k * k)
          st.angle = 0.15 * Math.sin(st.t * 7) * (1 - k)
          wantYaw = 0.25 * Math.sin(st.t * 3)
          target = fallPose(st.t)
          st.side = a.side
          if (k >= 1) {
            st.mode = 'dizzy'
            st.t = 0
            st.out = 1
            st.angle = 0
            st.dizzy = true
            st.side = st.x + W / 2 < vw / 2 ? 'left' : 'right'
            say(pick(messages.dizzy || ['Ouch… so dizzy! 😵‍💫']))
          }
        } else if (a.kind === 'perchIn') {
          // walk along to the spot, then sit down on it
          const spot = perchSpot(st.perch)
          if (!spot) hideAfter(3)
          else {
            const x1 = spot.x - W / 2
            const yWalk = spot.y - H + 3 // feet on the tops of the letters
            const ySit = spot.y - H + (PERCH_ELEV - SEAT_DROP) * ppu
            st.out = 1
            st.angle = 0
            st.moveDir = a.dir
            const tJump = a.walkDur, tStep = tJump + a.jumpDur, tSit = tStep + a.stepDur
            const stepAlong = (fromX, toX, y, dur, t) => {
              st.x = lerp(fromX, toX, dur > 0 ? Math.min(1, t / dur) : 1)
              st.y = y
              st.elev = 0
              walking = 1
              st.phase += ((Math.abs(toX - fromX) / Math.max(dur, 0.01)) * dt * Math.PI) / (0.2 * ppu)
            }
            if (st.t < tJump) {
              // along the bottom to the take-off point
              stepAlong(a.x0, a.xJ, a.y0, a.walkDur, st.t)
            } else if (st.t < tStep) {
              // crouch, leap up in an arc, land with bent knees
              const kk = (st.t - tJump) / a.jumpDur
              const u = clamp((kk - 0.2) / 0.65, 0, 1)
              // high enough that it peaks above the ledge and drops onto it
              const h = 0.32 * Math.max(0, a.y0 - yWalk) + 0.5 * ppu
              st.x = lerp(a.xJ, a.xL, ease(u))
              st.y = lerp(a.y0, yWalk, u) - 4 * h * u * (1 - u)
              st.elev = 0
              target = jumpUpPose(kk)
              wantYaw = a.dir * 0.55
            } else if (st.t < tSit) {
              // a step or two along the top
              stepAlong(a.xL, x1, a.jumpDur ? yWalk : lerp(a.y0, yWalk, Math.min(1, (st.t - tStep) / a.stepDur)), a.stepDur, st.t - tStep)
            } else {
              const v = Math.min(1, (st.t - tSit) / 0.5)
              const e = ease(v)
              st.x = x1
              st.y = lerp(yWalk, ySit, e)
              st.elev = PERCH_ELEV * e
              target = perchPose(0)
              wantYaw = st.moveDir * 0.5 * (1 - e)
              if (v >= 1) {
                st.mode = 'perch'
                st.t = 0
                st.said = ''
                // the bubble opens towards the middle of the screen, so it is never cut off at an edge
                st.side = st.x + W / 2 < vw / 2 ? 'left' : 'right'
              }
            }
          }
        } else if (a.kind === 'perchOut') {
          // a jump off the ledge and out of the screen
          const u = ease(k)
          st.x = lerp(a.x0, a.x1, u)
          st.y = a.y0 - Math.sin(Math.PI * k) * 0.8 * ppu + k * k * 0.6 * ppu
          st.moveDir = a.x1 > a.x0 ? 1 : -1
          wantYaw = st.moveDir * 0.9
          target = emotions.excited(0.25)
          st.elev = damp(st.elev, 0, 6, dt)
        } else if (a.kind === 'ride') {
          const ride = ridesFor(who)[st.rideIdx || 0]
          st.rideOn = true
          st.moveDir = a.dir
          st.elev = damp(st.elev, ride.elev, 12, dt)
          const u = k
          st.x = a.dir > 0 ? lerp(-W - 40, vw + 40, u) : lerp(vw + 40, -W - 40, u)
          st.y = lerp(a.y0, a.y1, ease(u)) + Math.sin(u * Math.PI * 2) * 0.03 * vh
          // nose up while climbing (down while diving), with a little rumble
          const pitch = a.up ? ride.pitch[0] : ride.pitch[1]
          st.angle = a.dir * (pitch + ride.rumble * Math.sin(st.t * ride.buzz))
          wantYaw = a.dir * 1.45
          target = ride.pose(st.t)
          st.side = a.side
        }
        if (k >= 1 && st.mode === 'act') {
          st.out = 0
          hideAfter(2 + Math.random() * 3)
          st.nextActAt = now + 250
        }
      }

      // ------------------------------------------------ body
      st.hang = damp(st.hang, hanging, hanging ? 14 : 7, dt)
      // standing and walking stay upright; peeking leans round the edge; actions set their own angle
      if (!hanging && st.mode !== 'act') st.angle = damp(st.angle, -inward * PEEK_LEAN * lean, 8, dt)
      const peeking = st.mode === 'peek' || st.mode === 'hidden'
      const facingUs = st.mode === 'sit' || st.mode === 'sitDizzy' || st.mode === 'ask'
      if (wantYaw === null) {
        wantYaw = walking
          ? st.moveDir * 1.25
          : st.mode === 'drag'
            ? st.yaw
            : peeking
              ? inward * 0.25
              : facingUs
                ? inward * 0.15
                : inward * 0.4
      }
      if (st.mode !== 'drag') st.yaw = damp(st.yaw, wantYaw, 7, dt)
      st.walk = damp(st.walk ?? 0, walking && st.jumpT < 0 ? 1 : 0, 8, dt)
      if (st.mode !== 'act') st.elev = damp(st.elev, st.mode === 'perch' ? PERCH_ELEV : 0, 10, dt)

      if (st.hang > 0.02) target = hangPose(st.t, st.swing)
      else if (!target && peeking) target = peekPose(REDUCED ? 0 : st.emotionT, inward)
      if (!target) {
        const ctx = { contentOnLeft: st.side === 'right' }
        target = (emotions[st.emotion] || emotions.calm)(REDUCED ? 0 : st.emotionT, ctx)
      }
      // scrolling again soon after: just a casual glance the way the page is going
      if (now < st.glanceUntil && (st.mode === 'stand' || st.mode === 'peek' || st.mode === 'perch')) {
        const g = Math.sin(Math.PI * clamp((now - st.glanceStart) / 1100, 0, 1))
        target = {
          ...target,
          'head.x': (target['head.x'] || 0) + 0.3 * st.glanceDir * g,
          'head.y': (target['head.y'] || 0) + 0.15 * inward * g,
          'chest.x': (target['chest.x'] || 0) + 0.05 * st.glanceDir * g,
        }
      }
      const wp = st.walk > 0.01 ? walkPose(st.phase) : null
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
          // the clickable area follows the body: the head while peeking, under the hand when hanging
          const hs = hit.current.style
          if (st.hang > 0.5) {
            hs.top = `${st.grabPx - 0.25 * ppu}px`
            hs.left = `${W / 2 - 0.32 * ppu}px`
            hs.height = `${MODEL_HEIGHT * ppu}px`
          } else if (peeking) {
            hs.top = `${H - MODEL_HEIGHT * ppu - 4}px`
            hs.left = `${W / 2 - 0.32 * ppu + inward * 0.34 * ppu}px`
            hs.height = `${0.6 * MODEL_HEIGHT * ppu}px`
          } else {
            hs.top = `${H - MODEL_HEIGHT * ppu - 4}px`
            hs.left = `${W / 2 - 0.32 * ppu}px`
            hs.height = `${MODEL_HEIGHT * ppu}px`
          }
          const catchable = st.mode === 'act' && (st.act?.kind === 'ride' || st.act?.kind === 'fall')
          if (catchable) {
            // flying past: a big target round the rider (and its rocket / plane), raised with it, easy to grab
            hs.top = `${H - (MODEL_HEIGHT + st.elev + 0.25) * ppu}px`
            hs.left = `${W / 2 - 0.8 * ppu}px`
            hs.width = `${1.6 * ppu}px`
            hs.height = `${(MODEL_HEIGHT + 0.5) * ppu}px`
          } else hs.width = `${0.64 * ppu}px`
          const busy = st.mode === 'walk' || st.mode === 'run' || st.mode === 'stepOut' || (st.mode === 'act' && !catchable)
          hs.pointerEvents = visible && !busy ? 'auto' : 'none'
        }
        // while peeking the head is well inside the edge: keep the bubble over it, on screen
        const b = bubbleEl.current
        if (b) {
          const off = peeking ? `${Math.round(0.45 * ppu)}px` : '0px'
          b.style.marginRight = st.side === 'right' ? off : '0px'
          b.style.marginLeft = st.side === 'left' ? off : '0px'
        }
        if (starsEl.current) {
          const on = st.dizzy && visible
          if (starsEl.current.style.display !== (on ? 'block' : 'none')) starsEl.current.style.display = on ? 'block' : 'none'
          // round the head wherever it is: lower while sitting on the floor
          if (on) starsEl.current.style.transform = `translateY(${(-(st.pose.lift || 0) * MODEL_HEIGHT * ppu).toFixed(1)}px)`
        }
        if (visible && st.invalidate) st.invalidate()
      }
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('buddy-scroll', onScroll)
      window.removeEventListener('buddy-nav', onNav)
      window.removeEventListener('buddy-tour', onTour)
      window.removeEventListener('buddy-hide', onHide)
      window.clearTimeout(tourLater)
    }
  }, [messages, who])

  // ------------------------------------------------------------------ mouse and touch
  useEffect(() => {
    const el = hit.current
    if (!el) return
    const st = state.current
    let down = null

    const onDown = (e) => {
      st.lastActivity = performance.now()
      st.idleStood = false
      // a ride or a fall can be caught; any other action is let finish
      const catching = st.mode === 'act' && (st.act?.kind === 'ride' || st.act?.kind === 'fall')
      if (st.mode === 'walk' || st.mode === 'run' || st.mode === 'stepOut' || (st.mode === 'act' && !catching)) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      // the page must not scroll while the helper is held (the site's smooth scroll listens on the whole page)
      window.dispatchEvent(new CustomEvent('scroll-lock', { detail: true }))
      down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false }
      st.pointer = { x: e.clientX, y: e.clientY }
      st.spin = 0
      st.spun = false
      st.caught = false
      st.lastHeading = null
      // caught in mid-air: taken straight off the ride, into the hand
      if (catching) {
        st.caught = true
        st.act = null
        st.rideOn = false
        st.elev = 0
        startDrag()
        down.moved = true
        setBubble({ text: pick(messages.caught || messages.drag), side: st.side, high: true })
      }
    }
    const startDrag = () => {
      // picked up by the back of the shirt
      st.mode = 'drag'
      st.perch = null
      st.lastPx = undefined
      st.fvx = 0
      st.prevVx = 0
      st.t = 0
      st.swing = 0
      st.angle = 0
      st.out = 1
      st.grabPx = Math.round(st.size.H * 0.26)
      st.said = '__drag'
      setAsking(false)
      document.body.classList.add('buddy-dragging')
    }
    const onMove = (e) => {
      if (!down) return
      // how much the hand turns while it moves: round and round (or back and forth) makes it dizzy
      const mx = e.clientX - st.pointer.x
      const my = e.clientY - st.pointer.y
      if (Math.hypot(mx, my) > 4) {
        const h = Math.atan2(my, mx)
        if (st.lastHeading !== null && st.mode === 'drag') {
          let d = h - st.lastHeading
          d = Math.atan2(Math.sin(d), Math.cos(d))
          st.spin = (st.spin || 0) + Math.abs(d)
        }
        st.lastHeading = h
      }
      st.pointer.x = e.clientX
      st.pointer.y = e.clientY
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        down.moved = true
        startDrag()
        setBubble({ text: pick(messages.drag), side: st.side, high: true })
      }
    }
    const onUp = () => {
      if (!down) return
      const wasDrag = down.moved
      down = null
      window.dispatchEvent(new CustomEvent('scroll-lock', { detail: false }))
      document.body.classList.remove('buddy-dragging')
      if (wasDrag) {
        const vw = viewW()
        // it drops from the hand onto its feet (the bottom of its little canvas), staying on screen
        st.y = clamp(st.y, 70, window.innerHeight - st.size.H)
        st.x = clamp(st.x, -st.size.W * 0.3, vw - st.size.W * 0.7)
        setBubble({ text: '', side: st.side, high: false })
        st.said = ''
        // caught off a ride, or spun round: wherever it is let go, it sits down dizzy
        if (st.caught || st.spun) {
          st.caught = false
          st.spun = false
          st.mode = 'sitDizzy'
          st.t = 0
          st.dizzy = false
          st.said = '__dizzy'
          setBubble({ text: pick(messages.dizzy || ['Ouch… so dizzy! 😵‍💫']), side: st.side, high: false })
          return
        }
        // let go on or near a photo: jump onto the shoulder and sit there
        const photo = REDUCED ? null : st.photoAt([[st.pointer.x, st.pointer.y], [st.x + st.size.W / 2, st.y + st.size.H * 0.8]])
        if (photo) {
          st.startPerch(photo, true)
          return
        }
        // dropped in the middle of the screen: sit down, then stand up and ask a question
        const mid = (st.x + st.size.W / 2) / vw
        st.mode = mid > 0.28 && mid < 0.72 ? 'sit' : 'land'
        st.t = 0
      } else if (st.mode === 'peek') {
        // a click while peeking: laugh, step out and stand beside the edge
        st.stepOut?.(true)
      } else if (st.mode === 'stand' || st.mode === 'perch') {
        st.emotion = 'laugh'
        st.emotionT = 0
        st.stay = Math.max(st.stay, st.t + 3)
        st.said = ''
        setBubble({ text: pick(messages.laugh || messages.poke), side: st.side, high: false })
      } else if (st.mode === 'land') {
        st.emotion = pick(['excited', 'happy', 'shy'])
        st.emotionT = 0
      }
    }
    // touches on the helper stay with the helper: they never reach a page-wide smooth-scroll listener
    const keepTouch = (e) => {
      e.stopPropagation()
      if (e.type === 'touchmove' && e.cancelable) e.preventDefault()
    }
    const onEnter = () => (st.hovered = true)
    const onLeave = () => (st.hovered = false)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('touchstart', keepTouch, { passive: false })
    el.addEventListener('touchmove', keepTouch, { passive: false })
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('touchstart', keepTouch)
      el.removeEventListener('touchmove', keepTouch)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [messages])

  // the answer to "visit our company?"
  const answer = (yes) => {
    const st = state.current
    st.lastActivity = performance.now()
    if (yes) window.open(COMPANY_URL, '_blank', 'noopener,noreferrer')
    st.goHome?.(yes ? 2.6 : 4.4, yes ? messages.yes || 'Yay! See you there 🎉' : pick(messages.bye), 'stand')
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
          <Puppet who={who} state={state} withRide={withRide} />
        </Suspense>
      </Canvas>
      <div
        ref={hit}
        className="buddy-hit"
        style={{ left: W / 2 - 0.32 * ppu, width: 0.64 * ppu, height: MODEL_HEIGHT * ppu }}
        title="Drag me!"
      />
      <div className="buddy-stars" ref={starsEl} style={{ top: H - MODEL_HEIGHT * ppu + 0.08 * ppu }}>
        <span>★</span>
        <span>★</span>
        <span>★</span>
      </div>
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
          ref={bubbleEl}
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
