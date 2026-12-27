import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';

interface HeartTreeSceneProps {
  soundEnabled?: boolean;
  onStartMusic?: () => void;
  onNext: () => void;
}

interface HeartLeaf {
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  appearAt: number;
  swayOffset: number;
  pulseBoost: number;
  liftOffset: number;
}

interface DriftHeart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rot: number;
}

const LEAF_COLORS = [
  '#ff4d72',
  '#ff6e8c',
  '#ff92aa',
  '#ffc0cd',
  '#ff9662',
  '#ffbb75',
  '#ffe1a6',
  '#e94063',
  '#ffa5a5',
];

function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string,
  alpha = 1
) {
  if (size <= 0.1 || alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 1.15, s * 0.7, 0, s * 1.35);
  ctx.bezierCurveTo(s * 1.15, s * 0.7, s, -s * 0.45, 0, s * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function HeartTreeScene({
  soundEnabled = true,
  onStartMusic,
  onNext,
}: HeartTreeSceneProps) {
  const { config } = useBirthday();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; burstAt: number }>({
    x: -999,
    y: -999,
    active: false,
    burstAt: 0,
  });
  const burstHeartsRef = useRef<DriftHeart[]>([]);

  // Gentle typewriter effect for "Hey Bestie,"
  const [typedHeading, setTypedHeading] = useState('');
  const [launching, setLaunching] = useState(false);

  const headingTarget = config.treeEyebrow;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedHeading(headingTarget);
      return;
    }

    setTypedHeading('');
    let idx = 0;
    const startDelay = window.setTimeout(() => {
      const iv = window.setInterval(() => {
        idx += 1;
        setTypedHeading(headingTarget.slice(0, idx));
        if (idx >= headingTarget.length) {
          window.clearInterval(iv);
        }
      }, 85);
      // Store interval cleanup via ref-less return inside timeout not possible directly,
      // so track on window timer id handled cleanly below.
      intervalId = iv;
    }, 520);

    let intervalId: number | null = null;
    return () => {
      window.clearTimeout(startDelay);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [headingTarget]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = 560;
    const height = 560;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Lush heart-shaped canopy leaves
    const leaves: HeartLeaf[] = [];
    const totalLeaves = 280;
    const centerX = width * 0.5;
    const centerY = height * 0.405;

    for (let i = 0; i < totalLeaves; i += 1) {
      const t = Math.random() * Math.PI * 2;
      const fill = Math.pow(Math.random(), 0.46);
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      const scale = 10.9 * fill;
      leaves.push({
        x: centerX + hx * scale,
        y: centerY + hy * scale,
        size: 6.2 + Math.random() * 9.5,
        color: LEAF_COLORS[i % LEAF_COLORS.length],
        rotation: (Math.random() - 0.5) * 0.9,
        appearAt: 0.22 + (i / totalLeaves) * 0.65,
        swayOffset: Math.random() * Math.PI * 2,
        pulseBoost: 0,
        liftOffset: 0,
      });
    }

    const fallen = Array.from({ length: 18 }, (_, i) => ({
      x: 205 + Math.random() * 150,
      y: 518 + Math.random() * 12,
      size: 4 + Math.random() * 3.5,
      color: LEAF_COLORS[i % LEAF_COLORS.length],
      rot: (Math.random() - 0.5) * 1.6,
    }));

    const drift: DriftHeart[] = [];
    const startTime = performance.now();
    let rafId = 0;

    const branches = [
      { cx1: 274, cy1: 350, cx2: 205, cy2: 300, ex: 182, ey: 242, w: 6.5 },
      { cx1: 286, cy1: 355, cx2: 355, cy2: 295, ex: 378, ey: 234, w: 6.5 },
      { cx1: 278, cy1: 315, cx2: 240, cy2: 260, ex: 240, ey: 202, w: 4.8 },
      { cx1: 282, cy1: 310, cx2: 322, cy2: 255, ex: 322, ey: 198, w: 4.8 },
      { cx1: 245, cy1: 280, cx2: 190, cy2: 250, ex: 158, ey: 215, w: 3.2 },
      { cx1: 320, cy1: 275, cx2: 378, cy2: 245, ex: 406, ey: 210, w: 3.2 },
    ];

    const render = (now: number) => {
      const elapsed = reduced ? 3200 : Math.max(0, now - startTime);
      const grow = Math.max(0, Math.min(1, elapsed / 2400));

      ctx.clearRect(0, 0, width, height);

      // Soft warm radial halo behind canopy
      if (grow > 0.3) {
        const haloAlpha = Math.min(0.42, (grow - 0.3) * 0.6);
        const halo = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, 210);
        halo.addColorStop(0, `rgba(255, 198, 192, ${haloAlpha})`);
        halo.addColorStop(1, 'rgba(255, 224, 216, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground mound & subtle shadow (clamped non-negative)
      const moundScale = Math.max(0, Math.min(1, grow * 2.4));
      if (moundScale > 0.001) {
        ctx.save();
        ctx.fillStyle = 'rgba(214, 178, 152, 0.35)';
        ctx.beginPath();
        ctx.ellipse(280, 526, Math.max(0, 110 * moundScale), 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(130, 82, 68, 0.12)';
        ctx.beginPath();
        ctx.ellipse(280, 526, Math.max(0, 62 * moundScale), 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Trunk growth with gentle flared base
      const trunkProgress = Math.max(0, Math.min(1, grow / 0.34));
      const trunkTopY = 524 - 224 * trunkProgress;
      ctx.save();
      ctx.strokeStyle = '#5a3b33';
      ctx.lineCap = 'round';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(280, 524);
      ctx.quadraticCurveTo(275, 422, 280, trunkTopY);
      ctx.stroke();

      if (trunkProgress > 0.2) {
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(276, 496);
        ctx.quadraticCurveTo(266, 515, 250, 525);
        ctx.moveTo(284, 496);
        ctx.quadraticCurveTo(294, 515, 310, 525);
        ctx.stroke();
      }

      // Branches
      const branchProgress = Math.max(0, Math.min(1, (grow - 0.18) / 0.25));
      if (branchProgress > 0) {
        branches.forEach((b) => {
          ctx.lineWidth = b.w;
          ctx.beginPath();
          ctx.moveTo(280, Math.max(trunkTopY + 18, 365));
          const px = 280 + (b.ex - 280) * branchProgress;
          const py = 365 + (b.ey - 365) * branchProgress;
          ctx.quadraticCurveTo(
            280 + (b.cx1 - 280) * branchProgress,
            365 + (b.cy1 - 365) * branchProgress,
            px,
            py
          );
          ctx.stroke();
        });
      }
      ctx.restore();

      // Blooming interactive heart canopy
      const windTime = now * 0.0014;
      const ptr = pointerRef.current;

      for (const leaf of leaves) {
        if (grow < leaf.appearAt) continue;
        const pop = Math.min(1, (grow - leaf.appearAt) / 0.14);
        const baseScale = pop < 0.7 ? (pop / 0.7) * 1.15 : 1.15 - ((pop - 0.7) / 0.3) * 0.15;

        // Interactive proximity pulse & gentle float on hover/tap
        let targetPulse = 0;
        let targetLift = 0;
        if (ptr.active && !reduced) {
          const dx = leaf.x - ptr.x;
          const dy = leaf.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 88) {
            const influence = 1 - dist / 88;
            targetPulse = influence * 0.55;
            targetLift = -influence * 12;
          }
        }
        leaf.pulseBoost += (targetPulse - leaf.pulseBoost) * 0.14;
        leaf.liftOffset += (targetLift - leaf.liftOffset) * 0.12;

        const swayX = reduced ? 0 : Math.sin(windTime + leaf.swayOffset) * 2.2;
        const swayY = reduced ? 0 : Math.cos(windTime * 0.8 + leaf.swayOffset) * 1.4;
        const pulseOsc =
          leaf.pulseBoost > 0.02 && !reduced
            ? Math.sin(windTime * 6 + leaf.swayOffset) * leaf.pulseBoost * 0.3
            : 0;

        drawHeartShape(
          ctx,
          leaf.x + swayX,
          leaf.y + swayY + leaf.liftOffset,
          leaf.size * (baseScale + leaf.pulseBoost + pulseOsc),
          leaf.rotation + (reduced ? 0 : Math.sin(windTime + leaf.swayOffset) * 0.08),
          leaf.color,
          0.93
        );
      }

      // Fallen petals
      if (grow > 0.65) {
        const petalAlpha = Math.min(0.75, (grow - 0.65) * 2.2);
        for (const p of fallen) {
          drawHeartShape(ctx, p.x, p.y, p.size, p.rot, p.color, petalAlpha);
        }
      }

      // Gently drifting hearts on the breeze
      if (!reduced && grow > 0.75 && Math.random() < 0.1 && drift.length < 22) {
        const src = leaves[Math.floor(Math.random() * leaves.length)];
        drift.push({
          x: src.x,
          y: src.y,
          vx: -0.7 - Math.random() * 0.8,
          vy: 0.35 + Math.random() * 0.7,
          size: 4.5 + Math.random() * 5,
          color: src.color,
          alpha: 0.92,
          rot: Math.random() * 1.2 - 0.6,
        });
      }

      for (let i = drift.length - 1; i >= 0; i -= 1) {
        const p = drift[i];
        p.x += p.vx + Math.sin(windTime * 1.8 + i) * 0.4;
        p.y += p.vy;
        p.rot += 0.016;
        p.alpha -= 0.004;
        if (p.alpha <= 0 || p.y > height) {
          drift.splice(i, 1);
          continue;
        }
        drawHeartShape(ctx, p.x, p.y, p.size, p.rot, p.color, p.alpha);
      }

      // Interactive tap/CTA heart-shaped particle explosion
      const burstList = burstHeartsRef.current;
      for (let i = burstList.length - 1; i >= 0; i -= 1) {
        const p = burstList[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.985;
        p.rot += 0.03;
        p.alpha -= 0.012;
        if (p.alpha <= 0) {
          burstList.splice(i, 1);
          continue;
        }
        drawHeartShape(ctx, p.x, p.y, p.size, p.rot, p.color, p.alpha);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const spawnHeartRingBurst = (originX: number, originY: number, count = 28) => {
    const palette = ['#ff4d72', '#ff7a96', '#ffa3b5', '#ff9e6b', '#ffc49b', '#ffd6a5'];
    for (let i = 0; i < count; i += 1) {
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      burstHeartsRef.current.push({
        x: originX,
        y: originY,
        vx: hx * (0.16 + Math.random() * 0.08),
        vy: hy * (0.16 + Math.random() * 0.08) - 0.8,
        size: 5.5 + Math.random() * 5,
        color: palette[i % palette.length],
        alpha: 0.98,
        rot: (Math.random() - 0.5) * 0.8,
      });
    }
  };

  const updatePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 560;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 560;
    pointerRef.current.active = true;
  };

  const handleTreeTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updatePointer(e);
    spawnHeartRingBurst(pointerRef.current.x, pointerRef.current.y, 18);
  };

  const handleMagicClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (launching) return;
    setLaunching(true);
    onStartMusic?.();

    // Parametric heart explosion on the tree
    spawnHeartRingBurst(280, 226, 36);

    // Full-screen floating pink & peach hearts + confetti
    const rect = e.currentTarget.getBoundingClientRect();
    launchConfetti({
      originX: (rect.left + rect.width / 2) / window.innerWidth,
      originY: (rect.top + rect.height / 2) / window.innerHeight,
      count: 90,
      spread: 1.65,
      includeHearts: true,
    });
    window.setTimeout(() => {
      launchConfetti({ originX: 0.25, originY: 0.65, count: 45, spread: 1.2, includeHearts: true });
      launchConfetti({ originX: 0.75, originY: 0.65, count: 45, spread: 1.2, includeHearts: true });
    }, 180);

    window.setTimeout(() => {
      onNext();
    }, 1450);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55 } }}
      className="relative w-full min-h-[100dvh] bg-scene-tree flex items-center justify-center px-4 sm:px-8 overflow-x-clip"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Subtle floating hearts around the hero */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {[
          { left: '8%', top: '20%', delay: 0, dur: 5.2, size: 'w-4 h-4', color: 'text-[#ff7b97]/55' },
          { left: '42%', top: '14%', delay: 1.1, dur: 6.1, size: 'w-3.5 h-3.5', color: 'text-[#ffab85]/60' },
          { left: '16%', top: '76%', delay: 0.6, dur: 5.6, size: 'w-3.5 h-3.5', color: 'text-[#ff6b8d]/45' },
          { left: '88%', top: '22%', delay: 1.7, dur: 5.8, size: 'w-4 h-4', color: 'text-[#ff9bb0]/55' },
        ].map((h, i) => (
          <motion.span
            key={i}
            style={{ left: h.left, top: h.top }}
            animate={{ y: [0, -14, 0], opacity: [0.35, 0.8, 0.35] }}
            transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute ${h.color}`}
          >
            <Heart className={`${h.size} fill-current`} strokeWidth={1.5} />
          </motion.span>
        ))}
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-6 items-center relative z-10">
        {/* Left heartfelt best-friend copy */}
        <div className="lg:col-span-6 text-center lg:text-left order-2 lg:order-1 min-w-0">
          {/* Small intro text fade-in */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-[15px] text-[#b45d68] font-medium tracking-wide mb-2.5 sm:mb-4"
          >
            {config.treeIntro}
          </motion.p>

          {/* Main heading with gentle typewriter effect */}
          <h1 className="font-serif text-[2rem] min-[390px]:text-[2.35rem] sm:text-5xl lg:text-[3.4rem] font-semibold text-[#2b211f] leading-[1.06] mb-1 sm:mb-1.5 min-h-[1.15em]">
            <span>{typedHeading}</span>
            {typedHeading.length < headingTarget.length && (
              <span
                aria-hidden="true"
                className="inline-block w-[3px] h-[0.82em] bg-[#e24766] ml-1 align-middle animate-pulse"
              />
            )}
          </h1>

          {/* Second heading with smooth entrance & subtle floating heart */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5 mb-3.5 sm:mb-5"
          >
            <h2 className="font-serif font-bold text-[2rem] min-[390px]:text-[2.35rem] sm:text-5xl lg:text-[3.5rem] text-[#e24766] leading-[1.04] tracking-tight">
              {config.treeSecondHeading}
            </h2>
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -6, 0], rotate: [-6, 6, -6] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="text-[#ff6f91]"
            >
              <Heart className="w-5 h-5 sm:w-7 sm:h-7 fill-current" strokeWidth={1.5} />
            </motion.span>
          </motion.div>

          {/* Birthday name line with warm pink-coral gradient */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif font-semibold text-xl min-[390px]:text-2xl sm:text-[1.75rem] text-[#3a2826] leading-snug mb-3.5 sm:mb-5 break-words"
          >
            {config.treeBirthdayLinePrefix}{' '}
            <span className="bg-gradient-to-r from-[#e23e6b] via-[#f25c54] to-[#f48c60] bg-clip-text text-transparent font-bold">
              {config.personName === 'Soni' ? config.treeBirthdayNameHighlight : `${config.personName}!`}
            </span>{' '}
            <span aria-hidden="true">❤️</span>
          </motion.p>

          {/* Supporting heartfelt message */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-base text-[#5e4d48] leading-relaxed max-w-xl mx-auto lg:mx-0 mb-2.5 sm:mb-3.5"
          >
            {config.treeSupportMessage}
          </motion.p>

          {/* Additional animated bestie message */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 1.65, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif italic text-sm sm:text-base text-[#9c5a63] leading-relaxed max-w-lg mx-auto lg:mx-0 mb-6 sm:mb-8"
          >
            {config.treeSubtitle}
          </motion.p>

          {/* Primary CTA button */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 1.85, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center lg:items-start gap-3"
          >
            <motion.button
              type="button"
              onClick={handleMagicClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={launching}
              className="btn-coral w-full max-w-sm sm:w-auto sm:max-w-none min-h-[48px] inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm sm:text-base font-semibold cursor-pointer touch-manipulation disabled:opacity-90"
            >
              <span>{config.treeButtonLabel}</span>
            </motion.button>

            <AnimatePresence>
              {launching && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="font-serif italic text-sm sm:text-base text-[#c93e5c] bg-white/75 backdrop-blur-sm border border-[#f5ccd4] rounded-full px-4 sm:px-5 py-1.5 shadow-sm"
                >
                  {config.treeTransitionToast}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Right interactive blooming heart tree canvas */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center order-1 lg:order-2">
          <canvas
            ref={canvasRef}
            onPointerMove={updatePointer}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            onPointerDown={handleTreeTap}
            className="w-full max-w-[260px] min-[400px]:max-w-[300px] sm:max-w-[400px] lg:max-w-[540px] aspect-square cursor-pointer touch-pan-y"
            aria-label="Interactive blooming heart-shaped tree — hover or tap to make hearts float and pulse"
          />
          <p className="text-[11px] text-[#ab7d76] -mt-2 sm:-mt-3">
            Hover or tap the heart tree
          </p>
        </div>
      </div>
    </motion.section>
  );
}
