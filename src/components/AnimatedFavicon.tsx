'use client';

import { useEffect } from 'react';

interface HubPalette {
  bgTop: string;
  bgBot: string;
  border: string;
  glow: string;
  diamond: string;
  spoke: string;
  spokeHot: string;
  node: string;
  nodeHot: string;
  halo: string;
  core: string;
  coreInner: string;
}

const SIZE = 32;
const CX = 16;
const CY = 16;
const FRAME_MS = 260;
const CYCLE_STEPS = 16;
const STATIC_STEP = 2;

const NODES: ReadonlyArray<readonly [number, number]> = [
  [23.5, 8.5],
  [23.5, 23.5],
  [8.5, 23.5],
  [8.5, 8.5],
];

const PALETTES: Record<'dark' | 'light', HubPalette> = {
  dark: {
    bgTop: '#0d1b30',
    bgBot: '#060b14',
    border: 'rgba(56, 189, 248, 0.58)',
    glow: 'rgba(0, 155, 222, 0.24)',
    diamond: 'rgba(56, 189, 248, 0.20)',
    spoke: 'rgba(56, 189, 248, 0.34)',
    spokeHot: '#38bdf8',
    node: '#009bde',
    nodeHot: '#7dd3fc',
    halo: 'rgba(56, 189, 248, 0.38)',
    core: '#f1f6fc',
    coreInner: '#38bdf8',
  },
  light: {
    bgTop: '#fffdf9',
    bgBot: '#f2eae0',
    border: '#1c1917',
    glow: 'rgba(245, 130, 32, 0.16)',
    diamond: 'rgba(245, 130, 32, 0.24)',
    spoke: 'rgba(245, 130, 32, 0.34)',
    spokeHot: '#f58220',
    node: '#ea580c',
    nodeHot: '#fb923c',
    halo: 'rgba(245, 130, 32, 0.32)',
    core: '#141210',
    coreInner: '#f58220',
  },
};

declare global {
  interface Window {
    __gioLinkHubFaviconInit?: boolean;
  }
}

function roundedRectPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

export default function AnimatedFavicon() {
  useEffect(() => {
    if (window.__gioLinkHubFaviconInit) return;
    window.__gioLinkHubFaviconInit = true;

    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const isReverse = window.location.hostname.startsWith('dev.');

    let step = STATIC_STEP;
    let timerId: number | null = null;
    let iconLink: HTMLLinkElement | null = null;

    function detectTheme(): 'dark' | 'light' {
      const root = document.documentElement;
      const attr = root.getAttribute('data-theme');
      if (attr === 'dark' || attr === 'light') return attr;
      if (root.classList.contains('dark')) return 'dark';
      if (root.classList.contains('light')) return 'light';
      return darkMq.matches ? 'dark' : 'light';
    }

    function ensureIconLink(): HTMLLinkElement | null {
      const head = document.head;
      if (!head) return null;

      if (!iconLink || !iconLink.parentNode) {
        iconLink = head.querySelector<HTMLLinkElement>('#gio-linkhub-favicon');
      }

      const existing = head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]');
      for (const el of existing) {
        if (el === iconLink) continue;
        const rel = (el.getAttribute('rel') || '').toLowerCase();
        if (rel.includes('apple-touch')) continue;
        if (!iconLink) {
          iconLink = el;
        } else {
          el.remove();
        }
      }

      if (!iconLink) {
        iconLink = document.createElement('link');
        head.appendChild(iconLink);
      }
      iconLink.id = 'gio-linkhub-favicon';
      iconLink.rel = 'icon';
      iconLink.type = 'image/png';
      iconLink.sizes = '32x32';
      return iconLink;
    }

    function drawFrame(frameStep: number, themeName: 'dark' | 'light') {
      if (!ctx) return;
      const pal = PALETTES[themeName];
      const wrapped = ((frameStep % CYCLE_STEPS) + CYCLE_STEPS) % CYCLE_STEPS;
      const rawHubIdx = Math.floor(wrapped / 4);
      const activeIdx = isReverse ? (NODES.length - rawHubIdx) % NODES.length : rawHubIdx;
      const subT = ((wrapped % 4) + 1) / 4;

      ctx.clearRect(0, 0, SIZE, SIZE);

      const grad = ctx.createLinearGradient(0, 1, 0, 31);
      grad.addColorStop(0, pal.bgTop);
      grad.addColorStop(1, pal.bgBot);
      roundedRectPath(ctx, 1.25, 1.25, 29.5, 29.5, 6.75);
      ctx.fillStyle = grad;
      ctx.fill();

      const rad = ctx.createRadialGradient(CX, CY, 2, CX, CY, 14);
      rad.addColorStop(0, pal.glow);
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.fill();

      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle outer diamond perimeter connecting the 4 routing quadrants
      ctx.beginPath();
      ctx.moveTo(CX, 5.5);
      ctx.lineTo(26.5, CY);
      ctx.lineTo(CX, 26.5);
      ctx.lineTo(5.5, CY);
      ctx.closePath();
      ctx.strokeStyle = pal.diamond;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // 4 routing spokes and corner hub nodes
      for (let i = 0; i < NODES.length; i++) {
        const [nx, ny] = NODES[i];
        const isHot = i === activeIdx;

        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.lineTo(nx, ny);
        ctx.strokeStyle = isHot ? pal.spokeHot : pal.spoke;
        ctx.lineWidth = isHot ? 1.7 : 1.25;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (isHot) {
          const arrival = Math.max(0, (subT - 0.5) * 2);
          const haloHalf = 2.6 + arrival * 1.4;
          ctx.fillStyle = pal.halo;
          ctx.fillRect(nx - haloHalf, ny - haloHalf, haloHalf * 2, haloHalf * 2);
        }

        const nodeRadius = isHot ? 2.15 : 1.7;
        ctx.beginPath();
        ctx.arc(nx, ny, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = isHot ? pal.nodeHot : pal.node;
        ctx.fill();
      }

      // Travelling link signal packet moving from center hub toward active corner node
      const [tx, ty] = NODES[activeIdx];
      const px = CX + (tx - CX) * subT;
      const py = CY + (ty - CY) * subT;
      ctx.fillStyle = pal.halo;
      ctx.fillRect(px - 2.0, py - 2.0, 4.0, 4.0);
      ctx.fillStyle = pal.nodeHot;
      ctx.fillRect(px - 1.15, py - 1.15, 2.3, 2.3);

      // Central diamond core with gentle pulse
      const pulse = 0.5 + 0.5 * Math.sin((wrapped / CYCLE_STEPS) * Math.PI * 2);
      const half = 4.2 + pulse * 0.45;
      ctx.beginPath();
      ctx.moveTo(CX, CY - half);
      ctx.lineTo(CX + half, CY);
      ctx.lineTo(CX, CY + half);
      ctx.lineTo(CX - half, CY);
      ctx.closePath();
      ctx.fillStyle = pal.core;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(CX, CY, 1.45, 0, Math.PI * 2);
      ctx.fillStyle = pal.coreInner;
      ctx.fill();

      const link = ensureIconLink();
      if (link) {
        try {
          link.href = canvas.toDataURL('image/png');
        } catch {
          /* ignore */
        }
      }
    }

    function stopLoop() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startLoop() {
      stopLoop();
      const themeName = detectTheme();
      if (reducedMotionMq.matches) {
        drawFrame(STATIC_STEP, themeName);
        return;
      }
      if (document.visibilityState === 'hidden') return;
      drawFrame(step, themeName);
      timerId = window.setInterval(() => {
        if (document.visibilityState === 'hidden') {
          stopLoop();
          return;
        }
        step = (step + 1) % CYCLE_STEPS;
        drawFrame(step, detectTheme());
      }, FRAME_MS);
    }

    function renderNow() {
      drawFrame(reducedMotionMq.matches ? STATIC_STEP : step, detectTheme());
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onMotionChange = () => {
      startLoop();
    };

    document.addEventListener('visibilitychange', onVisibility);
    reducedMotionMq.addEventListener('change', onMotionChange);

    const mo = new MutationObserver(() => {
      renderNow();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotionMq.removeEventListener('change', onMotionChange);
      mo.disconnect();
      window.__gioLinkHubFaviconInit = false;
    };
  }, []);

  return null;
}
