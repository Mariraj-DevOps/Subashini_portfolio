import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import type * as THREE_NS from 'three';

interface SplashScreenProps {
  /** the sheet is about to crumple: mount the page behind it */
  onReveal: () => void;
  /** the sheet has gone: remove this layer */
  onComplete: () => void;
}

/**
 * The opening: a real 3D gold coin (lit like metal, with a raised S, a beaded ring, a milled edge and
 * the Candrix mark on the back) arrives spinning, her name rises letter by letter, then the coin sinks
 * into the dark sheet, the sheet crumples into a ball like paper, and the ball spins away and fades.
 * Three.js is loaded only for this, and the page falls back to a plain fade if WebGL is not available.
 */

const NAME = 'Subashini';
const NAME_FONT = "'Dancing Script Local', 'Dancing Script', cursive";
const FONT_TIMEOUT_MS = 1200;
const GL_TIMEOUT_MS = 2500;
const BG = ['#2b1942', '#170e27', '#0c0717'];
const CSS_BG = `radial-gradient(75% 75% at 50% 50%, ${BG[0]} 0%, ${BG[1]} 45%, ${BG[2]} 100%)`;

const waitForFonts = (): Promise<void> => {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || typeof fonts.load !== 'function') return Promise.resolve();
  const load = Promise.all([
    fonts.load(`700 64px 'Dancing Script Local'`, NAME),
    fonts.load(`italic 500 64px 'Cormorant Garamond'`, 'S'),
  ]).then(() => undefined).catch(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
  return Promise.race([load, timeout]);
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/* ---------- textures drawn at start-up ---------- */

/** the sheet: the same deep violet as before, with a faint paper grain */
function drawPaper(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')!;
  const { width: w, height: h } = c;
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, BG[0]);
  g.addColorStop(0.45, BG[1]);
  g.addColorStop(1, BG[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const tile = canvas(128, 128);
  const t = tile.getContext('2d')!;
  const img = t.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 10;
  }
  t.putImageData(img, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!;
  ctx.fillRect(0, 0, w, h);
}

/** height of a coin face, 0 (low) to 1 (high): field, raised rim, beaded ring and the motif */
function faceHeight(size: number, motif: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const c = canvas(size, size);
  const ctx = c.getContext('2d')!;
  const m = size / 2;
  ctx.fillStyle = 'rgb(90,90,90)';
  ctx.fillRect(0, 0, size, size);
  // raised rim with a soft inner slope
  ctx.save();
  ctx.shadowColor = 'white';
  ctx.shadowBlur = size * 0.012;
  ctx.strokeStyle = 'white';
  ctx.lineWidth = size * 0.07;
  ctx.beginPath();
  ctx.arc(m, m, size * 0.455, 0, Math.PI * 2);
  ctx.stroke();
  // beads
  const beads = 72;
  ctx.fillStyle = 'rgb(215,215,215)';
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(m + Math.cos(a) * size * 0.385, m + Math.sin(a) * size * 0.385, size * 0.0085, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'white';
  ctx.shadowBlur = size * 0.008;
  motif(ctx, size);
  ctx.restore();
  return c;
}

/** turn a height map into a tangent-space normal map */
function normalsFrom(height: HTMLCanvasElement, strength: number) {
  const w = height.width;
  const h = height.height;
  const src = height.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = canvas(w, h);
  const octx = out.getContext('2d')!;
  const img = octx.createImageData(w, h);
  const H = (x: number, y: number) => src[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength;
      const dy = (H(x, y + 1) - H(x, y - 1)) * strength;
      let nx = -dx;
      let ny = dy;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  return out;
}

/** colour of a face: the raised parts polished pale gold, the field a deeper, satin gold */
function goldFrom(height: HTMLCanvasElement) {
  const w = height.width;
  const h = height.height;
  const src = height.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = canvas(w, h);
  const octx = out.getContext('2d')!;
  const img = octx.createImageData(w, h);
  const lo = [196, 152, 92];
  const hi = [246, 222, 170];
  for (let i = 0; i < src.length; i += 4) {
    const t = src[i] / 255;
    img.data[i] = lo[0] + (hi[0] - lo[0]) * t;
    img.data[i + 1] = lo[1] + (hi[1] - lo[1]) * t;
    img.data[i + 2] = lo[2] + (hi[2] - lo[2]) * t;
    img.data[i + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  return out;
}

/** the milled edge: fine vertical ridges */
function reeding() {
  const c = canvas(32, 4);
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < 32; x++) {
    const a = Math.sin((x / 32) * Math.PI * 2) * 0.75;
    const nz = Math.sqrt(1 - a * a);
    ctx.fillStyle = `rgb(${(a * 0.5 + 0.5) * 255},128,${(nz * 0.5 + 0.5) * 255})`;
    ctx.fillRect(x, 0, 1, 4);
  }
  return c;
}

/* ---------- the paper sheet's shaders ---------- */

const PAPER_VERT = /* glsl */ `
uniform vec2 uSize;
uniform float uT;
uniform float uR;
uniform float uSeed;
varying vec2 vUv;
varying vec3 vPos;
varying float vK;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
// sharp creases: ridges where the noise crosses its middle
float ridged(vec3 x) { return 1.0 - abs(noise(x) * 2.0 - 1.0); }

void main() {
  vUv = uv;
  vec2 q = position.xy * 2.0;                       // -1..1 across the sheet
  vec3 flat3 = vec3(position.xy * uSize, 0.0);       // where it lies before crumpling
  float r = clamp(length(q) / 1.4142, 0.0, 1.0);
  // the edges fold in first, the middle last
  float k = clamp((uT - 0.4 * (1.0 - r)) / 0.6, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  vK = k;

  // where it ends up: wrapped round a lumpy ball, full of creases
  float theta = atan(q.y, q.x + 1e-4);
  float phi = r * 2.9;
  float lump = noise(vec3(q * 2.5, uSeed)) * 0.55 + ridged(vec3(q * 7.0, uSeed + 2.0)) * 0.35;
  vec3 dir = vec3(sin(phi) * cos(theta), sin(phi) * sin(theta), cos(phi));
  vec3 ball = dir * uR * (0.7 + lump * 0.6);

  // while it folds, the sheet buckles into sharp ridges
  float buckle = sin(k * 3.14159) * (ridged(vec3(q * 5.0, uSeed + 5.0)) - 0.5) * 0.55;
  vec3 pos = mix(flat3, ball, k) + vec3(0.0, 0.0, buckle);

  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const PAPER_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform float uAlpha;
varying vec2 vUv;
varying vec3 vPos;
varying float vK;

void main() {
  // faceted normal from the triangle itself: crisp paper creases
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
  vec3 L = normalize(vec3(-0.45, 0.65, 1.0));
  vec3 V = normalize(cameraPosition - vPos);
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 18.0);
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec4 tex = texture2D(uMap, vUv);
  // flat: exactly the picture; creased: lit, with warm gold glints on the ridges
  float lit = smoothstep(0.0, 0.35, vK);
  vec3 col = tex.rgb * mix(1.0, 0.55 + 0.9 * diff, lit);
  col += vec3(0.89, 0.75, 0.58) * (spec * 0.55 + rim * 0.25) * lit;
  gl_FragColor = vec4(col, tex.a * uAlpha);
  #include <colorspace_fragment>
}`;

// the cylinder's cap UVs lie a quarter turn off; these stand the S and the mark upright
const ROT_FRONT = -Math.PI / 2;
const ROT_BACK = -Math.PI / 2;

const SplashScreen: React.FC<SplashScreenProps> = ({ onReveal, onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const barWrapRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);

  const revealRef = useRef(onReveal);
  revealRef.current = onReveal;
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    document.body.style.backgroundColor = BG[2];
    document.body.style.overflow = 'hidden';
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    let float: gsap.core.Tween | null = null;
    let cleanupGL: (() => void) | null = null;
    const letters = letterRefs.current.filter(Boolean);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const reveal = () => revealRef.current();
    const done = () => {
      document.body.style.overflow = 'auto';
      cleanupGL?.();
      cleanupGL = null;
      completeRef.current();
    };

    gsap.set(letters, { opacity: 0, rotationX: -95, y: 26, transformOrigin: '50% 100%' });
    gsap.set(tagRef.current, { opacity: 0, letterSpacing: '0.6em' });
    gsap.set(barRef.current, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(glowRef.current, { opacity: 0, scale: 0.6 });

    // what the timeline moves; the render loop reads it every frame
    const coin = { z: -7, ry: -Math.PI * 3, rx: 0.35, s: 1 };
    const sheet = { t: 0, alpha: 1, s: 1, rz: 0, rx: 0, ry: 0 };

    const build = async (
      THREE: typeof THREE_NS,
      RoomEnvironment: new () => THREE_NS.Scene,
      el: HTMLCanvasElement,
    ) => {
      const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: 'high-performance' });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const FOV = 30;
      const DIST = 1 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // the sheet at z=0 fills the screen exactly
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
      camera.position.set(0, 0, DIST);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
      key.position.set(-2, 3, 4);
      const rim = new THREE.DirectionalLight(0xf4a6c6, 1.4);
      rim.position.set(3, -1, -2);
      scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

      /* the sheet */
      const paperCanvas = canvas(2, 2);
      const paperTex = new THREE.CanvasTexture(paperCanvas);
      paperTex.colorSpace = THREE.SRGBColorSpace;
      paperTex.anisotropy = 4;
      const paperMat = new THREE.ShaderMaterial({
        vertexShader: PAPER_VERT,
        fragmentShader: PAPER_FRAG,
        uniforms: {
          uMap: { value: paperTex },
          uSize: { value: new THREE.Vector2(2, 2) },
          uT: { value: 0 },
          uR: { value: 0.34 },
          uSeed: { value: Math.random() * 10 },
          uAlpha: { value: 1 },
        },
        transparent: true,
        side: THREE.DoubleSide,
      });
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 160, 100), paperMat);
      scene.add(paper);

      /* the coin */
      const S = 512;
      const front = faceHeight(S, (ctx, s) => {
        ctx.fillStyle = 'white';
        ctx.font = `italic 500 ${s * 0.56}px 'Cormorant Garamond', Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', s / 2, s * 0.53);
      });
      const icon = await loadImage('/brand/candrix-icon-reversed.svg');
      const back = faceHeight(S, (ctx, s) => {
        if (!icon) return;
        const w = s * 0.5;
        const h = (w * (icon.height || 1)) / (icon.width || 1);
        const sil = canvas(s, s);
        const sc = sil.getContext('2d')!;
        sc.drawImage(icon, (s - w) / 2, (s - h) / 2, w, h);
        sc.globalCompositeOperation = 'source-in';
        sc.fillStyle = 'white';
        sc.fillRect(0, 0, s, s);
        ctx.drawImage(sil, 0, 0);
      });
      const tex = (c: HTMLCanvasElement, srgb = false) => {
        const t = new THREE.CanvasTexture(c);
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };
      const faceMat = (src: HTMLCanvasElement, rot: number) => {
        // turn the drawing itself, so the normals stay true to the light
        const h = canvas(src.width, src.height);
        const hc = h.getContext('2d')!;
        hc.translate(h.width / 2, h.height / 2);
        hc.rotate(rot);
        hc.drawImage(src, -h.width / 2, -h.height / 2);
        return new THREE.MeshPhysicalMaterial({
          map: tex(goldFrom(h), true),
          normalMap: tex(normalsFrom(h, 9)),
          normalScale: new THREE.Vector2(1, 1),
          metalness: 1,
          roughness: 0.26,
          clearcoat: 0.35,
          clearcoatRoughness: 0.18,
          envMapIntensity: 1.6,
        });
      };
      const edgeTex = tex(reeding());
      edgeTex.wrapS = THREE.RepeatWrapping;
      edgeTex.repeat.set(150, 1);
      const edgeMat = new THREE.MeshPhysicalMaterial({
        color: 0xc9a46c,
        metalness: 1,
        roughness: 0.3,
        normalMap: edgeTex,
        normalScale: new THREE.Vector2(1.2, 1.2),
        envMapIntensity: 1.2,
      });
      const coinGeo = new THREE.CylinderGeometry(1, 1, 0.13, 160, 1, false);
      coinGeo.rotateX(Math.PI / 2); // faces toward the camera
      const coinMesh = new THREE.Mesh(coinGeo, [edgeMat, faceMat(front, ROT_FRONT), faceMat(back, ROT_BACK)]);
      const coinGroup = new THREE.Group();
      coinGroup.add(coinMesh);
      scene.add(coinGroup);

      /* fit everything to the screen */
      const COIN_Z = 0.6;
      let coinBase = { x: 0, y: 0, r: 0.15 };
      const fit = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        paperMat.uniforms.uSize.value.set((2 * W) / H, 2);
        paperMat.uniforms.uR.value = Math.min(0.36, 0.27 * Math.max(1, W / H));
        const pw = Math.min(2048, Math.round(W * dpr));
        const ph = Math.min(2048, Math.round(H * dpr));
        if (paperCanvas.width !== pw || paperCanvas.height !== ph) {
          paperCanvas.width = pw;
          paperCanvas.height = ph;
          drawPaper(paperCanvas);
          paperTex.needsUpdate = true;
        }
        const slot = slotRef.current?.getBoundingClientRect();
        const unit = (2 * (DIST - COIN_Z) * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / H; // world units per pixel at the coin
        if (slot) {
          coinBase = {
            x: (slot.left + slot.width / 2 - W / 2) * unit,
            y: -(slot.top + slot.height / 2 - H / 2) * unit,
            r: (slot.width / 2) * unit,
          };
        }
      };
      fit();
      window.addEventListener('resize', fit);

      const render = () => {
        coinGroup.position.set(coinBase.x, coinBase.y, COIN_Z + coin.z);
        coinGroup.rotation.set(coin.rx, coin.ry, 0);
        coinGroup.scale.setScalar(Math.max(coinBase.r * coin.s, 1e-4));
        coinGroup.visible = coin.s > 0.001;
        paperMat.uniforms.uT.value = sheet.t;
        paperMat.uniforms.uAlpha.value = sheet.alpha;
        paper.scale.setScalar(Math.max(sheet.s, 1e-4));
        paper.rotation.set(sheet.rx, sheet.ry, sheet.rz);
        renderer.render(scene, camera);
      };
      renderer.compile(scene, camera);
      render();
      gsap.ticker.add(render);

      /** print her name and title onto the sheet where they stand, so they crumple with it */
      const bake = () => {
        const ctx = paperCanvas.getContext('2d')!;
        const sx = paperCanvas.width / window.innerWidth;
        const sy = paperCanvas.height / window.innerHeight;
        ctx.save();
        ctx.scale(sx, sy);
        const nameBox = nameRef.current?.getBoundingClientRect();
        if (nameBox) {
          const g = ctx.createLinearGradient(0, nameBox.top, 0, nameBox.bottom);
          g.addColorStop(0, '#fbe3ee');
          g.addColorStop(0.45, '#f4a6c6');
          g.addColorStop(1, '#e2c9a2');
          ctx.fillStyle = g;
          ctx.shadowColor = 'rgba(0,0,0,0.55)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 6;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          letters.forEach((l) => {
            const b = l.getBoundingClientRect();
            const cs = getComputedStyle(l);
            ctx.font = `${cs.fontWeight} ${cs.fontSize} ${NAME_FONT}`;
            ctx.fillText(l.textContent || '', b.left + b.width / 2, b.top + b.height / 2);
          });
        }
        const tag = tagRef.current;
        if (tag) {
          const b = tag.getBoundingClientRect();
          const cs = getComputedStyle(tag);
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#d8c3a2';
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ls = parseFloat(cs.letterSpacing) || 0;
          const text = (tag.textContent || '').toUpperCase();
          const chars = [...text];
          const widths = chars.map((ch) => ctx.measureText(ch).width + ls);
          let x = b.left + b.width / 2 - widths.reduce((a, c) => a + c, 0) / 2 + ls / 2;
          chars.forEach((ch, i) => {
            ctx.fillText(ch, x + (widths[i] - ls) / 2, b.top + b.height / 2);
            x += widths[i];
          });
        }
        ctx.restore();
        paperTex.needsUpdate = true;
      };

      return {
        bake,
        dispose: () => {
          gsap.ticker.remove(render);
          window.removeEventListener('resize', fit);
          scene.traverse((o) => {
            const m = o as THREE_NS.Mesh;
            if (m.geometry) m.geometry.dispose();
            const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
            mats.forEach((mat) => {
              Object.values(mat).forEach((v) => { if (v instanceof THREE.Texture) v.dispose(); });
              mat.dispose();
            });
          });
          paperTex.dispose();
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
        },
      };
    };

    const setupGL = async () => {
      if (reduced) return null;
      try {
        const THREE = await import('three');
        const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
        const el = canvasRef.current;
        if (!el || cancelled) return null;
        return await build(THREE, RoomEnvironment as unknown as new () => THREE_NS.Scene, el);
      } catch {
        return null;
      }
    };

    // fonts first: the coin's S is drawn with them
    // on a slow connection, don't keep the visitor waiting for the 3D: use the plain opening instead
    let late = false;
    const glReady = waitForFonts().then(setupGL);
    const slow = new Promise<null>((resolve) => setTimeout(() => { late = true; resolve(null); }, GL_TIMEOUT_MS));
    glReady.then((gl) => { if (late || cancelled) gl?.dispose(); });
    Promise.race([glReady, slow]).then((gl) => {
      if (cancelled) return;
      cleanupGL = gl ? gl.dispose : null;
      // the sheet is drawn by WebGL from here on
      if (gl && rootRef.current) rootRef.current.style.background = 'transparent';
      tl = gsap.timeline();
      tl.to(ringRef.current, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0);

      if (!gl) {
        // reduced motion, or no WebGL: the name, then a soft fade
        tl.set([...letters, tagRef.current], { opacity: 1, rotationX: 0, y: 0 })
          .to(barRef.current, { scaleX: 1, duration: reduced ? 0.6 : 1.6, ease: 'power1.inOut' })
          .to({}, { duration: 0.3 })
          .call(reveal)
          .to(rootRef.current, { opacity: 0, duration: 0.5 })
          .call(done);
        return;
      }

      tl
        // the coin comes in from far away, spinning, and settles facing you
        .to(glowRef.current, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
        .to(coin, { z: 0, ry: 0, rx: 0, duration: 1.8, ease: 'power3.out' }, 0.05)
        .to(barRef.current, { scaleX: 1, duration: 3.1, ease: 'power1.inOut' }, 0.2)
        // her name flips up letter by letter
        .to(letters, { opacity: 1, rotationX: 0, y: 0, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.06 }, 0.95)
        .to(tagRef.current, { opacity: 1, letterSpacing: '0.32em', duration: 1, ease: 'power2.out' }, 1.5)
        // it turns over to show the Candrix mark, then rocks gently so the light runs across the gold
        .to(coin, { ry: Math.PI, rx: -0.08, duration: 0.75, ease: 'power2.inOut' }, 2.05)
        .call(() => {
          float = gsap.to(coin, { ry: Math.PI + 0.32, rx: 0.1, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        }, [], 2.8)
        // the coin spins down into the sheet
        .call(() => { float?.kill(); }, [], 3.5)
        .to(barWrapRef.current, { opacity: 0, duration: 0.3 }, 3.5)
        .to(glowRef.current, { opacity: 0, duration: 0.5 }, 3.5)
        .to(coin, { ry: `+=${Math.PI * 3}`, z: -0.55, s: 0, duration: 0.7, ease: 'power3.in' }, 3.5)
        // her name is printed onto the sheet, the page is mounted behind it, and the sheet crumples
        .call(() => {
          gl.bake();
          gsap.set([nameRef.current, tagRef.current], { opacity: 0 });
          reveal();
        }, [], 4.15)
        .set(rootRef.current, { pointerEvents: 'none' }, 4.2)
        .to(sheet, { t: 1, duration: 1.25, ease: 'power2.inOut' }, 4.2)
        .to(sheet, { rz: 0.9, rx: 0.5, duration: 1.25, ease: 'power2.in' }, 4.2)
        // the ball spins away and fades
        .to(sheet, { s: 0, rz: '+=2.6', ry: '+=1.8', duration: 0.6, ease: 'power3.in' }, 5.3)
        .to(sheet, { alpha: 0, duration: 0.4, ease: 'power1.in' }, 5.5)
        .call(done, [], 5.95);
    });

    return () => {
      cancelled = true;
      tl?.kill();
      float?.kill();
      cleanupGL?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{ background: CSS_BG }}
      role="status"
      aria-label={`${NAME}, loading`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

      {/* the same spinner as the HTML loader, until the opening is ready to play */}
      <div ref={ringRef} aria-hidden="true" className="boot-ring" />

      {/* soft light behind the coin */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2"
        style={{ width: 'min(90vw, 620px)', height: 'min(90vw, 620px)', marginLeft: 'calc(min(90vw, 620px) / -2)', marginTop: 'calc(min(90vw, 620px) / -2)', borderRadius: '9999px', background: 'radial-gradient(circle, rgba(226, 201, 162, 0.16) 0%, rgba(244, 166, 198, 0.07) 35%, transparent 68%)' }}
      />

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {/* where the 3D coin sits */}
        <div ref={slotRef} aria-hidden="true" className="h-28 w-28 sm:h-36 sm:w-36" />

        {/* her name, each letter standing up in turn */}
        <div
          ref={nameRef}
          aria-hidden="true"
          className="mt-8 text-6xl sm:text-7xl md:text-8xl font-bold whitespace-nowrap leading-tight"
          style={{ fontFamily: NAME_FONT, perspective: '600px' }}
        >
          {NAME.split('').map((ch, i) => (
            <span
              key={i}
              ref={(el) => { if (el) letterRefs.current[i] = el; }}
              className="inline-block"
              style={{
                background: 'linear-gradient(180deg, #fbe3ee 0%, #f4a6c6 45%, #e2c9a2 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55))',
                willChange: 'transform, opacity',
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        <p ref={tagRef} className="mt-3 text-[11px] uppercase text-[#d8c3a2]">Founder &amp; CEO · Candrix</p>

        {/* progress */}
        <div ref={barWrapRef} className="mt-8 h-px w-44 overflow-hidden bg-white/10">
          <div ref={barRef} className="h-full w-full" style={{ background: 'linear-gradient(90deg, #b8925f, #e2c9a2, #f4a6c6)' }} />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
