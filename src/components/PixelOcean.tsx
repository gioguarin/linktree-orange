'use client';

import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  bornMs: number;
  strength: number;
  speed: number;
  maxRadius: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function PixelOcean() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let paused = false;

    // Damped camera parallax (-1..1)
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    // Live cursor tracking in screen coordinates for interactive wave physics
    let pointerActive = false;
    let pointerStrength = 0;
    let targetPointerX = -9999;
    let targetPointerY = -9999;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerSpeed = 0;
    let lastRippleX = -9999;
    let lastRippleY = -9999;
    let lastRippleMs = 0;

    const ripples: Ripple[] = [];
    const MAX_RIPPLES = 16;

    // Higher-density 3D perspective pixel grid
    const COLS = 54;
    const ROWS = 34;
    const SPACING_X = 44;
    const SPACING_Z = 42;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const isDarkMode = (): boolean => {
      const root = document.documentElement;
      return root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark';
    };

    const spawnRipple = (
      x: number,
      y: number,
      strength: number,
      speed: number,
      maxRadius: number
    ) => {
      const now = performance.now();
      ripples.push({ x, y, bornMs: now, strength, speed, maxRadius });
      if (ripples.length > MAX_RIPPLES) {
        ripples.shift();
      }
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      parallaxX += (targetParallaxX - parallaxX) * 0.055;
      parallaxY += (targetParallaxY - parallaxY) * 0.055;

      if (pointerActive) {
        if (pointerX < -1000) {
          pointerX = targetPointerX;
          pointerY = targetPointerY;
        } else {
          pointerX += (targetPointerX - pointerX) * 0.22;
          pointerY += (targetPointerY - pointerY) * 0.22;
        }
        pointerStrength += (1 - pointerStrength) * 0.12;
      } else {
        pointerStrength *= 0.92;
      }
      pointerSpeed *= 0.9;

      // Prune expired ripples
      const nowPerf = performance.now();
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ageSec = (nowPerf - ripples[i].bornMs) * 0.001;
        if (ageSec * ripples[i].speed > ripples[i].maxRadius + 140) {
          ripples.splice(i, 1);
        }
      }

      const t = timeMs * 0.00072;
      const dark = isDarkMode();

      const fov = Math.max(width, height) * 0.6;
      const camHeight = 142 + parallaxY * 22;
      const horizonY = height * 0.36 + parallaxY * 18;
      const centerX = width * 0.5 + parallaxX * 34;

      // Cursor / touch wake influence radius in viewport pixels
      const isNarrow = width < 768;
      const baseWake = isNarrow ? Math.max(135, width * 0.36) : Math.min(width, height) * 0.24;
      const wakeRadius = baseWake + Math.min(72, pointerSpeed * 1.6);
      const wakeRadiusSq = wakeRadius * wakeRadius;

      // Back-to-front depth traversal
      for (let r = ROWS - 1; r >= 0; r--) {
        const z = 115 + r * SPACING_Z;
        const scale = fov / (fov + z);
        const depthNorm = r / (ROWS - 1);
        // Strong foreground/midground presence, graceful horizon fade
        const depthAlpha =
          Math.sin(Math.min(1, depthNorm * 1.18) * Math.PI * 0.88) * (1 - depthNorm * 0.58);
        if (depthAlpha <= 0.02) continue;

        for (let c = 0; c < COLS; c++) {
          const xGrid = (c - (COLS - 1) * 0.5) * SPACING_X;

          // Amplified multi-frequency traveling ocean swells
          const wave1 = Math.sin(c * 0.25 + t * 1.55 + r * 0.17) * 34;
          const wave2 = Math.cos(r * 0.29 - t * 1.12 + c * 0.12) * 22;
          const wave3 = Math.sin((c - r) * 0.2 + t * 0.85) * 13;
          const baseWave = wave1 + wave2 + wave3;

          // Base projected position (used to evaluate cursor proximity cleanly)
          const baseSx = centerX + xGrid * scale;
          if (baseSx < -40 || baseSx > width + 40) continue;

          const baseSy = horizonY + (camHeight - baseWave) * scale;
          if (baseSy < -60 || baseSy > height + 60) continue;

          // Interactive cursor physics: physical swell + radial displacement + ripple rings
          let interactiveLift = 0;
          let interactivePushX = 0;
          let interactiveEnergy = 0;

          if (pointerStrength > 0.01) {
            const dx = baseSx - pointerX;
            const dy = baseSy - pointerY;
            const distSq = dx * dx + dy * dy;
            if (distSq < wakeRadiusSq) {
              const dist = Math.sqrt(distSq);
              const norm = 1 - dist / wakeRadius;
              const smooth = norm * norm * (3 - 2 * norm);
              // Smooth upward crest directly under cursor + slight outward wave bow
              const boost = 1 + Math.min(0.9, pointerSpeed * 0.025);
              interactiveLift += smooth * 64 * pointerStrength * boost;
              if (dist > 1) {
                interactivePushX += (dx / dist) * smooth * 14 * pointerStrength;
              }
              interactiveEnergy += smooth * pointerStrength;
            }
          }

          // Expanding concentric ripples from cursor trail & clicks
          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i];
            const ageSec = (nowPerf - rp.bornMs) * 0.001;
            const ringRadius = ageSec * rp.speed;
            const life = Math.max(0, 1 - ringRadius / rp.maxRadius);
            if (life <= 0.01) continue;

            const dx = baseSx - rp.x;
            const dy = baseSy - rp.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const bandDelta = dist - ringRadius;
            if (Math.abs(bandDelta) < 88) {
              const envelope = Math.exp(-(bandDelta * bandDelta) / 1450) * life * life;
              const osc = Math.cos(bandDelta * 0.075);
              interactiveLift += osc * envelope * rp.strength * 58;
              interactiveEnergy += envelope * rp.strength * 0.85;
            }
          }

          const totalWave = baseWave + interactiveLift;
          const sx = baseSx + interactivePushX;
          const sy = horizonY + (camHeight - totalWave) * scale;
          if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

          // Normalize crest height 0..1 and cursor energy 0..1
          const crest = Math.max(0, Math.min(1, (totalWave + 68) / 140));
          const energy = Math.max(0, Math.min(1, interactiveEnergy));

          // Crisp square pixels that swell prominently on wave peaks and cursor wakes
          const pxSize = Math.max(1.8, (2.7 + crest * 3.1 + energy * 2.4) * scale * 1.48);

          let red: number;
          let green: number;
          let blue: number;
          let alpha: number;

          if (dark) {
            // Dark mode: Akamai Dark Blue (#00428A) -> Akamai Brand Blue (#0076C6) -> Luminous Akamai Cyan-Blue (#009BDE / #38CEFF)
            const cMid = Math.min(1, crest * 1.35);
            const baseR = lerp(0, 0, cMid);
            const baseG = lerp(66, 155, cMid);
            const baseB = lerp(138, 222, cMid);

            // Cursor wake & highest wave crests brighten toward luminous Akamai cyan-ice
            const hi = Math.max(energy, Math.max(0, crest - 0.65) * 1.8);
            red = Math.round(lerp(baseR, 56, hi));
            green = Math.round(lerp(baseG, 206, hi));
            blue = Math.round(lerp(baseB, 255, hi));
            alpha = Math.min(0.92, depthAlpha * (0.26 + crest * 0.54) + energy * 0.34);
          } else {
            // Light mode: Deep Akamai Burnt Orange (#BA4A06) -> Akamai Orange (#F58220) -> Vibrant Signal Orange (#FF8C1A)
            const cMid = Math.min(1, crest * 1.3);
            const baseR = lerp(186, 245, cMid);
            const baseG = lerp(74, 130, cMid);
            const baseB = lerp(6, 32, cMid);

            // Cursor wake & highest peaks pop crisply in vivid Akamai Orange
            const hi = Math.max(energy, Math.max(0, crest - 0.65) * 1.7);
            red = Math.round(lerp(baseR, 255, hi));
            green = Math.round(lerp(baseG, 140, hi));
            blue = Math.round(lerp(baseB, 26, hi));
            alpha = Math.min(0.84, depthAlpha * (0.22 + crest * 0.44) + energy * 0.3);
          }

          // Subtle soft bloom halo on energized cursor pixels and high foreground crests
          if ((energy > 0.25 || (crest > 0.78 && depthNorm < 0.55)) && pxSize > 2.6) {
            const haloSize = pxSize * (2.1 + energy * 1.1);
            const haloAlpha = alpha * (dark ? 0.22 : 0.16);
            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${haloAlpha.toFixed(3)})`;
            ctx.fillRect(
              Math.round(sx - haloSize * 0.5),
              Math.round(sy - haloSize * 0.5),
              haloSize,
              haloSize
            );
          }

          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
          ctx.fillRect(
            Math.round(sx - pxSize * 0.5),
            Math.round(sy - pxSize * 0.5),
            pxSize,
            pxSize
          );
        }
      }
    };

    const loop = (now: number) => {
      if (paused) return;
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(rafId);
      if (reducedMotion.matches) {
        drawFrame(1800);
        return;
      }
      paused = false;
      rafId = requestAnimationFrame(loop);
    };

    let lastTouchEventMs = 0;

    const updateInteractivePoint = (nx: number, ny: number, isTouch: boolean) => {
      if (pointerActive) {
        const dist = Math.hypot(nx - targetPointerX, ny - targetPointerY);
        pointerSpeed = Math.min(55, pointerSpeed * 0.62 + dist * (isTouch ? 0.72 : 0.55));
      }
      pointerActive = true;
      targetPointerX = nx;
      targetPointerY = ny;
      targetParallaxX = (nx / Math.max(1, width) - 0.5) * 2;
      targetParallaxY = (ny / Math.max(1, height) - 0.5) * 2;

      const now = performance.now();
      const movedSinceRipple = Math.hypot(nx - lastRippleX, ny - lastRippleY);
      const distThreshold = isTouch ? 24 : 46;
      const timeThreshold = isTouch ? 32 : 55;
      if (movedSinceRipple > distThreshold && now - lastRippleMs > timeThreshold) {
        const strength = Math.min(1.35, (isTouch ? 0.75 : 0.45) + pointerSpeed * 0.028);
        spawnRipple(nx, ny, strength, isTouch ? 275 : 240, isTouch ? 340 : 290);
        lastRippleX = nx;
        lastRippleY = ny;
        lastRippleMs = now;
      }
    };

    const handleResize = () => {
      resize();
      if (reducedMotion.matches) drawFrame(1800);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && performance.now() - lastTouchEventMs < 500) return;
      updateInteractivePoint(e.clientX, e.clientY, e.pointerType === 'touch');
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && performance.now() - lastTouchEventMs < 500) return;
      pointerActive = true;
      targetPointerX = e.clientX;
      targetPointerY = e.clientY;
      lastRippleX = e.clientX;
      lastRippleY = e.clientY;
      lastRippleMs = performance.now();
      spawnRipple(e.clientX, e.clientY, 1.35, 310, 420);
    };

    const handleTouchStart = (e: TouchEvent) => {
      lastTouchEventMs = performance.now();
      const touch = e.touches[0];
      if (!touch) return;
      pointerActive = true;
      pointerStrength = Math.max(pointerStrength, 0.85);
      targetPointerX = touch.clientX;
      targetPointerY = touch.clientY;
      pointerX = touch.clientX;
      pointerY = touch.clientY;
      lastRippleX = touch.clientX;
      lastRippleY = touch.clientY;
      lastRippleMs = lastTouchEventMs;
      spawnRipple(touch.clientX, touch.clientY, 1.45, 320, 440);
    };

    const handleTouchMove = (e: TouchEvent) => {
      lastTouchEventMs = performance.now();
      const touch = e.touches[0];
      if (!touch) return;
      updateInteractivePoint(touch.clientX, touch.clientY, true);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      lastTouchEventMs = performance.now();
      if (e.touches.length === 0) {
        pointerActive = false;
      }
    };

    const handleTouchCancel = () => {
      pointerActive = false;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        paused = true;
        cancelAnimationFrame(rafId);
      } else {
        start();
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchCancel, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotion.addEventListener('change', start);

    const observer = new MutationObserver(() => {
      if (reducedMotion.matches) drawFrame(1800);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    resize();
    start();

    return () => {
      paused = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchCancel);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotion.removeEventListener('change', start);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="gio-pixel-ocean"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        pointerEvents: 'none',
        zIndex: 0,
        display: 'block',
      }}
    />
  );
}
