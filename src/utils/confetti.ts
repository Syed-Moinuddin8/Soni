export interface ConfettiBurstOptions {
  originX?: number; // 0..1 viewport ratio
  originY?: number; // 0..1 viewport ratio
  count?: number;
  spread?: number;
  includeHearts?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  shape: 'rect' | 'circle' | 'heart';
  life: number;
  maxLife: number;
}

const PALETTE = ['#e4c188', '#f2dab0', '#df9ea9', '#f8f2ea', '#c97286', '#d8a45c'];

let canvasEl: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let rafId: number | null = null;

function ensureCanvas(): HTMLCanvasElement | null {
  if (typeof window === 'undefined') return null;
  if (canvasEl && document.body.contains(canvasEl)) {
    return canvasEl;
  }
  const el = document.createElement('canvas');
  el.setAttribute('aria-hidden', 'true');
  el.style.position = 'fixed';
  el.style.inset = '0';
  el.style.width = '100%';
  el.style.height = '100%';
  el.style.pointerEvents = 'none';
  el.style.zIndex = '9990';
  document.body.appendChild(el);
  canvasEl = el;
  ctx = el.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  return el;
}

function resizeCanvas() {
  if (!canvasEl || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = Math.floor(window.innerWidth * dpr);
  canvasEl.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawHeart(context: CanvasRenderingContext2D, size: number) {
  context.beginPath();
  const s = size * 0.6;
  context.moveTo(0, s * 0.35);
  context.bezierCurveTo(-s, -s * 0.4, -s * 1.15, s * 0.75, 0, s * 1.45);
  context.bezierCurveTo(s * 1.15, s * 0.75, s, -s * 0.4, 0, s * 0.35);
  context.closePath();
  context.fill();
}

function tick() {
  if (!ctx || !canvasEl) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((p) => p.life < p.maxLife && p.alpha > 0.01);

  for (const p of particles) {
    p.life += 1;
    p.vy += p.gravity;
    p.vx *= 0.992;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    const progress = p.life / p.maxLife;
    p.alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    if (p.shape === 'heart') {
      drawHeart(ctx, p.size);
    } else if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size * 0.55, -p.size * 0.25, p.size * 1.1, p.size * 0.5);
    }

    ctx.restore();
  }

  if (particles.length > 0) {
    rafId = window.requestAnimationFrame(tick);
  } else {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    rafId = null;
  }
}

export function launchConfetti({
  originX = 0.5,
  originY = 0.5,
  count = 75,
  spread = 1.4,
  includeHearts = true,
}: ConfettiBurstOptions = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  ensureCanvas();
  if (!ctx) return;

  const startX = window.innerWidth * originX;
  const startY = window.innerHeight * originY;

  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
    const speed = 4 + Math.random() * 10;
    const roll = Math.random();
    const shape: Particle['shape'] =
      includeHearts && roll > 0.76 ? 'heart' : roll > 0.45 ? 'rect' : 'circle';

    particles.push({
      x: startX + (Math.random() - 0.5) * 28,
      y: startY + (Math.random() - 0.5) * 18,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 2.5,
      size: shape === 'heart' ? 8 + Math.random() * 6 : 6 + Math.random() * 6,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.16,
      gravity: 0.14 + Math.random() * 0.08,
      shape,
      life: 0,
      maxLife: 95 + Math.random() * 75,
    });
  }

  if (rafId === null) {
    rafId = window.requestAnimationFrame(tick);
  }
}

export function launchGrandCelebration() {
  launchConfetti({ originX: 0.2, originY: 0.75, count: 65, spread: 1.0, includeHearts: true });
  window.setTimeout(() => {
    launchConfetti({ originX: 0.8, originY: 0.75, count: 65, spread: 1.0, includeHearts: true });
  }, 180);
  window.setTimeout(() => {
    launchConfetti({ originX: 0.5, originY: 0.4, count: 90, spread: 1.8, includeHearts: true });
  }, 360);
}
