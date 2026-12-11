import React, { useEffect, useRef } from 'react';

/**
 * Her photo drawn as thousands of glowing dots (a stipple portrait).
 * The dots fly in from all round and settle into the picture; the cursor (or a tap)
 * pushes them aside and they spring back. Dots are stamped straight into pixel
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
}

const FLY = 1.6;                 // seconds each dot takes to land
const easeOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

const ParticlePortrait: React.FC<Props> = ({ src, alt, className = '', onReady }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dots: Dot[] = [];
    let W = 0, H = 0, dpr = 1, BW = 0, BH = 0;
    let img: ImageData | null = null;
    let buf32: Uint32Array | null = null;
    let raf = 0;
    let t0 = 0;
    let landing = true;
    let photoShown = false;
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
      dpr = Math.min(2, window.devicePixelRatio || 1);
      BW = Math.round(W * dpr);
      BH = Math.round(H * dpr);
      canvas.width = BW;
      canvas.height = BH;
      canvas.style.height = `${H}px`;
      img = ctx.createImageData(BW, BH);
      buf32 = new Uint32Array(img.data.buffer);
      builtWidth = W;

      // read the photo at a modest size
      const sw = Math.min(720, source.naturalWidth), sh = Math.round((sw * source.naturalHeight) / source.naturalWidth);
      const off = document.createElement('canvas');
      off.width = sw; off.height = sh;
      const octx = off.getContext('2d', { willReadFrequently: true })!;
      octx.drawImage(source, 0, 0, sw, sh);
      const px = octx.getImageData(0, 0, sw, sh).data;

      const target = W < 300 ? 14000 : W < 380 ? 18000 : W < 460 ? 28000 : 32000;
      // candidates on a finer grid; flat areas keep fewer of them, detailed areas (eyes, lips, hair) all
      const s = Math.sqrt((W * H * 0.62) / (target * 1.45));
      const lum = (xx: number, yy: number) => {
        const j = (Math.max(0, Math.min(sh - 1, yy)) * sw + Math.max(0, Math.min(sw - 1, xx))) * 4;
        return (0.2126 * px[j] + 0.7152 * px[j + 1] + 0.0722 * px[j + 2]) / 255;
      };
      const cols = Math.ceil(W / s), rows = Math.ceil(H / s);
      const out: Dot[] = [];
      const cx = W / 2, cy = H * 0.42, span = Math.max(W, H);
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const x = (gx + 0.15 + Math.random() * 0.7) * s;
          const y = (gy + 0.15 + Math.random() * 0.7) * s;
          if (x >= W || y >= H) continue;
          const i = (Math.min(sh - 1, Math.floor((y / H) * sh)) * sw + Math.min(sw - 1, Math.floor((x / W) * sw))) * 4;
          const a = px[i + 3] / 255;
          if (a < 0.3) continue;
          let r = px[i], g = px[i + 1], b = px[i + 2];
          const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          // dark areas get fewer, finer dots, like a stipple drawing
          const sx0 = Math.floor((x / W) * sw), sy0 = Math.floor((y / H) * sh);
          const edge = Math.min(1, (Math.abs(lum(sx0 + 2, sy0) - lum(sx0 - 2, sy0)) + Math.abs(lum(sx0, sy0 + 2) - lum(sx0, sy0 - 2))) * 3.2);
          const keep = (0.42 + 0.58 * edge) * (0.78 + 0.22 * Math.sqrt(L)) * a;
          if (Math.random() > keep) continue;
          let alpha = a;
          if (L < 0.2) {
            // the black blazer / hair: lift a little towards grey-lavender so the shape reads on a dark page,
            // but keep eyes and brows clearly darker than the skin
            const k = ((0.2 - L) / 0.2) * 0.4;
            r = r + (118 - r) * k; g = g + (108 - g) * k; b = b + (140 - b) * k;
            alpha *= 0.9;
          } else {
            // a little extra glow on the light parts
            r = Math.min(255, r * 1.04 + 4); g = Math.min(255, g * 1.04 + 4); b = Math.min(255, b * 1.04 + 4);
          }
          const ang = Math.random() * Math.PI * 2;
          const dist = span * (0.55 + Math.random() * 0.9);
          out.push({
            tx: x, ty: y,
            sx: cx + Math.cos(ang) * dist, sy: cy + Math.sin(ang) * dist * 0.8,
            r: s * (0.4 + 0.16 * L) * (1 - 0.18 * edge),
            cr: r, cg: g, cb: b, ca: alpha,
            // the face and shoulders first, then outwards; a little randomness so it shimmers in
            delay: 0.05 + Math.random() * 0.45 + (Math.hypot(x - cx, (y - cy) * 1.2) / span) * 0.7,
            ox: 0, oy: 0, vx: 0, vy: 0,
          });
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

    const frame = (now: number) => {
      raf = 0;
      if (!img || !buf32) return;
      const t = (now - t0) / 1000;
      buf32.fill(0);
      const data = img.data;
      let moving = false;
      const R = 70, R2 = R * R;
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
        // pushed aside by the cursor, springing back
        let fx = 0, fy = 0;
        if (pointer.in && u === 1) {
          const dx = d.tx - pointer.x, dy = d.ty - pointer.y;
          const q = dx * dx + dy * dy;
          if (q < R2) {
            const dd = Math.sqrt(q) || 1;
            const push = (1 - dd / R) * 34;
            fx = (dx / dd) * push; fy = (dy / dd) * push;
          }
        }
        if (fx || fy || d.ox || d.oy || d.vx || d.vy) {
          d.vx = (d.vx + (fx - d.ox) * 0.16) * 0.74;
          d.vy = (d.vy + (fy - d.oy) * 0.16) * 0.74;
          d.ox += d.vx; d.oy += d.vy;
          if (Math.abs(d.ox) + Math.abs(d.oy) + Math.abs(d.vx) + Math.abs(d.vy) < 0.04) {
            d.ox = d.oy = d.vx = d.vy = 0;
          } else moving = true;
          x += d.ox; y += d.oy;
        }
        const grow = 1 + (1 - e) * 1.4;       // bigger and fainter while flying
        const alpha = d.ca * (u < 0.25 ? u / 0.25 : 1) * (0.55 + 0.45 * e);
        stamp(data, x * dpr, y * dpr, d.r * grow * dpr, d.cr, d.cg, d.cb, alpha);
      }
      ctx.putImageData(img, 0, 0);
      // keep going until every dot has landed (some have not even set off yet early on)
      if (landing && !moving && t > 0.5) landing = false;
      // once most dots are home, her photo fades in softly underneath them for the fine detail
      if (!photoShown && (t > 2.0 || !landing)) {
        photoShown = true;
        if (photoRef.current) photoRef.current.style.opacity = '0.62';
      }
      if (landing || moving || pointer.in) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // ------------------------------------------------------------ start
    const start = () => {
      build();
      if (reduced) landing = false;
      t0 = performance.now();
      kick();
      readyRef.current?.();
    };
    source = new Image();
    source.decoding = 'async';
    source.onload = () => { if (!cancelled) start(); };
    source.src = src;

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
    // a tap: a little burst that settles back
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      local(e);
      for (const d of dots) {
        const dx = d.tx - pointer.x, dy = d.ty - pointer.y;
        const q = Math.sqrt(dx * dx + dy * dy);
        if (q < 90) {
          const p = (1 - q / 90) * 14;
          d.vx += (dx / (q || 1)) * p;
          d.vy += (dy / (q || 1)) * p;
        }
      }
      kick();
    };
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerleave', onLeave);
    box.addEventListener('pointerdown', onDown);

    // rebuild if the width changes (rotation, resize)
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      if (!source?.complete || box.clientWidth === builtWidth) return;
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
      <img
        ref={photoRef}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute left-0 top-0 w-full pointer-events-none select-none"
        style={{ opacity: 0, transition: 'opacity 1.4s ease', filter: 'brightness(0.92) saturate(1.05)' }}
      />
      <canvas ref={canvasRef} className="relative block w-full" aria-hidden="true" />
    </div>
  );
};

export default ParticlePortrait;
