import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';
import { playCelebrationChord, playSparkChime } from '../../utils/sounds';

interface CakeSceneProps {
  soundEnabled: boolean;
  onNext: () => void;
}

const STARS = Array.from({ length: 42 }, (_, i) => {
  const s = (i * 9301 + 49297) % 233280;
  return {
    left: `${((s / 233280) * 96 + 2).toFixed(1)}%`,
    top: `${(((s * 7 + 131) % 233280) / 233280 * 88 + 2).toFixed(1)}%`,
    size: i % 5 === 0 ? 3.5 : i % 3 === 0 ? 2.5 : 1.8,
    delay: `${(i % 6) * 0.6}s`,
    dur: `${2.8 + (i % 4) * 0.85}s`,
  };
});

export function CakeScene({ soundEnabled, onNext }: CakeSceneProps) {
  const { config } = useBirthday();
  const digits = config.age.slice(0, 3).split('');
  const [lit, setLit] = useState<boolean[]>(() => digits.map(() => false));
  const [stage, setStage] = useState<'light' | 'blow' | 'cut' | 'done'>('light');
  const [blowProgress, setBlowProgress] = useState(0);
  const [blowing, setBlowing] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  // Keep candle count synced if user edits age live
  useEffect(() => {
    setLit(digits.map(() => false));
    setStage('light');
    setBlowProgress(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.age]);

  const remainingToLight = lit.filter((v) => !v).length;
  const anyLit = lit.some(Boolean);

  const lightCandle = (idx: number) => {
    if (stage !== 'light') return;
    setLit((prev) => {
      if (prev[idx]) return prev;
      const next = [...prev];
      next[idx] = true;
      playSparkChime(soundEnabled, 580 + idx * 140);
      if (next.every(Boolean)) {
        window.setTimeout(() => setStage('blow'), 420);
      }
      return next;
    });
  };

  const finishBlow = () => {
    setBlowing(false);
    setBlowProgress(100);
    setLit(digits.map(() => false));
    setStage('cut');
    playCelebrationChord(soundEnabled);
    launchConfetti({ originX: 0.5, originY: 0.48, count: 115, spread: 1.85, includeHearts: true });
    window.setTimeout(() => {
      launchConfetti({ originX: 0.22, originY: 0.56, count: 48, spread: 1.1, includeHearts: false });
      launchConfetti({ originX: 0.78, originY: 0.56, count: 48, spread: 1.1, includeHearts: false });
    }, 220);
  };

  const startBlowHold = () => {
    if (stage !== 'blow') return;
    setBlowing(true);
    const startAt = performance.now();
    const initial = blowProgress;
    const step = () => {
      const elapsed = performance.now() - startAt;
      const next = Math.min(100, initial + (elapsed / 920) * 100);
      setBlowProgress(next);
      if (next >= 100) {
        holdTimerRef.current = null;
        finishBlow();
      } else {
        holdTimerRef.current = window.requestAnimationFrame(step);
      }
    };
    holdTimerRef.current = window.requestAnimationFrame(step);
  };

  const stopBlowHold = () => {
    if (holdTimerRef.current !== null) {
      window.cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setBlowing(false);
  };

  useEffect(() => {
    return () => stopBlowHold();
  }, []);

  const handleCutSlice = () => {
    if (stage !== 'cut') return;
    setStage('done');
    playSparkChime(soundEnabled, 820);
    launchConfetti({ originX: 0.58, originY: 0.58, count: 60, spread: 1.25, includeHearts: true });
  };

  const headlineCopy = (() => {
    if (stage === 'light') {
      if (remainingToLight === digits.length) {
        return `Tap the candles to light them (${remainingToLight} left)`;
      }
      if (remainingToLight === 1) return 'One more! Tap the last candle';
      return `Tap the next candle (${remainingToLight} left)`;
    }
    if (stage === 'blow') {
      return blowing ? 'Keep blowing...' : 'Press & hold the cake to blow out the candles';
    }
    if (stage === 'cut') return 'Wish locked in! Now tap the cake to cut a slice';
    return 'The first slice... pure happiness';
  })();

  const ringRadius = 154;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - blowProgress / 100);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="relative w-full min-h-[100dvh] bg-scene-cake flex flex-col items-center justify-center px-4 sm:px-6 text-center text-white overflow-x-clip select-none"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.25rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Twinkling twilight stars */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#fff3d6] animate-twinkle"
            style={
              {
                left: st.left,
                top: st.top,
                width: `${st.size}px`,
                height: `${st.size}px`,
                '--twinkle-delay': st.delay,
                '--twinkle-duration': st.dur,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Heading */}
      <div className="relative z-10 max-w-xl mb-4 sm:mb-6 px-1">
        <h2 className="font-serif text-[1.75rem] sm:text-4xl font-semibold text-white mb-2 sm:mb-2.5">
          First things first
        </h2>
        <AnimatePresence mode="wait">
          <motion.p
            key={headlineCopy}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="text-sm sm:text-base text-[#f7d8b5]"
          >
            {headlineCopy}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Interactive Chocolate Layer Cake */}
      <div
        onPointerDown={stage === 'blow' ? startBlowHold : undefined}
        onPointerUp={stage === 'blow' ? stopBlowHold : undefined}
        onPointerLeave={stage === 'blow' ? stopBlowHold : undefined}
        onPointerCancel={stage === 'blow' ? stopBlowHold : undefined}
        onContextMenu={(e) => {
          if (stage === 'blow') e.preventDefault();
        }}
        onClick={stage === 'cut' ? handleCutSlice : undefined}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (stage === 'blow') finishBlow();
            else if (stage === 'cut') handleCutSlice();
          }
        }}
        role={stage === 'blow' || stage === 'cut' ? 'button' : undefined}
        tabIndex={stage === 'blow' || stage === 'cut' ? 0 : undefined}
        aria-label={
          stage === 'blow'
            ? 'Press and hold to blow out the candles'
            : stage === 'cut'
              ? 'Tap the cake to cut a slice'
              : 'Interactive birthday cake'
        }
        className={`relative z-10 w-full max-w-[330px] sm:max-w-[385px] aspect-[360/305] flex items-center justify-center [-webkit-touch-callout:none] ${
          stage === 'blow'
            ? 'cursor-pointer touch-none'
            : stage === 'cut'
              ? 'cursor-pointer touch-manipulation'
              : ''
        }`}
      >
        {/* Dynamic warm ambient halo driven by lit candles */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: anyLit ? (blowing ? 0.24 : 0.8) : 0.14,
            scale: anyLit ? 1.12 : 0.92,
          }}
          transition={{ duration: 0.45 }}
          className="absolute top-4 w-64 h-64 rounded-full bg-[#f5b841]/32 blur-[68px] pointer-events-none"
        />

        {/* Circular hold progress ring while blowing */}
        <AnimatePresence>
          {stage === 'blow' && (
            <svg
              viewBox="0 0 340 340"
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="170"
                cy="170"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="4"
              />
              <circle
                cx="170"
                cy="170"
                r={ringRadius}
                fill="none"
                stroke="#f5c465"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
          )}
        </AnimatePresence>

        <svg viewBox="0 0 360 300" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="cakePlate" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d4bfaa" />
              <stop offset="50%" stopColor="#fff9f2" />
              <stop offset="100%" stopColor="#cab29c" />
            </linearGradient>
            <linearGradient id="chocoBody" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#663d2b" />
              <stop offset="100%" stopColor="#311a11" />
            </linearGradient>
            <linearGradient id="ganacheTop" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={anyLit ? '#a46b4c' : '#85533c'} />
              <stop offset="100%" stopColor="#4f2c1e" />
            </linearGradient>
            <linearGradient id="candleGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff2c4" />
              <stop offset="55%" stopColor="#f5be4f" />
              <stop offset="100%" stopColor="#d18422" />
            </linearGradient>
            <radialGradient id="berryRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff8ca0" />
              <stop offset="55%" stopColor="#d92b4c" />
              <stop offset="100%" stopColor="#8c1229" />
            </radialGradient>
          </defs>

          {/* Drop shadow */}
          <ellipse cx="180" cy="258" rx="128" ry="18" fill="rgba(0,0,0,0.48)" />

          {/* Ceramic pedestal plate */}
          <ellipse cx="180" cy="245" rx="126" ry="20" fill="url(#cakePlate)" />
          <ellipse
            cx="180"
            cy="243"
            rx="110"
            ry="14"
            fill={anyLit ? 'rgba(255,220,150,0.28)' : 'rgba(220,200,180,0.3)'}
          />

          {/* Cake main body */}
          <g>
            <path
              d="M84 156 L84 228 A96 22 0 0 0 276 228 L276 156 Z"
              fill="url(#chocoBody)"
            />
            {/* Cream filling stripe */}
            <path
              d="M84 192 A96 21 0 0 0 276 192 L276 202 A96 21 0 0 1 84 202 Z"
              fill="#f9ebd8"
            />
            {/* Dark interior cavity when sliced */}
            {stage === 'done' && (
              <path
                d="M182 158 L266 184 L266 232 L182 212 Z"
                fill="#1d0f09"
                opacity="0.92"
              />
            )}
            {/* Top glossy chocolate surface */}
            <ellipse cx="180" cy="156" rx="96" ry="22" fill="url(#ganacheTop)" />

            {/* Chocolate ganache drips */}
            <path
              d="M86 158 C92 179, 108 176, 114 162 C122 185, 140 186, 146 164 C156 191, 174 188, 182 166 C192 185, 212 188, 222 166 C234 183, 248 180, 258 164 C264 176, 274 174, 276 158"
              fill="#3c2116"
            />

            {/* Piped buttercream & glossy berry accents */}
            {[102, 130, 232, 256].map((px) => (
              <g key={px}>
                <circle cx={px} cy="155" r="5" fill="#fff2de" />
                <circle cx={px} cy="150" r="3.4" fill="url(#berryRed)" />
                <circle cx={px - 1} cy="148.8" r="1" fill="#ffffff" opacity="0.7" />
              </g>
            ))}
          </g>

          {/* Subtle curved cut guide glint during "cut" stage */}
          {stage === 'cut' && (
            <motion.line
              x1="184"
              y1="158"
              x2="266"
              y2="184"
              stroke="#ffe6ad"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.3, repeat: Infinity }}
            />
          )}

          {/* Animated cut slice sliding out */}
          <AnimatePresence>
            {stage === 'done' && (
              <motion.g
                initial={{ x: -34, y: -6, opacity: 0 }}
                animate={{ x: 28, y: 12, opacity: 1 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              >
                <polygon points="188,162 268,186 244,200" fill="#925e45" />
                <polygon points="188,162 244,200 244,242 188,204" fill="#522f20" />
                <polygon points="188,182 244,220 244,228 188,190" fill="#faecd9" />
                <polygon points="244,200 268,186 268,228 244,242" fill="#3a2015" />
                <circle cx="232" cy="184" r="3.2" fill="#ffd98a" />
              </motion.g>
            )}
          </AnimatePresence>

          {/* Numbered Age Candles */}
          {digits.map((digit, i) => {
            const total = digits.length;
            const spread = total === 1 ? 0 : total === 2 ? 42 : 34;
            const cx = 180 + (i - (total - 1) / 2) * spread;
            const isLit = lit[i];

            return (
              <g
                key={`${digit}-${i}`}
                onClick={(e) => {
                  if (stage === 'light') {
                    e.stopPropagation();
                    lightCandle(i);
                  }
                }}
                style={{ cursor: stage === 'light' && !isLit ? 'pointer' : 'default' }}
              >
                <rect x={cx - 26} y={54} width={52} height={106} fill="transparent" />
                <rect x={cx - 3.5} y={132} width={7} height={24} rx="3" fill="#fff3d6" />

                <text
                  x={cx}
                  y={132}
                  textAnchor="middle"
                  fill="url(#candleGold)"
                  fontFamily="Fraunces, Georgia, serif"
                  fontSize="46"
                  fontWeight="700"
                  style={{
                    filter: isLit
                      ? 'drop-shadow(0 0 14px rgba(245,184,65,0.75))'
                      : 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))',
                  }}
                >
                  {digit}
                </text>

                <line x1={cx} y1={96} x2={cx} y2={88} stroke="#2a1a14" strokeWidth="2.5" strokeLinecap="round" />

                {stage === 'light' && !isLit && (
                  <motion.circle
                    cx={cx}
                    cy={84}
                    r="11.5"
                    fill="none"
                    stroke="#f5c465"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    animate={{ opacity: [0.35, 0.95, 0.35], scale: [0.9, 1.15, 0.9] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}

                {isLit && (
                  <g
                    className="animate-flame"
                    style={{
                      transformOrigin: `${cx}px 88px`,
                      transform: blowing ? 'rotate(20deg) scale(0.7, 0.55)' : undefined,
                    }}
                  >
                    <circle cx={cx} cy={76} r="22" fill="#f5b841" opacity="0.2" />
                    <path
                      d={`M${cx} 56 C${cx + 9} 71, ${cx + 8} 86, ${cx} 89 C${cx - 8} 86, ${cx - 9} 71, ${cx} 56 Z`}
                      fill="#ffa62b"
                    />
                    <ellipse cx={cx} cy={79} rx="3.4" ry="6.4" fill="#fff9e2" />
                  </g>
                )}

                {(stage === 'cut' || stage === 'done') && (
                  <circle
                    cx={cx}
                    cy={80}
                    r="5"
                    fill="#dfd4cb"
                    className="animate-smoke"
                    style={{ animationDelay: `${i * 0.14}s` }}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Action Row */}
      <div className="relative z-10 mt-3 sm:mt-4 min-h-[76px] w-full max-w-md flex flex-col items-center justify-center px-2">
        {stage === 'blow' && (
          <button
            type="button"
            onClick={finishBlow}
            className="text-xs sm:text-sm text-[#e2c6aa]/90 hover:text-white underline underline-offset-4 cursor-pointer touch-manipulation py-2.5 px-4"
          >
            Or tap here to blow them out
          </button>
        )}

        {stage === 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center gap-4 sm:gap-5 w-full"
          >
            <p className="font-serif font-bold text-2xl min-[390px]:text-3xl sm:text-4xl text-[#ffd56b] drop-shadow-[0_6px_24px_rgba(245,184,65,0.35)] break-words">
              Happy Birthday, {config.personName}!
            </p>
            <button
              type="button"
              onClick={onNext}
              className="btn-coral w-full max-w-[220px] sm:w-auto sm:max-w-none min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold cursor-pointer touch-manipulation"
            >
              <span>Keep going</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
