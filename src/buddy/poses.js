// Body language for the little helper character (Mari or Candy). Every pose is a list of joint angles (radians) on the rigged model.
//
// Arm settings:  raise = lift the whole arm out to the side,  swing = lift it forwards,
//                bend  = bend the elbow forwards,             lift  = bend the elbow outwards/up,
//                wrist = bend the hand outwards,              twist = roll the whole arm at the shoulder
//                        (1.57 turns the palm to face forwards, so a bent elbow lifts the hand up beside the head),
//                palm  = turn the hand at the wrist (positive turns the palm to face forwards).
// Lifting an arm high also lifts the shoulder a little, like a real body does.
// Leg settings:  swing = lift the thigh forwards,  knee = bend the knee,  toe = point the toes down
//                (the foot otherwise stays flat on the ground).
// Body:          nod (look down), tilt (lean head), turn (look sideways), lean/twist (upper body),
//                hipTwist, crouch (bend both knees and sink), jump (in model heights), sway (turn whole body).

const THIGH = 0.1435 // bone lengths in model units, for keeping the feet on the floor
const SHIN = 0.09
export const MODEL_HEIGHT = 1.25

const add = (o, k, v) => {
  if (v) o[k] = (o[k] || 0) + v
}

export function arm(o, side, { raise = 0, swing = 0, twist = 0, bend = 0, lift = 0, wrist = 0, palm = 0 } = {}) {
  const m = side === 'L' ? 1 : -1
  const shrug = 0.3 * Math.max(0, raise - 0.5)
  add(o, `shoulder${side}.z`, shrug * m)
  add(o, `upperArm${side}.z`, (raise - shrug) * m)
  add(o, `upperArm${side}.x`, -swing)
  add(o, `upperArm${side}.y`, twist * m)
  add(o, `foreArm${side}.x`, -bend)
  add(o, `foreArm${side}.z`, lift * m)
  add(o, `hand${side}.z`, wrist * m)
  add(o, `hand${side}.y`, palm * m)
}

export function leg(o, side, { swing = 0, knee = 0, toe = 0 } = {}) {
  add(o, `thigh${side}.x`, -swing)
  add(o, `shin${side}.x`, knee)
  add(o, `foot${side}.x`, swing - knee + toe) // keeps the sole level
}

export function body(o, { nod = 0, tilt = 0, turn = 0, lean = 0, twist = 0, side = 0, hipTwist = 0, crouch = 0, jump = 0, sway = 0 } = {}) {
  add(o, 'head.x', nod)
  add(o, 'head.z', tilt)
  add(o, 'head.y', turn)
  add(o, 'chest.x', lean)
  add(o, 'chest.y', twist)
  add(o, 'chest.z', side)
  add(o, 'hips.y', hipTwist)
  add(o, 'sway', sway)
  if (crouch) {
    leg(o, 'L', { swing: crouch, knee: crouch * 2 })
    leg(o, 'R', { swing: crouch, knee: crouch * 2 })
    add(o, 'chest.x', crouch * 0.35)
    add(o, 'lift', -((THIGH + SHIN) * (1 - Math.cos(crouch))) / MODEL_HEIGHT)
  }
  add(o, 'lift', jump)
}

// arms hanging relaxed, elbows soft
function relaxed(o, e = 0) {
  const breathe = Math.sin(e * 2.1)
  arm(o, 'L', { raise: -0.03 + 0.01 * breathe, bend: 0.22 })
  arm(o, 'R', { raise: -0.03 + 0.01 * breathe, bend: 0.22 })
  add(o, 'chest.x', 0.012 * breathe)
}

// a little hop: crouch, spring up, land softly. `k` = 0..1 through one hop.
function hop(o, k, height) {
  const air = k > 0.3 && k < 0.85 ? Math.sin(((k - 0.3) / 0.55) * Math.PI) : 0
  const crouch = k <= 0.3 ? Math.sin((k / 0.3) * Math.PI) * 0.35 : k >= 0.85 ? Math.sin(((k - 0.85) / 0.15) * Math.PI) * 0.25 : 0
  body(o, { crouch, jump: air * height })
  leg(o, 'L', { toe: air * 0.4 })
  leg(o, 'R', { toe: air * 0.4 })
  return air
}

export const emotions = {
  calm: (e) => {
    const o = {}
    relaxed(o, e)
    body(o, { tilt: 0.04 * Math.sin(e * 0.9), turn: 0.12 * Math.sin(e * 0.45) })
    return o
  },

  wave: (e) => {
    const o = {}
    // right hand up beside the head, waving from the elbow
    // upper arm low and out, arm rolled so the palm faces us, elbow bent up, waving from the elbow
    arm(o, 'R', { raise: 1.05, swing: 0.1, twist: 1.5, bend: 1.25 + 0.2 * Math.sin(e * 8), wrist: 0.06 * Math.sin(e * 8 - 0.8) })
    arm(o, 'L', { raise: -0.03, bend: 0.25 })
    body(o, { tilt: -0.12, side: -0.05, nod: -0.05 + 0.03 * Math.sin(e * 4.5) })
    return o
  },

  happy: (e) => {
    const o = {}
    const k = (e * 1.6) % 1
    const air = hop(o, k, 0.035)
    // little fists of joy, elbows bent
    arm(o, 'L', { raise: 0.35 + air * 0.25, swing: 0.15, bend: 1.3 - air * 0.3 })
    arm(o, 'R', { raise: 0.35 + air * 0.25, swing: 0.15, bend: 1.3 - air * 0.3 })
    body(o, { nod: -0.1 * air + 0.05, tilt: 0.1 * Math.sin(e * 3.2) })
    return o
  },

  excited: (e) => {
    const o = {}
    const k = (e * 1.2) % 1
    const air = hop(o, k, 0.09)
    // both arms up in a big "yay!"
    const up = 0.75 + 0.25 * air
    // elbows out at chest height, forearms up, open palms to the front
    arm(o, 'L', { raise: 0.9 + 0.2 * up, swing: 0.1, twist: 1.5, bend: 1.3 + 0.2 * up })
    arm(o, 'R', { raise: 0.9 + 0.2 * up, swing: 0.1, twist: 1.5, bend: 1.3 + 0.2 * up })
    body(o, { nod: -0.15, tilt: 0.06 * Math.sin(e * 5) })
    return o
  },

  thinking: (e) => {
    const o = {}
    // right hand on the chin, left arm folded under it
    arm(o, 'R', { raise: -0.2, swing: 1.3, bend: 1.8, lift: -0.55, wrist: 0.25 + 0.08 * Math.sin(e * 3) })
    arm(o, 'L', { raise: -0.1, swing: 0.45, bend: 1.4, lift: -0.8 })
    body(o, { tilt: 0.22 + 0.03 * Math.sin(e * 1.4), turn: -0.25 + 0.08 * Math.sin(e * 0.7), nod: -0.12, hipTwist: 0.06 })
    leg(o, 'L', { swing: 0.05, knee: 0.15 })
    return o
  },

  point: (e, ctx) => {
    const o = {}
    // point at the text block: his right arm points to the left of the screen
    const s = ctx.contentOnLeft ? 'R' : 'L'
    const other = s === 'R' ? 'L' : 'R'
    // open hand, palm up, presenting the text ("this way")
    arm(o, s, { raise: 0.85 + 0.04 * Math.sin(e * 5), swing: 0.45, bend: 0.4, lift: 0.35, palm: 1.5, wrist: 0.2 })
    arm(o, other, { raise: -0.03, bend: 0.25 })
    const look = ctx.contentOnLeft ? -0.4 : 0.4
    body(o, { turn: -look, tilt: look * 0.2, twist: -look * 0.3 })
    return o
  },

  nod: (e) => {
    const o = {}
    relaxed(o, e)
    body(o, { nod: 0.2 * Math.sin(e * 8) * Math.exp(-e * 0.6) })
    return o
  },

  laugh: (e) => {
    const o = {}
    // hands on the tummy, head thrown back a little, shoulders shaking with laughter
    const shake = Math.sin(e * 17)
    arm(o, 'L', { raise: -0.08, swing: 0.55, bend: 1.05, lift: -0.7 })
    arm(o, 'R', { raise: -0.08, swing: 0.55, bend: 1.05, lift: -0.7 })
    body(o, { nod: -0.2 + 0.05 * shake, tilt: 0.1 * Math.sin(e * 4), lean: -0.06 + 0.04 * shake })
    add(o, 'lift', 0.006 * Math.abs(shake))
    return o
  },

  shy: (e) => {
    const o = {}
    // hands together in front, head down, one foot drawing circles
    arm(o, 'L', { raise: -0.12, swing: 0.4, bend: 0.75, lift: -0.75 })
    arm(o, 'R', { raise: -0.12, swing: 0.4, bend: 0.75, lift: -0.75 })
    body(o, { nod: 0.22, tilt: 0.25 + 0.04 * Math.sin(e * 2), turn: 0.2, sway: 0.1 * Math.sin(e * 1.8) })
    leg(o, 'R', { swing: 0.12, knee: 0.3 + 0.12 * Math.sin(e * 3), toe: 0.5 })
    return o
  },
}

// Peeking round the edge of the screen: the body stays behind the edge, the head and shoulders lean out
// round it and both hands hold on to the edge (one beside the cheek, one lower down).
// `inward` = -1 when peeking from the right edge, +1 from the left edge. `e` = seconds since it came out.
export function peekPose(e, inward) {
  const o = {}
  const k = -inward // which way "round the edge" is, in the pose's own left/right
  const near = inward < 0 ? 'R' : 'L' // the hand on the screen side
  const far = near === 'R' ? 'L' : 'R'
  const bob = Math.sin(e * 2.2)
  arm(o, near, { raise: 0.2, swing: 1.05, bend: 1.75 + 0.05 * Math.sin(e * 3.1), lift: -0.35, wrist: 0.2 })
  arm(o, far, { raise: -0.05, swing: 0.75, bend: 1.25, lift: -0.95 })
  body(o, { side: 0.38 * k, tilt: (0.34 + 0.04 * bob) * k, nod: -0.04 + 0.02 * bob, turn: 0.18 * k, twist: 0.1 * k })
  return o
}

// Sitting flat on the floor after a drop: legs straight out in front, hands on the floor beside the hips.
export function sitPose(e) {
  const o = {}
  const breathe = Math.sin(e * 2.4)
  leg(o, 'L', { swing: 1.4, knee: 0.08, toe: -1.15 })
  leg(o, 'R', { swing: 1.4, knee: 0.08, toe: -1.15 })
  arm(o, 'L', { raise: 0.28, swing: -0.25, bend: 0.15 })
  arm(o, 'R', { raise: 0.28, swing: -0.25, bend: 0.15 })
  body(o, { lean: -0.12 + 0.02 * breathe, tilt: 0.12 * Math.sin(e * 1.3), nod: -0.06 })
  add(o, 'lift', -(THIGH + SHIN + 0.035) / MODEL_HEIGHT)
  return o
}

// Falling down the screen: arms up and flapping, legs kicking.
export function fallPose(t) {
  const o = {}
  arm(o, 'L', { raise: 2.2 + 0.3 * Math.sin(t * 13), swing: 0.25, bend: 0.35 })
  arm(o, 'R', { raise: 2.2 + 0.3 * Math.sin(t * 13 + 1.7), swing: 0.25, bend: 0.35 })
  leg(o, 'L', { swing: 0.45 + 0.3 * Math.sin(t * 11), knee: 0.9 + 0.3 * Math.sin(t * 11) })
  leg(o, 'R', { swing: 0.45 - 0.3 * Math.sin(t * 11), knee: 0.9 - 0.3 * Math.sin(t * 11) })
  body(o, { nod: -0.22, tilt: 0.1 * Math.sin(t * 5) })
  return o
}

// Flying up like a superhero: one fist straight up, the other arm down by the side, legs together.
export function flyPose(t) {
  const o = {}
  arm(o, 'R', { raise: 0.12, swing: 2.95, bend: 0.05 })
  arm(o, 'L', { raise: 0.1, swing: -0.15, bend: 0.15 })
  leg(o, 'L', { swing: -0.05, knee: 0.05, toe: 0.7 })
  leg(o, 'R', { swing: 0.18, knee: 0.55 + 0.08 * Math.sin(t * 9), toe: 0.7 })
  body(o, { nod: -0.22 })
  return o
}

// Riding the paper plane: sitting on it with the legs along it, holding on at the front.
export function ridePose(t) {
  const o = {}
  leg(o, 'L', { swing: 1.35, knee: 0.3, toe: -0.9 })
  leg(o, 'R', { swing: 1.35, knee: 0.3, toe: -0.9 })
  arm(o, 'L', { raise: 0.05, swing: 0.85, bend: 0.45 })
  arm(o, 'R', { raise: 0.05, swing: 0.85, bend: 0.45 })
  body(o, { lean: 0.12, nod: -0.08 + 0.03 * Math.sin(t * 3), tilt: 0.05 * Math.sin(t * 2) })
  add(o, 'lift', -(THIGH + SHIN + 0.035) / MODEL_HEIGHT)
  return o
}

// One walk step cycle. `phase` runs 0..2π for two steps.
// Held up by the back of the shirt: shoulders pulled up, arms and legs dangling and kicking a little.
// `t` = seconds since being picked up, `swing` = how fast the body is swinging (radians per second).
export function hangPose(t, swing = 0) {
  const o = {}
  const kick = Math.sin(t * 7.5)
  const flail = Math.sin(t * 5.3 + 1)
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    add(o, `shoulder${s}.z`, 0.32 * m) // the shirt pulls the shoulders up
    arm(o, s, { raise: 0.32 + 0.12 * flail * m, swing: 0.25, bend: 0.55 + 0.15 * flail })
  }
  leg(o, 'L', { swing: 0.22 + 0.28 * kick, knee: 0.45 + 0.25 * kick, toe: 0.5 })
  leg(o, 'R', { swing: 0.22 - 0.28 * kick, knee: 0.45 - 0.25 * kick, toe: 0.5 })
  body(o, { nod: 0.12 - swing * 0.04, tilt: 0.08 * Math.sin(t * 2.2), lean: -0.06 })
  return o
}

export function walkPose(phase) {
  const o = {}
  const s = Math.sin(phase)
  const c = Math.cos(phase)
  const stride = 0.45
  leg(o, 'L', { swing: stride * s, knee: 0.08 + 0.8 * Math.max(0, c) ** 1.5 })
  leg(o, 'R', { swing: -stride * s, knee: 0.08 + 0.8 * Math.max(0, -c) ** 1.5 })
  arm(o, 'L', { raise: 0.04, swing: -0.42 * s, bend: 0.35 + 0.2 * Math.max(0, -s) })
  arm(o, 'R', { raise: 0.04, swing: 0.42 * s, bend: 0.35 + 0.2 * Math.max(0, s) })
  body(o, { lean: 0.06, twist: 0.12 * s, hipTwist: -0.1 * s, nod: -0.03, tilt: 0.03 * s })
  // keep the standing foot on the floor
  add(o, 'lift', -((THIGH + SHIN) * (1 - Math.cos(stride * s))) / MODEL_HEIGHT + 0.006 * (1 - Math.abs(s)))
  return o
}

export const BONE_KEYS = [
  'hips', 'chest', 'head', 'shoulderL', 'upperArmL', 'foreArmL', 'handL', 'shoulderR', 'upperArmR', 'foreArmR', 'handR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
].flatMap((b) => ['x', 'y', 'z'].map((a) => `${b}.${a}`))
export const POSE_KEYS = [...BONE_KEYS, 'lift', 'sway']

// Riding the rocket: sitting astride it, knees bent down over its sides, both hands holding on in front.
export function rocketPose(t) {
  const o = {}
  const shake = Math.sin(t * 31) * 0.015
  leg(o, 'L', { swing: 1.05, knee: 1.25, toe: 0.2 })
  leg(o, 'R', { swing: 1.05, knee: 1.25, toe: 0.2 })
  arm(o, 'L', { raise: 0.1, swing: 0.75, bend: 0.75 })
  arm(o, 'R', { raise: 0.1, swing: 0.75, bend: 0.75 })
  body(o, { lean: 0.22 + shake, nod: -0.12, tilt: 0.04 * Math.sin(t * 2.5) })
  add(o, 'lift', -(THIGH + SHIN + 0.035) / MODEL_HEIGHT)
  return o
}

// Dancing in the middle of the screen: one arm punching up overhead, the other hand on the hip, swapping on
// every beat, with a bounce, a knee lift and swinging hips.
export function dancePose(t) {
  const o = {}
  const beat = t * 2.2 // beats
  const k = beat % 1
  const left = Math.floor(beat) % 2 === 0
  const up = Math.sin(Math.min(1, k * 2.5) * Math.PI * 0.5) // arm shoots up quickly, then holds
  const upArm = left ? 'L' : 'R'
  const hipArm = left ? 'R' : 'L'
  arm(o, upArm, { raise: 0.5 + 1.9 * up, swing: 0.25, bend: 0.5 - 0.25 * up, wrist: 0.3 * up })
  arm(o, hipArm, { raise: 0.55, swing: -0.15, bend: 1.7, lift: -0.5 })
  // knee lift on the same side as the raised arm
  const kneeUp = Math.sin(k * Math.PI)
  leg(o, upArm, { swing: 0.7 * kneeUp, knee: 1.3 * kneeUp })
  const bounce = Math.abs(Math.sin(beat * Math.PI))
  const side = left ? 1 : -1
  body(o, { jump: 0.06 * bounce, tilt: 0.18 * side, side: 0.14 * side, hipTwist: 0.3 * side, nod: -0.06, sway: 0.1 * side })
  return o
}

// A hip-rolling step: stepping side to side with soft knees while the hips roll round, arms bent and swinging.
export function hipRollPose(t) {
  const o = {}
  const w = t * Math.PI * 2 * 0.9
  const s = Math.sin(w)
  const c = Math.cos(w)
  leg(o, 'L', { swing: 0.38 * Math.max(0, s), knee: 0.8 * Math.max(0, s) })
  leg(o, 'R', { swing: 0.38 * Math.max(0, -s), knee: 0.8 * Math.max(0, -s) })
  arm(o, 'L', { raise: 0.35, swing: 0.55 + 0.3 * s, bend: 1.45, wrist: 0.2 * c })
  arm(o, 'R', { raise: 0.35, swing: 0.55 - 0.3 * s, bend: 1.45, wrist: -0.2 * c })
  body(o, { crouch: 0.14, hipTwist: 0.6 * s, side: 0.22 * c, tilt: -0.14 * c, lean: 0.06 * c, sway: 0.22 * s, nod: -0.04 })
  return o
}

// Sitting on the top of a heading or a picture: legs hanging over the edge and swinging, hands on the ledge.
export function perchPose(t) {
  const o = {}
  const sw = Math.sin(t * 2.6)
  leg(o, 'L', { swing: 1.45, knee: 1.3 + 0.28 * sw, toe: 0.25 })
  leg(o, 'R', { swing: 1.45, knee: 1.3 - 0.28 * sw, toe: 0.25 })
  arm(o, 'L', { raise: 0.34, swing: -0.12, bend: 0.2 })
  arm(o, 'R', { raise: 0.34, swing: -0.12, bend: 0.2 })
  body(o, { lean: 0.04, nod: -0.05 + 0.03 * Math.sin(t * 1.3), tilt: 0.07 * Math.sin(t * 0.9) })
  add(o, 'lift', -(THIGH + SHIN + 0.035) / MODEL_HEIGHT)
  return o
}

// A big jump up onto a ledge. `k` = 0..1 through the jump: crouch (0-0.2), in the air (0.2-0.85),
// landing with bent knees (0.85-1).
export function jumpUpPose(k) {
  const o = {}
  const crouch = k < 0.2 ? Math.sin((k / 0.2) * Math.PI) * 0.42 : k > 0.85 ? Math.sin(((k - 0.85) / 0.15) * Math.PI) * 0.32 : 0
  const air = k > 0.2 && k < 0.85 ? Math.sin(((k - 0.2) / 0.65) * Math.PI) : 0
  body(o, { crouch, nod: -0.12 * air, lean: 0.08 * crouch })
  // arms swing back while crouching, then up while flying
  const up = k < 0.2 ? -0.25 * Math.sin((k / 0.2) * Math.PI) : 0.35 + 0.85 * air
  arm(o, 'L', { raise: 0.1 + up, swing: 0.15, bend: 0.45 })
  arm(o, 'R', { raise: 0.1 + up, swing: 0.15, bend: 0.45 })
  // one knee tucked up, the other trailing, toes pointed
  leg(o, 'L', { swing: 0.45 * air, knee: 0.9 * air, toe: 0.3 * air })
  leg(o, 'R', { swing: -0.12 * air, knee: 0.35 * air, toe: 0.45 * air })
  return o
}

// Dizzy after a fall: the head rolls round, the body wobbles, arms loose.
export function dizzyPose(t) {
  const o = {}
  const a = t * 5.2
  arm(o, 'L', { raise: 0.32 + 0.1 * Math.sin(a), bend: 0.35 })
  arm(o, 'R', { raise: 0.32 + 0.1 * Math.cos(a), bend: 0.35 })
  body(o, { crouch: 0.08, nod: 0.12 * Math.cos(a), tilt: 0.24 * Math.sin(a), side: 0.09 * Math.sin(a + 0.6), sway: 0.07 * Math.sin(a * 0.5) })
  return o
}
