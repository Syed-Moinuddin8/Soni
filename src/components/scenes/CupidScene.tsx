import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';
import { playArrowWhoosh, playCelebrationChord } from '../../utils/sounds';

interface CupidSceneProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

export function CupidScene({ soundEnabled, onComplete }: CupidSceneProps) {
  const { config } = useBirthday();
  const [phase, setPhase] = useState<'ready' | 'aiming' | 'flying' | 'hit'>('ready');

  const fireArrow = () => {
    if (phase !== 'ready') return;
    setPhase('aiming');

    window.setTimeout(() => {
      setPhase('flying');
      playArrowWhoosh(soundEnabled);
    }, 220);

    window.setTimeout(() => {
      setPhase('hit');
      playCelebrationChord(soundEnabled);
      launchConfetti({
        originX: 0.5,
        originY: 0.46,
        count: 78,
        spread: 1.75,
        includeHearts: true,
      });
    }, 510);

    window.setTimeout(() => {
      onComplete();
    }, 1180);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      onClick={fireArrow}
      className="relative w-full min-h-[100dvh] bg-scene-cupid flex flex-col items-center justify-center px-5 sm:px-6 overflow-hidden cursor-pointer select-none touch-manipulation"
      style={{
        paddingTop: 'max(4.5rem, calc(env(safe-area-inset-top) + 3.5rem))',
        paddingBottom: 'max(7rem, calc(env(safe-area-inset-bottom) + 6rem))',
      }}
    >
      {/* Floating blush bokeh background accents */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {[
          { left: '16%', top: '24%', size: 180, color: 'rgba(255, 198, 206, 0.35)' },
          { left: '72%', top: '18%', size: 220, color: 'rgba(255, 224, 196, 0.35)' },
          { left: '66%', top: '70%', size: 190, color: 'rgba(255, 182, 196, 0.32)' },
        ].map((b, idx) => (
          <div
            key={idx}
            className="absolute rounded-full blur-[65px] animate-float-gentle"
            style={
              {
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                background: b.color,
                '--float-duration': `${6 + idx * 1.4}s`,
                '--float-delay': `${idx * 0.6}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle coral-pink radial bloom wash on hit */}
      <AnimatePresence>
        {phase === 'hit' && (
          <motion.div
            initial={{ scale: 0, opacity: 0.96 }}
            animate={{ scale: 32, opacity: 1 }}
            transition={{ duration: 0.72, ease: [0.4, 0, 0.2, 1] }}
            className="fixed left-1/2 top-[46%] w-24 h-24 -ml-12 -mt-12 rounded-full bg-gradient-to-br from-[#ff7a99] via-[#ff5478] to-[#f0385e] z-30 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Whisper caption */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: phase === 'hit' ? 0 : 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="font-serif italic text-xl min-[400px]:text-2xl sm:text-[1.75rem] text-[#8d6864] mb-6 sm:mb-10 text-center z-10 max-w-[18ch] sm:max-w-none leading-snug"
      >
        {config.cupidCaption}
      </motion.p>

      {/* Glossy 3D floating heart with subtle ripple aura */}
      <motion.div
        animate={
          phase === 'hit'
            ? { scale: [1, 1.36, 0], rotate: [0, 7, -5], opacity: [1, 1, 0] }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex items-center justify-center"
      >
        {/* Soft expanding ripple rings */}
        {phase === 'ready' && (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.48], opacity: [0.45, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-36 h-36 rounded-full border border-[#ff6b8b]/45"
            />
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.7], opacity: [0.3, 0] }}
              transition={{ duration: 2.8, delay: 1.0, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-36 h-36 rounded-full border border-[#ffb1c2]/55"
            />
          </>
        )}

        <div
          aria-hidden="true"
          className="absolute w-48 h-48 rounded-full bg-[#ff6c8a]/32 blur-[50px]"
        />

        <motion.svg
          viewBox="0 0 220 200"
          className="w-36 h-32 min-[400px]:w-44 min-[400px]:h-40 sm:w-52 sm:h-48 drop-shadow-[0_28px_46px_rgba(224,62,102,0.42)] animate-heartbeat"
          aria-label="Glowing pink heart"
        >
          <defs>
            <radialGradient id="heart3d" cx="34%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#ffd1dc" />
              <stop offset="28%" stopColor="#ff7396" />
              <stop offset="70%" stopColor="#e82b5a" />
              <stop offset="100%" stopColor="#a6123d" />
            </radialGradient>
            <radialGradient id="heartRim" cx="72%" cy="80%" r="48%">
              <stop offset="0%" stopColor="#ffccd8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffccd8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heartSpecular" cx="34%" cy="26%" r="36%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M110 182 C110 182 18 122 18 62 C18 30 43 12 71 12 C89 12 103 22 110 36 C117 22 131 12 149 12 C177 12 202 30 202 62 C202 122 110 182 110 182 Z"
            fill="url(#heart3d)"
          />
          <path
            d="M110 182 C110 182 18 122 18 62 C18 30 43 12 71 12 C89 12 103 22 110 36 C117 22 131 12 149 12 C177 12 202 30 202 62 C202 122 110 182 110 182 Z"
            fill="url(#heartRim)"
          />
          <ellipse cx="68" cy="50" rx="23" ry="13" transform="rotate(-28 68 50)" fill="url(#heartSpecular)" />
          <circle cx="90" cy="40" r="4.5" fill="#ffffff" opacity="0.65" />
        </motion.svg>
      </motion.div>

      {/* Bottom-left illustrated wooden cupid bow */}
      <motion.div
        initial={{ opacity: 0, x: -24, y: 24 }}
        animate={{ opacity: phase === 'hit' ? 0 : 1, x: 0, y: 0 }}
        transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="absolute bottom-[13%] left-[3%] sm:bottom-[10%] sm:left-[14%] z-20 pointer-events-none"
      >
        <svg
          viewBox="0 0 180 180"
          className="w-24 h-24 min-[400px]:w-28 min-[400px]:h-28 sm:w-44 sm:h-44 -rotate-[32deg] drop-shadow-[0_16px_26px_rgba(104,58,42,0.22)]"
          aria-hidden="true"
        >
          {/* Bowstring */}
          <motion.path
            d={phase === 'aiming' ? 'M42 26 Q14 90 42 154' : 'M42 26 Q56 90 42 154'}
            stroke="#c4ab95"
            strokeWidth="2.5"
            fill="none"
            animate={{
              d: phase === 'aiming' ? 'M42 26 Q14 90 42 154' : 'M42 26 Q54 90 42 154',
            }}
            transition={{ duration: 0.18 }}
          />
          {/* Decorative wooden limb nocks */}
          <circle cx="42" cy="24" r="5" fill="#f0b84e" />
          <circle cx="42" cy="156" r="5" fill="#f0b84e" />
          {/* Wooden bow body */}
          <path
            d="M42 24 C104 36, 120 68, 120 90 C120 112, 104 144, 42 156"
            fill="none"
            stroke="#8f4f2f"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Warm wood highlight */}
          <path
            d="M46 28 C100 40, 114 70, 114 90 C114 110, 100 140, 46 152"
            fill="none"
            stroke="#de9b6c"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Gold grip wrap */}
          <rect x="112" y="77" width="16" height="26" rx="5" fill="#f0b84e" stroke="#b97d22" strokeWidth="1.2" />
          <line x1="112" y1="86" x2="128" y2="86" stroke="#b97d22" strokeWidth="1" opacity="0.55" />
          <line x1="112" y1="94" x2="128" y2="94" stroke="#b97d22" strokeWidth="1" opacity="0.55" />
        </svg>
      </motion.div>

      {/* Golden spark trail when arrow launches */}
      <AnimatePresence>
        {phase === 'flying' && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.9, scaleX: 0.2, left: '14%', bottom: '20%' }}
            animate={{ opacity: 0, scaleX: 1, left: '34%', bottom: '36%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: 'easeOut' }}
            className="absolute w-48 h-1 rounded-full bg-gradient-to-r from-transparent via-[#ffd27a] to-white -rotate-[32deg] z-10 pointer-events-none blur-[1px]"
          />
        )}
      </AnimatePresence>

      {/* Flying golden arrow */}
      <motion.div
        aria-hidden="true"
        initial={{ left: '12%', bottom: '18%', opacity: 1, scale: 1 }}
        animate={
          phase === 'aiming'
            ? { left: '9.5%', bottom: '15.5%', opacity: 1, scale: 1 }
            : phase === 'flying'
              ? { left: '48%', bottom: '50%', opacity: 1, scale: 1.06 }
              : phase === 'hit'
                ? { left: '50%', bottom: '52%', opacity: 0, scale: 0.6 }
                : { left: '12%', bottom: '18%', opacity: 1, scale: 1 }
        }
        transition={
          phase === 'flying'
            ? { duration: 0.26, ease: [0.3, 0, 0.85, 1] }
            : { duration: 0.18 }
        }
        className="absolute z-20 pointer-events-none"
      >
        <svg viewBox="0 0 128 36" className="w-20 min-[400px]:w-24 sm:w-32 h-8 sm:h-9 -rotate-[32deg] -ml-4 sm:-ml-6 drop-shadow-[0_6px_12px_rgba(140,72,42,0.25)]">
          <line x1="12" y1="18" x2="106" y2="18" stroke="#7d4324" strokeWidth="3.8" strokeLinecap="round" />
          {/* Fletching feathers */}
          <path d="M18 18 L4 8 L12 18 L4 28 Z" fill="#f45d78" />
          <path d="M28 18 L16 9 L23 18 L16 27 Z" fill="#ffd28a" />
          {/* Golden heart arrowhead */}
          <path d="M122 18 L98 7 L104 18 L98 29 Z" fill="#f2b844" stroke="#b97d22" strokeWidth="0.8" />
        </svg>
      </motion.div>

      {/* Subtle tap prompt */}
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          fireArrow();
        }}
        animate={{ opacity: phase === 'ready' ? [0.65, 1, 0.65] : 0 }}
        transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ bottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
        className="absolute left-1/2 -translate-x-1/2 text-[11px] sm:text-sm tracking-[0.12em] sm:tracking-[0.16em] uppercase text-[#9c6962] hover:text-[#683e38] whitespace-nowrap cursor-pointer touch-manipulation px-4 sm:px-5 py-2.5 rounded-full bg-white/55 backdrop-blur-xs border border-white/65 max-w-[calc(100vw-2rem)]"
      >
        Tap to shoot the arrow
      </motion.button>
    </motion.section>
  );
}
