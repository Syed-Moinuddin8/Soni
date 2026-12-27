import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';

interface SplashSceneProps {
  soundEnabled?: boolean;
  onNext: () => void;
}

export function SplashScene({ soundEnabled = true, onNext }: SplashSceneProps) {
  const { config } = useBirthday();
  const [leaving, setLeaving] = useState(false);

  const handleContinue = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (leaving) return;
    setLeaving(true);

    const x =
      e.clientX > 0 ? e.clientX / window.innerWidth : 0.5;
    const y =
      e.clientY > 0 ? e.clientY / window.innerHeight : 0.62;

    launchConfetti({
      originX: x,
      originY: y,
      count: 72,
      spread: 1.55,
      includeHearts: true,
    });
    window.setTimeout(() => {
      launchConfetti({
        originX: 0.3,
        originY: 0.7,
        count: 34,
        spread: 1.1,
        includeHearts: true,
      });
      launchConfetti({
        originX: 0.7,
        originY: 0.7,
        count: 34,
        spread: 1.1,
        includeHearts: true,
      });
    }, 160);

    window.setTimeout(() => {
      onNext();
    }, 860);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55 } }}
      className="relative w-full min-h-[100dvh] bg-scene-splash flex flex-col items-center justify-center px-5 sm:px-6 text-center text-white overflow-x-clip select-none"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Floating subtle light specks */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {[
          { left: '12%', top: '20%', s: 6, d: 0 },
          { left: '24%', top: '76%', s: 5, d: 0.4 },
          { left: '78%', top: '24%', s: 7, d: 0.2 },
          { left: '86%', top: '70%', s: 5, d: 0.6 },
          { left: '52%', top: '16%', s: 4, d: 0.8 },
          { left: '38%', top: '84%', s: 6, d: 0.3 },
          { left: '66%', top: '80%', s: 5, d: 0.5 },
          { left: '18%', top: '52%', s: 4, d: 0.9 },
        ].map((dot, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0.28, 0.95, 0.28], y: [0, -16, 0], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 3.4, delay: dot.d, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full bg-white/85"
            style={{ left: dot.left, top: dot.top, width: dot.s, height: dot.s }}
          />
        ))}
      </div>

      {/* Staggered heartfelt message */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="italic font-semibold text-base sm:text-xl text-white/95 tracking-wide mb-3.5 sm:mb-5"
        >
          {config.splashEyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="font-sans font-bold text-[clamp(2.15rem,9.5vw,4.25rem)] leading-[1.08] tracking-tight text-white mb-2 sm:mb-2.5 drop-shadow-[0_6px_22px_rgba(148,18,52,0.2)]"
        >
          {config.splashTitle}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
          className="font-sans font-semibold text-[clamp(1.85rem,7.8vw,3.75rem)] leading-[1.12] tracking-tight mb-5 sm:mb-6 flex items-center justify-center gap-2 sm:gap-3 flex-wrap"
        >
          <span className="glow-pink-white">{config.splashHighlight}</span>
          <span aria-hidden="true" className="inline-block animate-heartbeat">
            ❤️
          </span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.82, ease: [0.16, 1, 0.3, 1] }}
          className="text-[15px] sm:text-xl font-semibold text-white/95 leading-relaxed max-w-xl mb-7 sm:mb-9 px-1"
        >
          {config.splashSubtitle}
        </motion.p>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 1.08, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          disabled={leaving}
          onClick={handleContinue}
          className="w-full max-w-xs sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-sm border border-white/60 text-[15px] sm:text-lg font-semibold text-[#fff3d6] transition-colors cursor-pointer touch-manipulation shadow-[0_12px_32px_rgba(148,18,52,0.2)] mb-5 sm:mb-6 disabled:opacity-90"
        >
          <span>{config.splashButton}</span>
          <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={2} />
        </motion.button>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 1.3, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif italic text-sm sm:text-lg text-white/95 flex items-center justify-center gap-1.5"
        >
          <span>{config.splashFooter}</span>
          <span aria-hidden="true">💗</span>
        </motion.p>
      </div>
    </motion.section>
  );
}
