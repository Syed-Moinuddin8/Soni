import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, RotateCcw, X } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';
import birthdayPoster from '../../assets/images/birthday-poster.jpg';

interface PosterSceneProps {
  onReplay: () => void;
}

export function PosterScene({ onReplay }: PosterSceneProps) {
  const { config } = useBirthday();
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      launchConfetti({ originX: 0.25, originY: 0.68, count: 48, spread: 1.2, includeHearts: true });
      launchConfetti({ originX: 0.75, originY: 0.68, count: 48, spread: 1.2, includeHearts: true });
    }, 280);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      transition={{ duration: 0.5 }}
      aria-label={`Birthday poster for ${config.personName}`}
      className="relative w-full min-h-[100dvh] bg-scene-polaroid flex flex-col items-center justify-center text-white overflow-x-clip"
      style={{
        paddingTop: 'max(4.5rem, calc(env(safe-area-inset-top) + 3.5rem))',
        paddingBottom: 'max(2.25rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Subtle heading matching PolaroidScene */}
      <div className="relative z-10 text-center px-4 sm:px-6 mb-3 sm:mb-4">
        <h2 className="font-serif text-[1.75rem] sm:text-4xl font-semibold text-white mb-1 sm:mb-1.5">
          One last frame for you
        </h2>
        <p className="text-xs sm:text-sm text-[#e8cfc8]/85 tracking-wide">
          tap the frame to view full screen
        </p>
      </div>

      {/* Fairy-light string + hanging Polaroid collage frame */}
      <div className="relative w-full flex flex-col items-center pt-1 mb-6 sm:mb-7">
        {/* Catenary string with warm twinkling fairy lights */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-[46px] sm:h-[58px] pointer-events-none z-0"
        >
          <path
            d="M0 16 Q360 44 720 18 Q1080 44 1440 16"
            fill="none"
            stroke="rgba(244,215,164,0.62)"
            strokeWidth="1.8"
          />
          {[120, 260, 410, 560, 720, 880, 1030, 1180, 1320].map((cx, i) => {
            const cy =
              cx < 720
                ? 16 + Math.sin((cx / 720) * Math.PI) * 14
                : 16 + Math.sin(((cx - 720) / 720) * Math.PI) * 14;
            return (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy={cy + 3}
                  r="10"
                  fill="#ffe2a3"
                  opacity="0.22"
                  className="animate-twinkle"
                  style={{ '--twinkle-delay': `${i * 0.35}s` } as React.CSSProperties}
                />
                <circle
                  cx={cx}
                  cy={cy + 3}
                  r="3.6"
                  fill="#fff2cc"
                  className="animate-twinkle"
                  style={{ '--twinkle-delay': `${i * 0.35}s` } as React.CSSProperties}
                />
              </g>
            );
          })}
        </svg>

        {/* Hanging Polaroid frame */}
        <motion.figure
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-3 sm:mt-4 w-full max-w-[min(96vw,1080px)] px-0.5 sm:px-0 animate-polaroid-sway group"
          style={
            {
              '--tilt': '-1.1deg',
              '--sway-duration': '6.5s',
              '--sway-delay': '0.2s',
            } as React.CSSProperties
          }
        >
          {/* Wooden clothespin */}
          <div
            aria-hidden="true"
            className="mx-auto -mb-2.5 sm:-mb-3 w-4 h-7 sm:w-5 sm:h-8 rounded-sm bg-gradient-to-b from-[#dcb689] to-[#a67c52] shadow-md border border-[#8e6740]/50 relative z-20"
          />

          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="Enlarge birthday collage poster"
            className="w-full bg-[#fffcf7] p-1.5 sm:p-3 pb-3.5 sm:pb-5 rounded-[4px] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.68)] hover:shadow-[0_34px_70px_-10px_rgba(0,0,0,0.78)] transition-transform duration-300 group-hover:scale-[1.012] cursor-pointer touch-manipulation text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd58a]"
          >
            <div className="relative w-full overflow-hidden rounded-[2px] bg-[#2b1f29]">
              <img
                src={birthdayPoster}
                alt={`Birthday collage poster for ${config.personName}`}
                className="w-full h-auto block object-contain"
              />
            </div>

            <figcaption className="mt-3 sm:mt-4 text-center px-2">
              <p className="font-serif italic text-base sm:text-xl text-[#3a2b28] leading-snug">
                Once again, happiest birthday my lovely bestie
              </p>
              <p className="text-[11px] sm:text-xs text-[#8d7973] mt-0.5">
                {config.displayDate} · For {config.personName}
              </p>
            </figcaption>
          </button>
        </motion.figure>
      </div>

      {/* Action buttons below the frame */}
      <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-5">
        <a
          href={birthdayPoster}
          download={`Happy-Birthday-${config.personName}-Poster.jpg`}
          className="btn-coral w-full max-w-[230px] sm:w-auto sm:max-w-none min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold cursor-pointer touch-manipulation"
        >
          <Download className="w-4 h-4" strokeWidth={2} />
          <span>Save Poster</span>
        </a>

        <button
          type="button"
          onClick={onReplay}
          className="w-full max-w-[230px] sm:w-auto sm:max-w-none min-h-[42px] inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer touch-manipulation"
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
          <span>Replay from the start</span>
        </button>
      </div>

      {/* Full-screen zoom lightbox when frame is tapped */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-5"
            style={{
              paddingTop: 'max(3.5rem, calc(env(safe-area-inset-top) + 2.5rem))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
          >
            <div
              className="fixed z-20 flex items-center gap-2"
              style={{
                top: 'max(0.75rem, env(safe-area-inset-top))',
                right: 'max(0.75rem, env(safe-area-inset-right))',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <a
                href={birthdayPoster}
                download={`Happy-Birthday-${config.personName}-Poster.jpg`}
                aria-label="Download birthday poster"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer touch-manipulation"
              >
                <Download className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                aria-label="Close enlarged poster"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer touch-manipulation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#fffcf7] p-1.5 sm:p-2.5 rounded-[4px] max-w-[min(98vw,1440px)] max-h-[94dvh] flex flex-col shadow-2xl"
            >
              <img
                src={birthdayPoster}
                alt={`Birthday collage poster for ${config.personName}`}
                className="w-full h-full max-h-[88dvh] object-contain rounded-[2px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
