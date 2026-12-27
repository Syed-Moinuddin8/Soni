import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';
import { playBalloonPop, playCelebrationChord, playSparkChime } from '../../utils/sounds';

interface BalloonSceneProps {
  soundEnabled: boolean;
  onNext: () => void;
}

export function BalloonScene({ soundEnabled, onNext }: BalloonSceneProps) {
  const { config } = useBirthday();
  const [popped, setPopped] = useState<string[]>([]);
  const [hiddenPopped, setHiddenPopped] = useState(false);

  const hiddenBalloon = config.hiddenBalloon;
  const total = config.balloonReasons.length;
  const allMainPopped = popped.length === total;
  const allPopped = allMainPopped && hiddenPopped;

  const handlePop = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (popped.includes(id)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    launchConfetti({
      originX: (rect.left + rect.width / 2) / window.innerWidth,
      originY: (rect.top + rect.height / 2) / window.innerHeight,
      count: 34,
      spread: 1.55,
      includeHearts: true,
    });
    playBalloonPop(soundEnabled);

    setPopped((prev) => {
      const next = [...prev, id];
      if (next.length === total) {
        window.setTimeout(() => {
          playSparkChime(soundEnabled, 780);
        }, 320);
      }
      return next;
    });
  };

  const handlePopHidden = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (hiddenPopped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    playBalloonPop(soundEnabled);
    setHiddenPopped(true);

    launchConfetti({
      originX: ox,
      originY: oy,
      count: 58,
      spread: 1.65,
      includeHearts: true,
    });
    window.setTimeout(() => {
      playCelebrationChord(soundEnabled);
      launchConfetti({ originX: 0.5, originY: 0.38, count: 88, spread: 1.85, includeHearts: true });
    }, 220);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="relative w-full min-h-[100dvh] bg-scene-balloons flex flex-col items-center justify-center px-4 sm:px-5 text-center text-white overflow-x-clip"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Subtle dusk sparkles & warm horizon glow */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {[
          { left: '12%', top: '18%' },
          { left: '84%', top: '22%' },
          { left: '32%', top: '14%' },
          { left: '72%', top: '12%' },
          { left: '20%', top: '42%' },
          { left: '88%', top: '48%' },
        ].map((p, idx) => (
          <span
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full bg-[#ffe8c2]/70 animate-twinkle"
            style={
              {
                left: p.left,
                top: p.top,
                '--twinkle-delay': `${idx * 0.65}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Heading */}
      <div className="relative z-10 max-w-lg mb-5 sm:mb-7 px-1">
        <h2 className="font-serif text-[1.75rem] sm:text-4xl font-semibold text-white mb-1.5 sm:mb-2">
          Pop the balloons
        </h2>
        <AnimatePresence mode="wait">
          <motion.p
            key={allPopped ? 'all-done' : allMainPopped ? 'secret-ready' : 'main'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="text-xs sm:text-sm text-[#f7dfd3]/90"
          >
            {allPopped
              ? 'Every single reason revealed — especially the last one.'
              : allMainPopped
                ? 'Wait... a secret sixth balloon just floated up! ✨'
                : `${total} balloons. Each one holds a reason you\u2019re loved. (${popped.length}/${total})`}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Bouquet of 5 glossy floating balloons + secret 6th golden balloon */}
      <div className="relative z-10 w-full max-w-lg flex items-end justify-center gap-1.5 min-[380px]:gap-2.5 sm:gap-5 min-h-[144px] sm:min-h-[178px] mb-5 sm:mb-7 px-1 sm:px-2">
        {!allMainPopped ? (
          config.balloonReasons.map((b, idx) => {
            const isPopped = popped.includes(b.id);
            const archOffset = Math.abs(idx - 2) * 14;
            const tilt = (idx - 2) * 4;

            return (
              <div
                key={b.id}
                className="relative flex-1 max-w-[3.5rem] sm:max-w-[4rem] flex flex-col items-center justify-end"
                style={{ marginBottom: `${24 - archOffset * 0.85}px` }}
              >
                <AnimatePresence>
                  {!isPopped && (
                    <motion.button
                      type="button"
                      onClick={(e) => handlePop(b.id, e)}
                      aria-label={`Pop balloon ${idx + 1}`}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 1.65, opacity: 0, transition: { duration: 0.16 } }}
                      whileHover={{ scale: 1.12, y: -5 }}
                      whileTap={{ scale: 0.9 }}
                      className="group relative flex flex-col items-center cursor-pointer touch-manipulation focus-visible:outline-none animate-float-gentle"
                      style={
                        {
                          '--float-duration': `${3.8 + idx * 0.45}s`,
                          '--float-delay': `${idx * 0.25}s`,
                        } as React.CSSProperties
                      }
                    >
                      <svg
                        viewBox="0 0 64 90"
                        className="w-10 h-[3.75rem] min-[380px]:w-11 min-[380px]:h-[4.25rem] min-[420px]:w-12 min-[420px]:h-[4.5rem] sm:w-16 sm:h-[5.5rem] overflow-visible drop-shadow-[0_16px_22px_rgba(0,0,0,0.34)]"
                        style={{ transform: `rotate(${tilt}deg)` }}
                      >
                        <defs>
                          <radialGradient id={`bg-${b.id}`} cx="34%" cy="28%" r="72%">
                            <stop offset="0%" stopColor={b.highlight} />
                            <stop offset="52%" stopColor={b.color} />
                            <stop offset="100%" stopColor={b.color} stopOpacity="0.92" />
                          </radialGradient>
                        </defs>
                        <ellipse cx="32" cy="34" rx="25" ry="30" fill={`url(#bg-${b.id})`} />
                        <ellipse
                          cx="22"
                          cy="22"
                          rx="6"
                          ry="10"
                          transform="rotate(-22 22 22)"
                          fill="#ffffff"
                          opacity="0.48"
                        />
                        <circle cx="27" cy="14" r="2.2" fill="#ffffff" opacity="0.65" />
                        <polygon points="28,63 36,63 33,69 31,69" fill={b.color} />
                        {/* Gentle curved ribbon string */}
                        <path
                          d="M32 69 C26 78, 38 86, 31 98"
                          stroke="rgba(255,245,235,0.62)"
                          strokeWidth="1.3"
                          fill="none"
                        />
                      </svg>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        ) : (
          <AnimatePresence>
            {!hiddenPopped && (
              <motion.div
                key="hidden-balloon-slot"
                initial={{ opacity: 0, y: 42, scale: 0.65 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ scale: 1.75, opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center justify-center pt-1 pb-2"
              >
                {/* Warm golden pulsing halo */}
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.92, 1.18, 0.92], opacity: [0.35, 0.7, 0.35] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-2 w-28 h-28 rounded-full bg-[#ffd87a]/35 blur-[32px] pointer-events-none"
                />

                <motion.button
                  type="button"
                  onClick={handlePopHidden}
                  aria-label="Pop the secret sixth balloon"
                  whileHover={{ scale: 1.12, y: -6 }}
                  whileTap={{ scale: 0.9 }}
                  className="relative flex flex-col items-center cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe39f] rounded-full animate-float-gentle"
                  style={
                    {
                      '--float-duration': '3.4s',
                      '--float-delay': '0s',
                    } as React.CSSProperties
                  }
                >
                  <svg
                    viewBox="0 0 74 106"
                    className="w-[4.5rem] h-[6.25rem] sm:w-[5.25rem] sm:h-[7.25rem] overflow-visible drop-shadow-[0_18px_32px_rgba(245,184,65,0.48)]"
                  >
                    <defs>
                      <radialGradient id="bg-hidden-secret" cx="34%" cy="26%" r="74%">
                        <stop offset="0%" stopColor="#fff7d6" />
                        <stop offset="35%" stopColor={hiddenBalloon.highlight} />
                        <stop offset="72%" stopColor={hiddenBalloon.color} />
                        <stop offset="100%" stopColor="#e87970" />
                      </radialGradient>
                    </defs>
                    <ellipse cx="37" cy="39" rx="29" ry="34" fill="url(#bg-hidden-secret)" />
                    <ellipse
                      cx="26"
                      cy="25"
                      rx="7"
                      ry="11"
                      transform="rotate(-22 26 25)"
                      fill="#ffffff"
                      opacity="0.58"
                    />
                    <circle cx="32" cy="15" r="2.6" fill="#ffffff" opacity="0.78" />
                    {/* Subtle heart silhouette inside the secret balloon */}
                    <path
                      d="M37 49 C37 49 27 42 27 35 C27 31 30 29 33 29 C35 29 36.4 30.2 37 31.6 C37.6 30.2 39 29 41 29 C44 29 47 31 47 35 C47 42 37 49 37 49 Z"
                      fill="#ffffff"
                      opacity="0.55"
                    />
                    <polygon points="32,72 42,72 38.5,79 35.5,79" fill="#e87970" />
                    <path
                      d="M37 79 C30 89, 44 97, 36 108"
                      stroke="rgba(255,235,180,0.8)"
                      strokeWidth="1.5"
                      fill="none"
                    />
                  </svg>
                </motion.button>

                <motion.p
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="mt-1 inline-flex items-center gap-1.5 text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#ffe4a3]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Tap the hidden balloon</span>
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* 5 Glassmorphic Reason Reveal Slots + Secret 6th Slot */}
      <div className="relative z-10 w-full max-w-lg space-y-2 sm:space-y-2.5">
        {config.balloonReasons.map((b) => {
          const revealed = popped.includes(b.id);
          return (
            <motion.div
              key={b.id}
              layout
              className={`rounded-xl px-4 py-2.5 sm:px-5 sm:py-3 text-left border transition-all duration-300 ${
                revealed
                  ? 'bg-[#2a1932]/74 border-[#ffd491]/60 shadow-[0_12px_30px_rgba(0,0,0,0.28)]'
                  : 'bg-white/[0.08] border-white/[0.12]'
              }`}
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {revealed ? (
                  <motion.div
                    key="revealed"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <p
                      className="text-[10px] sm:text-[11px] tracking-[0.14em] uppercase font-medium mb-0.5"
                      style={{ color: b.highlight }}
                    >
                      {b.label}
                    </p>
                    <p className="text-[13px] sm:text-[15px] font-medium text-white leading-snug">
                      {b.reason}
                    </p>
                  </motion.div>
                ) : (
                  <motion.p
                    key="locked"
                    className="text-xs text-white/45 tracking-wide py-0.5 sm:py-1"
                  >
                    {b.label} — tap a balloon above
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {/* Revealed 6th Hidden Reason Card */}
        <AnimatePresence>
          {hiddenPopped && (
            <motion.div
              key={hiddenBalloon.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-left border border-[#ffe39f]/80 bg-gradient-to-r from-[#4b233a]/85 via-[#3f1f39]/88 to-[#582e36]/85 shadow-[0_14px_38px_rgba(245,184,65,0.24)]"
              style={{ backdropFilter: 'blur(10px)' }}
            >
              <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase font-semibold text-[#ffe4a3] mb-1">
                <Sparkles className="w-3 h-3" />
                <span>{hiddenBalloon.label}</span>
              </p>
              <p className="font-serif italic text-[14.5px] sm:text-[16.5px] font-medium text-[#fff9ec] leading-snug">
                {hiddenBalloon.reason}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Completion CTA */}
      <div className="relative z-10 mt-6 sm:mt-8 min-h-[74px] w-full max-w-md flex flex-col items-center justify-center">
        <AnimatePresence>
          {allPopped && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center gap-3.5 w-full"
            >
              <p className="font-serif italic text-lg sm:text-xl text-[#ffe3a8]">
                Every one of them is true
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
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
