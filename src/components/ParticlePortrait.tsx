import React, { useEffect, useRef } from 'react';

/**
 * Her photo drawn as thousands of glowing dots (a stipple portrait).
 * The dots fly in from all round and settle into the picture; the cursor (or a tap)
 * scatters them (showing only the page behind) and they drift back. Dots are stamped straight into pixel
 * memory, so even ~10k of them stay cheap, and nothing is drawn once they rest.
 */

interface Props {
  src: string;
  alt: string;
  className?: string;
  onReady?: () => void;
}

interface Dot {
  tx: number; ty: number;        // resting place (css px)
  sx: number; sy: number;        // where it flies in from
  r: number;                     // radius (css px)
  cr: number; cg: number; cb: number; ca: number;
  delay: number;
  ox: number; oy: number;        // push offset
  vx: number; vy: number;
  sp: number; tw: number;        // own push strength and swirl, so a hover scatters rather than shoves
}

const FLY = 1.6;                 // seconds each dot takes to land
const easeOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

const ParticlePortrait: React.FC<Props> = ({ src, alt, className = '', onReady }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const glow = glowRef.current!;
    const gctx = glow.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dots: Dot[] = [];
    let W = 0, H = 0, dpr = 1, BW = 0, BH = 0;
    let img: ImageData | null = null;
    let buf32: Uint32Array | null = null;
    let raf = 0;
    let t0 = 0;
    let landing = true;
    let builtWidth = 0;
    const pointer = { x: 0, y: 0, in: false };
    let source: HTMLImageElement | null = null;
    let cancelled = false;

    // ------------------------------------------------------------ build the dots from the photo
    const build = () => {
      if (!source) return;
      W = box.clientWidth;
      if (!W) return;
      H = Math.round((W * source.naturalHeight) / source.naturalWidth);
      dpr = Math.min(3, window.devicePixelRatio || 1);
      BW = Math.round(W * dpr);
      BH = Math.round(H * dpr);
      canvas.width = BW;
      canvas.height = BH;
      canvas.style.height = `${H}px`;
      glow.width = Math.max(1, Math.round(W / 2));
      glow.height = Math.max(1, Math.round(H / 2));
      glow.style.height = `${H}px`;
      img = ctx.createImageData(BW, BH);
      buf32 = new Uint32Array(img.data.buffer);
      builtWidth = W;

      // read the photo at the size it is shown (sharper colour per dot)
      const sw = Math.min(source.naturalWidth, Math.round(W * 1.5)), sh = Math.round((sw * source.naturalHeight) / source.naturalWidth);
      const off = document.createElement('canvas');
      off.width = sw; off.height = sh;
      const octx = off.getContext('2d', { willReadFrequently: true })!;
      octx.drawImage(source, 0, 0, sw, sh);
      const px = octx.getImageData(0, 0, sw, sh).data;
      // a blurred copy, used to bring out local detail (eyes, brows, lips, hair strands)
      const bw = Math.max(8, Math.round(sw / 6)), bh = Math.max(8, Math.round(sh / 6));
      const sm = document.createElement('canvas');
      sm.width = bw; sm.height = bh;
      const sctx = sm.getContext('2d', { willReadFrequently: true })!;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(source, 0, 0, bw, bh);
      const blur = sctx.getImageData(0, 0, bw, bh).data;

      // a fine, even grid of tiny dots: fine enough that the face reads at any size
      const s = W < 300 ? 1.5 : W < 380 ? 1.6 : W < 460 ? 1.75 : 1.85;
      const cols = Math.ceil(W / s), rows = Math.ceil(H / s);
      const out: Dot[] = [];
      const cx = W / 2, cy = H * 0.42, span = Math.max(W, H);
      const SHARP = W < 380 ? 0.5 : 0.6;
      const lumAt = (x: number, y: number) => {
        const ix = Math.max(0, Math.min(sw - 1, Math.floor((x / W) * sw))), iy = Math.max(0, Math.min(sh - 1, Math.floor((y / H) * sh)));
        const i = (iy * sw + ix) * 4;
        return ((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255) * (px[i + 3] / 255);
      };
      // how sharp the change is around a point (face outline, eyes, brows, lips, hair line)
      const edgeAt = (x: number, y: number) => {
        const d = s * 0.8;
        const gx = lumAt(x + d, y) - lumAt(x - d, y), gy = lumAt(x, y + d) - lumAt(x, y - d);
        return Math.min(1, Math.sqrt(gx * gx + gy * gy) * 3);
      };
      const makeDot = (x: number, y: number, size: number, dither: boolean) => {
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        const ix = Math.min(sw - 1, Math.floor((x / W) * sw)), iy = Math.min(sh - 1, Math.floor((y / H) * sh));
        const i = (iy * sw + ix) * 4;
        const a = px[i + 3] / 255;
        // soft edges (and the faded bottom) thin out into scattered dots instead of a hard line
        if (a < 0.06 || (dither && Math.random() > a * 1.6)) return;
        const j = (Math.min(bh - 1, Math.floor((y / H) * bh)) * bw + Math.min(bw - 1, Math.floor((x / W) * bw))) * 4;
        // unsharp mask: colour + (colour - local average). The average is already un-premultiplied by the
        // browser; near the outline it is only partly covered, so sharpen less there (keeps the cheek / jaw line clean)
        const bA = blur[j + 3] / 255;
        const sh2 = SHARP * bA * bA;
        let r = px[i] + (px[i] - blur[j]) * sh2;
        let g = px[i + 1] + (px[i + 1] - blur[j + 1]) * sh2;
        let b = px[i + 2] + (px[i + 2] - blur[j + 2]) * sh2;
        r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
        let L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        if (L < 0.24) {
          // black blazer / hair: lifted towards a soft grey-lavender so the shape reads on the dark page;
          // eyes and brows stay clearly darker than the skin
          const k = ((0.24 - L) / 0.24) * 0.42;
          r += (112 - r) * k; g += (104 - g) * k; b += (134 - b) * k;
          L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        }
        const ang = Math.random() * Math.PI * 2;
        const dist = span * (0.55 + Math.random() * 0.9);
        out.push({
          tx: x, ty: y,
          sx: cx + Math.cos(ang) * dist, sy: cy + Math.sin(ang) * dist * 0.8,
          // halftone: lighter places get slightly bigger dots
          r: s * (0.3 + 0.3 * Math.sqrt(L)) * size,
          cr: r, cg: g, cb: b, ca: Math.min(1, a * (0.8 + 0.3 * L)),
          delay: 0.05 + Math.random() * 0.45 + (Math.hypot(x - cx, (y - cy) * 1.2) / span) * 0.7,
          ox: 0, oy: 0, vx: 0, vy: 0,
          sp: 0.75 + Math.random() * 0.6, tw: (Math.random() - 0.5) * 1.1,
        });
      };
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const bx = (gx + 0.5) * s, by = (gy + 0.5) * s;
          const e = edgeAt(bx, by);
          // calm areas get a little jitter (looks hand-stippled); along edges the dots line up neatly
          const jit = 0.35 * (1 - e);
          makeDot(bx + (Math.random() - 0.5) * jit * s, by + (Math.random() - 0.5) * jit * s, 1 - 0.15 * e, true);
          // along strong edges, three more, smaller dots in between: the outline stays crisp when zoomed in
          if (e > 0.22) {
            makeDot(bx + s * 0.5, by, 0.72, false);
            makeDot(bx, by + s * 0.5, 0.72, false);
            makeDot(bx + s * 0.5, by + s * 0.5, 0.72, false);
          }
        }
      }
      dots = out;
    };

    // ------------------------------------------------------------ draw
    // "over" blend of one soft-edged round dot into the pixel buffer
    const stamp = (data: Uint8ClampedArray, x: number, y: number, rad: number, r: number, g: number, b: number, a: number) => {
      const x0 = Math.max(0, Math.floor(x - rad - 1)), x1 = Math.min(BW - 1, Math.ceil(x + rad + 1));
      const y0 = Math.max(0, Math.floor(y - rad - 1)), y1 = Math.min(BH - 1, Math.ceil(y + rad + 1));
      for (let py = y0; py <= y1; py++) {
        const dy = py + 0.5 - y;
        for (let px = x0; px <= x1; px++) {
          const dx = px + 0.5 - x;
          const cov = rad + 0.5 - Math.sqrt(dx * dx + dy * dy);
          if (cov <= 0) continue;
          const sa = a * (cov >= 1 ? 1 : cov);
          const i = (py * BW + px) << 2;
          const da = data[i + 3] / 255;
          const oa = sa + da * (1 - sa);
          if (oa <= 0) continue;
          const kd = (da * (1 - sa)) / oa, ks = sa / oa;
          data[i] = r * ks + data[i] * kd;
          data[i + 1] = g * ks + data[i + 1] * kd;
          data[i + 2] = b * ks + data[i + 2] * kd;
          data[i + 3] = oa * 255;
        }
      }
    };

    const RIPPLE_SPEED = 260, RIPPLE_BAND = 22, RIPPLE_LIFE = 1.1;
    let ripple: { x: number; y: number; t: number } | null = null;

    const frame = (now: number) => {
      raf = 0;
      if (!img || !buf32) return;
      const t = (now - t0) / 1000;
      buf32.fill(0);
      const data = img.data;
      let moving = false;
      const R = W < 380 ? 52 : 66, R2 = R * R;
      for (let k = 0; k < dots.length; k++) {
        const d = dots[k];
        // flying in
        let u = landing ? (t - d.delay) / FLY : 1;
        if (u < 0) continue;
        if (u > 1) u = 1;
        else moving = true;
        const e = easeOut(u);
        let x = d.sx + (d.tx - d.sx) * e;
        let y = d.sy + (d.ty - d.sy) * e;
        // under the cursor the dots only glow and swell a little; none move,
        // so the face keeps its shape (a push used to open a hole in it)
        const fx = 0, fy = 0;
        let lift = 0;
        if (pointer.in && u === 1) {
          const dx = d.tx - pointer.x, dy = d.ty - pointer.y;
          const q = dx * dx + dy * dy;
          if (q < R2) {
            const f = 1 - Math.sqrt(q) / R;
            lift = f * f * (3 - 2 * f);
          }
        }
        // a tap sends a soft ring of light across the face
        if (ripple && u === 1) {
          const age = t - ripple.t;
          const dd = Math.hypot(d.tx - ripple.x, d.ty - ripple.y);
          const band = Math.abs(dd - age * RIPPLE_SPEED);
          if (band < RIPPLE_BAND) {
            const k = (1 - band / RIPPLE_BAND) * (1 - age / RIPPLE_LIFE);
            if (k > lift) lift = k;
          }
        }
        if (fx || fy || d.ox || d.oy || d.vx || d.vy) {
          d.vx = (d.vx + (fx - d.ox) * 0.12) * 0.78;
          d.vy = (d.vy + (fy - d.oy) * 0.12) * 0.78;
          d.ox += d.vx; d.oy += d.vy;
          if (Math.abs(d.ox) + Math.abs(d.oy) + Math.abs(d.vx) + Math.abs(d.vy) < 0.04) {
            d.ox = d.oy = d.vx = d.vy = 0;
          } else moving = true;
          x += d.ox; y += d.oy;
        }
        const grow = 1 + (1 - e) * 0.9 + lift * 0.45;       // bigger and fainter while flying; a touch bigger when lit
        const alpha = Math.min(1, d.ca * (u < 0.25 ? u / 0.25 : 1) * (0.55 + 0.45 * e) * (1 + lift * 0.5));
        // lit dots warm a little toward soft gold
        const cr = d.cr + (255 - d.cr) * lift * 0.35, cg = d.cg + (228 - d.cg) * lift * 0.35, cb = d.cb + (190 - d.cb) * lift * 0.35;
        stamp(data, x * dpr, y * dpr, d.r * grow * dpr, cr, cg, cb, alpha);
      }
      ctx.putImageData(img, 0, 0);
      // the soft glow layer is a blurred, half-size copy of the dots
      if (gctx) {
        gctx.clearRect(0, 0, glow.width, glow.height);
        gctx.drawImage(canvas, 0, 0, glow.width, glow.height);
      }
      // keep going until every dot has landed (some have not even set off yet early on)
      if (landing && !moving && t > 0.5) landing = false;
      if (ripple && t - ripple.t > RIPPLE_LIFE) ripple = null;
      if (landing || moving || pointer.in || ripple) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // ------------------------------------------------------------ start
    // the dots fly in once the photo is loaded, the box has a size, and it is on screen
    let loaded = false, started = false, inView = false;
    const begin = () => {
      if (started || !loaded || !inView || cancelled) return;
      build();
      if (!dots.length) return; // no size yet: the resize watcher tries again
      started = true;
      landing = !reduced;
      t0 = performance.now();
      kick();
    };
    source = new Image();
    source.decoding = 'async';
    source.onload = () => {
      if (cancelled) return;
      loaded = true;
      readyRef.current?.();
      begin();
    };
    source.onerror = () => { if (!cancelled) readyRef.current?.(); };
    source.src = src;
    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      begin();
    }, { threshold: 0.12 });
    io.observe(box);

    // ------------------------------------------------------------ cursor / touch
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      // the box may be tilted in 3D; map back to the canvas' own size
      pointer.x = ((e.clientX - r.left) / r.width) * W;
      pointer.y = ((e.clientY - r.top) / r.height) * H;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      local(e);
      pointer.in = true;
      kick();
    };
    const onLeave = () => {
      pointer.in = false;
      kick();
    };
    // a tap: a ring of light spreads from the finger and fades
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || landing) return;
      local(e);
      ripple = { x: pointer.x, y: pointer.y, t: (performance.now() - t0) / 1000 };
      kick();
    };
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerleave', onLeave);
    box.addEventListener('pointerdown', onDown);

    // rebuild if the width changes (rotation, resize)
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      if (!loaded) return;
      if (!started) { begin(); return; }
      if (box.clientWidth === builtWidth) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        landing = false;
        kick();
      }, 150);
    });
    ro.observe(box);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerleave', onLeave);
      box.removeEventListener('pointerdown', onDown);
    };
  }, [src]);

  return (
    <div ref={boxRef} data-portrait className={`relative ${className}`} role="img" aria-label={alt}>
      {/* a soft dark halo so the background network does not show through her */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          inset: '-6% -10% 4% -10%',
          background: 'radial-gradient(ellipse 55% 52% at 50% 44%, rgba(7, 0, 20, 0.92) 0%, rgba(7, 0, 20, 0.75) 55%, rgba(7, 0, 20, 0) 100%)',
        }}
      />
      <canvas
        ref={glowRef}
        aria-hidden="true"
        className="absolute left-0 top-0 w-full pointer-events-none"
        style={{ filter: 'blur(7px) saturate(1.2)', opacity: 0.55 }}
      />
      <canvas ref={canvasRef} className="relative block w-full" aria-hidden="true" />
    </div>
  );
};

export default ParticlePortrait;
