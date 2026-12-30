'use client';

import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  driftAmplitude: number;
  driftFrequency: number;
  driftPhase: number;
  angle: number;
  spinSpeed: number;
  opacity: number;
  spriteIndex: number;
  isBokeh: boolean;
  colorIndex: number;
}

const DARK_PALETTE = [
  '255, 255, 255', // crisp crystal white
  '210, 238, 255', // pale ice blue
  '170, 224, 255', // frost cyan
];

const LIGHT_PALETTE = [
  '29, 111, 209',  // vibrant winter blue (like the reference image)
  '37, 99, 235',   // royal frost blue
  '14, 116, 144',  // icy cerulean
];

const SPRITE_SIZE = 128;

function createSnowflakeSprite(rgb: string, variant: number, isLight: boolean): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  const cx = SPRITE_SIZE / 2;
  const cy = SPRITE_SIZE / 2;
  const R = 50;

  sctx.save();
  sctx.translate(cx, cy);

  // Subtle crystalline glow behind the snowflake
  const halo = sctx.createRadialGradient(0, 0, 2, 0, 0, R * 1.12);
  halo.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.22 : 0.35})`);
  halo.addColorStop(0.5, `rgba(${rgb}, ${isLight ? 0.08 : 0.14})`);
  halo.addColorStop(1, `rgba(${rgb}, 0)`);
  sctx.fillStyle = halo;
  sctx.beginPath();
  sctx.arc(0, 0, R * 1.12, 0, Math.PI * 2);
  sctx.fill();

  sctx.strokeStyle = `rgba(${rgb}, 0.95)`;
  sctx.fillStyle = `rgba(${rgb}, 0.95)`;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  // Inner hexagonal ring
  const ringR = variant === 0 ? R * 0.28 : R * 0.34;
  sctx.lineWidth = variant === 0 ? 2.6 : 2.2;
  sctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const px = Math.cos(a) * ringR;
    const py = Math.sin(a) * ringR;
    if (i === 0) sctx.moveTo(px, py);
    else sctx.lineTo(px, py);
  }
  sctx.closePath();
  sctx.stroke();

  // Optional inner star web for variant 0 (rich crystal look)
  if (variant === 0) {
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a1 = (i * Math.PI) / 3 + Math.PI / 6;
      const r1 = R * 0.18;
      const px = Math.cos(a1) * r1;
      const py = Math.sin(a1) * r1;
      if (i === 0) sctx.moveTo(px, py);
      else sctx.lineTo(px, py);
    }
    sctx.closePath();
    sctx.stroke();
  }

  // Center jewel dot
  sctx.beginPath();
  sctx.arc(0, 0, variant === 0 ? 4.2 : 3.2, 0, Math.PI * 2);
  sctx.fill();

  const drawBranch = (yPos: number, length: number, angleRad: number, width: number, withBead: boolean) => {
    for (const side of [-1, 1]) {
      const bx = Math.sin(angleRad) * length * side;
      const by = yPos - Math.cos(angleRad) * length;
      sctx.lineWidth = width;
      sctx.beginPath();
      sctx.moveTo(0, yPos);
      sctx.lineTo(bx, by);
      sctx.stroke();

      if (withBead) {
        sctx.beginPath();
        sctx.arc(bx, by, width * 0.95, 0, Math.PI * 2);
        sctx.fill();
      }
    }
  };

  // 6 symmetrical dendritic crystal arms
  for (let i = 0; i < 6; i++) {
    sctx.save();
    sctx.rotate((i * Math.PI) / 3);

    // Main shaft
    sctx.lineWidth = variant === 0 ? 3.2 : 2.6;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, -R);
    sctx.stroke();

    // Tip diamond/bead
    sctx.beginPath();
    sctx.arc(0, -R, variant === 0 ? 2.6 : 2.1, 0, Math.PI * 2);
    sctx.fill();

    if (variant === 0) {
      // Rich dendritic branches matching the uploaded crystal snowflake
      drawBranch(-R * 0.36, R * 0.25, 0.88, 2.2, true);
      drawBranch(-R * 0.58, R * 0.28, 0.82, 2.3, true);
      drawBranch(-R * 0.78, R * 0.17, 0.76, 1.9, true);

      // Tiny diamond flare near tip
      sctx.lineWidth = 1.6;
      sctx.beginPath();
      sctx.moveTo(0, -R * 0.64);
      sctx.lineTo(-R * 0.08, -R * 0.52);
      sctx.lineTo(0, -R * 0.42);
      sctx.lineTo(R * 0.08, -R * 0.52);
      sctx.closePath();
      sctx.stroke();
    } else if (variant === 1) {
      // Delicate fern-like crystal
      drawBranch(-R * 0.32, R * 0.22, 0.92, 2.0, false);
      drawBranch(-R * 0.52, R * 0.25, 0.85, 2.0, true);
      drawBranch(-R * 0.72, R * 0.19, 0.78, 1.8, false);
      drawBranch(-R * 0.86, R * 0.10, 0.70, 1.5, true);
    } else {
      // Classic sharp star crystal
      drawBranch(-R * 0.45, R * 0.26, 0.82, 2.2, true);
      drawBranch(-R * 0.70, R * 0.18, 0.75, 1.9, true);
    }

    sctx.restore();
  }

  // Subtle glittery specular highlights along arms
  const highlightRgb = isLight ? '219, 234, 254' : '255, 255, 255';
  sctx.fillStyle = `rgba(${highlightRgb}, ${isLight ? 0.75 : 0.9})`;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const hr = R * 0.56;
    sctx.beginPath();
    sctx.arc(Math.sin(a) * hr, -Math.cos(a) * hr, 1.6, 0, Math.PI * 2);
    sctx.fill();
  }

  sctx.restore();
  return sprite;
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let theme: 'dark' | 'light' =
      document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

    let sprites: HTMLCanvasElement[] = [];
    const buildSprites = () => {
      const isLight = theme === 'light';
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
      sprites = [];
      for (const rgb of palette) {
        for (let v = 0; v < 3; v++) {
          sprites.push(createSnowflakeSprite(rgb, v, isLight));
        }
      }
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let flakes: Snowflake[] = [];

    const createFlake = (randomY: boolean): Snowflake => {
      const depth = Math.random();
      const isBokeh = Math.random() < 0.22; // dreamy soft bokeh circles like the photo background
      const size = isBokeh
        ? 10 + depth * 20
        : depth > 0.78
          ? 24 + Math.random() * 18
          : 12 + depth * 15;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size - Math.random() * 30,
        size,
        speedY: isBokeh
          ? 12 + depth * 14
          : depth > 0.78
            ? 30 + Math.random() * 24
            : 15 + depth * 22,
        speedX: (Math.random() - 0.5) * 14,
        driftAmplitude: 10 + Math.random() * 22,
        driftFrequency: 0.35 + Math.random() * 0.65,
        driftPhase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * (isBokeh ? 0 : 0.75),
        opacity: isBokeh
          ? 0.08 + depth * 0.1
          : depth > 0.78
            ? 0.52 + Math.random() * 0.33
            : 0.26 + depth * 0.36,
        spriteIndex: Math.floor(Math.random() * 9),
        isBokeh,
        colorIndex: Math.floor(Math.random() * 3),
      };
    };

    const getFlakeCount = (w: number, h: number) => {
      const areaCount = Math.round((w * h) / 10500);
      return Math.max(70, Math.min(165, areaCount));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getFlakeCount(width, height);
      if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const isLight = theme === 'light';
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
      const alphaScale = isLight ? 0.68 : 0.92;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        if (!prefersReducedMotion && dt > 0) {
          f.y += f.speedY * dt;
          f.x += (f.speedX + Math.sin(elapsed * f.driftFrequency + f.driftPhase) * f.driftAmplitude * 0.35) * dt;
          f.angle += f.spinSpeed * dt;

          const pad = f.size + 20;
          if (f.y > height + pad) {
            flakes[i] = createFlake(false);
            continue;
          }
          if (f.x < -pad) {
            f.x = width + f.size;
          } else if (f.x > width + pad) {
            f.x = -f.size;
          }
        }

        const alpha = Math.min(0.92, f.opacity * alphaScale);

        if (f.isBokeh) {
          const rgb = palette[f.colorIndex];
          const bokeh = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.size);
          bokeh.addColorStop(0, `rgba(${rgb}, ${alpha})`);
          bokeh.addColorStop(0.7, `rgba(${rgb}, ${alpha * 0.55})`);
          bokeh.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = bokeh;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const sprite = sprites[f.spriteIndex % sprites.length];
          if (!sprite) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      draw(dt);
      animationFrameId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      window.cancelAnimationFrame(animationFrameId);
      if (prefersReducedMotion || document.hidden) {
        draw(0);
        return;
      }
      lastTime = performance.now();
      animationFrameId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      start();
    };

    const handleReducedMotion = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      start();
    };

    const themeObserver = new MutationObserver(() => {
      const nextTheme =
        document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      if (nextTheme !== theme) {
        theme = nextTheme;
        buildSprites();
        if (prefersReducedMotion || document.hidden) {
          draw(0);
        }
      }
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleReducedMotion);

    buildSprites();
    resize();
    start();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleReducedMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
