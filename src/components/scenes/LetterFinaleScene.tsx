import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, RotateCcw, Star, X, Check, Sparkles } from 'lucide-react';
import { useBirthday } from '../../context/BirthdayContext';
import { launchConfetti } from '../../utils/confetti';

interface LetterFinaleSceneProps {
  soundEnabled: boolean;
  onNext: () => void;
  onReplay: () => void;
}

const WISH_KEY = 'birthday_saved_wish_v1';

export function LetterFinaleScene({ onNext, onReplay }: LetterFinaleSceneProps) {
  const { config } = useBirthday();
  const [opened, setOpened] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [showHidden, setShowHidden] = useState(false);
  const [wishText, setWishText] = useState(() => {
    try {
      return window.localStorage.getItem(WISH_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [wishSaved, setWishSaved] = useState(false);

  const fullText = useMemo(() => {
    return [
      config.letterGreeting,
      '',
      ...config.letterParagraphs.flatMap((p) => [p, '']),
      config.letterClosing,
    ].join('\n');
  }, [config.letterGreeting, config.letterParagraphs, config.letterClosing]);

  const fullChars = useMemo(() => Array.from(fullText), [fullText]);

  useEffect(() => {
    if (!opened) {
      setTypedCount(0);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedCount(fullChars.length);
      return;
    }
    if (typedCount >= fullChars.length) return;
    const ch = fullChars[typedCount];
    const step = fullChars.length > 600 ? 3 : 1;
    const delay = ch === '\n' ? 42 : ch === '.' || ch === ',' ? 24 : fullChars.length > 600 ? 18 : 20;
    const t = window.setTimeout(() => setTypedCount((n) => Math.min(fullChars.length, n + step)), delay);
    return () => window.clearTimeout(t);
  }, [opened, typedCount, fullChars]);

  const handleOpenEnvelope = () => {
    setOpened(true);
    launchConfetti({ originX: 0.5, originY: 0.5, count: 66, spread: 1.55, includeHearts: true });
  };

  const handleSaveWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    try {
      window.localStorage.setItem(WISH_KEY, wishText.trim());
    } catch {
      // Ignore
    }
    setWishSaved(true);
    launchConfetti({ originX: 0.5, originY: 0.72, count: 32, spread: 1.1, includeHearts: true });
    window.setTimeout(() => setWishSaved(false), 2600);
  };

  const doneTyping = typedCount >= fullChars.length;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full min-h-[100dvh] bg-scene-letter flex flex-col items-center justify-center px-4 sm:px-5 text-[#2b211f] overflow-x-clip"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Gentle drifting blush hearts around the opened letter */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {opened &&
          [
            { left: '10%', top: '22%', d: 0 },
            { left: '88%', top: '28%', d: 0.7 },
            { left: '14%', top: '76%', d: 1.2 },
            { left: '84%', top: '72%', d: 1.8 },
          ].map((h, idx) => (
            <motion.span
              key={idx}
              style={{ left: h.left, top: h.top }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: [0.3, 0.75, 0.3], y: [0, -14, 0] }}
              transition={{ duration: 4.5 + idx * 0.5, delay: h.d, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute text-[#e47388]"
            >
              <Heart className="w-4 h-4 fill-[#e47388]/60" strokeWidth={1.5} />
            </motion.span>
          ))}
      </div>

      <div className="relative z-10 text-center max-w-lg mb-6 sm:mb-8 px-1">
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#b46d66] mb-1.5 sm:mb-2">
          One Last Note
        </p>
        <h2 className="font-serif text-[1.75rem] sm:text-4xl font-semibold text-[#2b211f] break-words">
          {opened ? `For you, ${config.personName}` : 'Tap the seal to open'}
        </h2>
      </div>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="sealed"
            type="button"
            onClick={handleOpenEnvelope}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, y: -14, transition: { duration: 0.35 } }}
            whileHover={{ y: -6 }}
            aria-label="Open your birthday letter"
            className="group relative z-10 w-full max-w-[340px] sm:max-w-[390px] aspect-[16/11] rounded-2xl paper-cream border border-[#e3cec0] shadow-[0_28px_64px_-18px_rgba(120,62,50,0.28)] overflow-hidden cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a37]"
          >
            <svg
              viewBox="0 0 400 260"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 260 L200 132 L400 260 Z" fill="rgba(232,208,192,0.45)" />
              <path d="M0 0 L200 142 L0 260 Z" fill="rgba(224,198,182,0.28)" />
              <path d="M400 0 L200 142 L400 260 Z" fill="rgba(224,198,182,0.28)" />
              <path
                d="M0 0 L400 0 L200 150 Z"
                fill="rgba(247,232,220,0.96)"
                stroke="rgba(212,178,158,0.65)"
                strokeWidth="1.5"
              />
            </svg>

            <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#ff6a7d] to-[#d93954] shadow-[0_10px_26px_rgba(217,57,84,0.48)] border border-white/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Heart className="w-6 h-6 sm:w-7 sm:h-7 fill-white text-white" strokeWidth={1.5} />
              </div>
              <span className="mt-3 sm:mt-4 font-serif italic text-base sm:text-lg text-[#6c4f49]">
                Open me
              </span>
            </div>
          </motion.button>
        ) : (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl"
          >
            <article className="rounded-[20px] sm:rounded-[24px] paper-cream border border-[#e7d4c6] shadow-[0_28px_70px_-20px_rgba(120,62,50,0.24)] px-5 py-7 sm:px-11 sm:py-12">
              <div className="flex items-center justify-between text-xs text-[#9c7f75] pb-3.5 sm:pb-4 mb-5 sm:mb-6 border-b border-[#eddcd0]">
                <span>{config.displayDate}</span>
                <Heart className="w-4 h-4 fill-[#ee522e] text-[#ee522e]" strokeWidth={1.5} />
              </div>

              <div className="font-serif text-[1.03rem] min-[390px]:text-[1.1rem] sm:text-[1.2rem] leading-[1.7] whitespace-pre-line min-h-[12rem] sm:min-h-[15rem] text-[#352622] break-words">
                {fullChars.slice(0, typedCount).join('')}
                {!doneTyping && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[2px] h-5 bg-[#d93954] ml-0.5 align-middle animate-pulse"
                  />
                )}
              </div>

              {doneTyping && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-5 sm:mt-6 font-serif italic text-lg sm:text-xl text-[#d93954] break-words"
                >
                  — {config.senderName}
                </motion.p>
              )}

              <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-[#eddcd0] flex items-center justify-between text-xs text-[#9c7f75]">
                {!doneTyping ? (
                  <button
                    type="button"
                    onClick={() => setTypedCount(fullChars.length)}
                    className="hover:text-[#2b211f] underline underline-offset-4 cursor-pointer touch-manipulation py-1"
                  >
                    Show full letter
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTypedCount(0)}
                    className="hover:text-[#2b211f] underline underline-offset-4 cursor-pointer touch-manipulation py-1"
                  >
                    Replay typing
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className="hover:text-[#2b211f] cursor-pointer touch-manipulation py-1"
                >
                  Fold back
                </button>
              </div>
            </article>

            {/* Keepsake birthday wish box */}
            <form
              onSubmit={handleSaveWish}
              className="mt-4 sm:mt-5 rounded-2xl bg-white/75 backdrop-blur-sm border border-[#e7d4c6] p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <input
                type="text"
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write a quiet wish for next year..."
                aria-label="Write a wish for next year"
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#e7d4c6] text-base sm:text-sm text-[#2b211f] placeholder:text-[#a89289] focus:outline-none focus:border-[#ee522e]"
              />
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2b211f] hover:bg-[#433330] text-white text-xs font-medium transition-colors cursor-pointer touch-manipulation whitespace-nowrap"
              >
                {wishSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#ffd56b]" />
                    <span>Wish Saved</span>
                  </>
                ) : (
                  <span>Seal Wish</span>
                )}
              </button>
            </form>

            {/* Footer actions */}
            <div className="mt-6 sm:mt-7 flex flex-col items-center gap-3.5">
              <button
                type="button"
                onClick={onNext}
                className="btn-coral w-full max-w-xs sm:w-auto sm:max-w-none min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold cursor-pointer touch-manipulation"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                <span>The Last Click Pleaseeeee</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onReplay}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-white/80 hover:bg-white border border-[#e3cec0] text-xs sm:text-sm font-medium text-[#5c4842] transition-colors cursor-pointer touch-manipulation"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Replay from the start</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHidden(true);
                    launchConfetti({ originX: 0.5, originY: 0.5, count: 40, spread: 1.4, includeHearts: true });
                  }}
                  aria-label="Open hidden star note"
                  title="A quiet star"
                  className="min-w-[42px] min-h-[42px] p-2.5 rounded-full bg-white/80 border border-[#e3cec0] text-[#e5a83b] hover:bg-white hover:scale-105 transition-all cursor-pointer touch-manipulation flex items-center justify-center"
                >
                  <Star className="w-4 h-4 fill-current" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden extra note modal */}
      <AnimatePresence>
        {showHidden && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowHidden(false)}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-5"
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-sm w-full max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#fffaf4] p-6 sm:p-8 text-center shadow-2xl border border-[#ebd7c7]"
            >
              <button
                type="button"
                onClick={() => setShowHidden(false)}
                aria-label="Close secret note"
                className="absolute top-3 right-3 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#9c847b] hover:text-[#2b211f] cursor-pointer touch-manipulation"
              >
                <X className="w-4 h-4" />
              </button>
              <Star className="w-7 h-7 fill-[#f5b841] text-[#f5b841] mx-auto mb-3" />
              <h3 className="font-serif text-2xl font-semibold text-[#2b211f] mb-3">
                {config.hiddenNote.title}
              </h3>
              <p className="text-sm text-[#6c5b55] leading-relaxed mb-4">
                {config.hiddenNote.message}
              </p>
              <p className="font-serif italic text-[#d93954]">
                {config.hiddenNote.signOff}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
