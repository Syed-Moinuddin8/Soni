import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, Upload, X, ChevronLeft, Lock, ArrowRight } from 'lucide-react';
import { useBirthday } from '../context/BirthdayContext';

export interface StoryControlsProps {
  currentStep: number;
  totalSteps: number;
  isDarkScene: boolean;
  soundEnabled: boolean;
  isPlaying: boolean;
  trackLabel: string;
  onJumpTo: (index: number) => void;
  onToggleSound: () => void;
  onUploadSong: (file: File) => void;
  onOpenPersonalize: () => void;
}

const SCENE_LABELS = [
  'Invitation',
  'Heart',
  'Birthday',
  'Heart Tree',
  'Cake',
  'Balloons',
  'Memories',
  'Letter',
  'Poster',
];

const EDIT_PASSWORD = '890428';

export function StoryControls({
  currentStep,
  totalSteps,
  isDarkScene,
  soundEnabled,
  isPlaying,
  trackLabel,
  onJumpTo,
  onToggleSound,
  onUploadSong,
  onOpenPersonalize,
}: StoryControlsProps) {
  const { config } = useBirthday();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const menuWrapRef = useRef<HTMLDivElement | null>(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setShowPasswordPrompt(false);
    setPassword('');
    setPasswordError('');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === EDIT_PASSWORD) {
      closeMenu();
      onOpenPersonalize();
    } else {
      setPasswordError('Incorrect password');
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const inkClass = isDarkScene
    ? 'text-white/85 hover:text-white bg-black/25 border-white/20'
    : 'text-[#6c5b55] hover:text-[#2b211f] bg-white/75 border-[#e3cec0]';

  const dotActive = isDarkScene ? 'bg-[#ffd88c]' : 'bg-[#ee522e]';
  const dotIdle = isDarkScene ? 'bg-white/35 hover:bg-white/65' : 'bg-[#c9b2a4] hover:bg-[#8d6b66]';

  return (
    <div
      className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 flex items-center justify-between gap-2 pointer-events-none"
      style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
    >
      {/* Left back button */}
      <div className="flex-1 min-w-0 flex items-center justify-start pointer-events-auto">
        {currentStep > 0 && (
          <button
            type="button"
            onClick={() => onJumpTo(currentStep - 1)}
            aria-label="Previous scene"
            className={`inline-flex items-center justify-center gap-1 min-w-[36px] min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full border backdrop-blur-md text-xs font-medium transition-colors cursor-pointer touch-manipulation ${inkClass}`}
          >
            <ChevronLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={2} />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}
      </div>

      {/* Center subtle step dots */}
      <nav
        aria-label="Story progress"
        className="shrink-0 flex items-center gap-0.5 sm:gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full backdrop-blur-md pointer-events-auto max-w-[calc(100vw-6.5rem)]"
        style={{
          backgroundColor: isDarkScene ? 'rgba(0,0,0,0.24)' : 'rgba(255,255,255,0.65)',
          border: isDarkScene ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(227,206,192,0.75)',
        }}
      >
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const active = idx === currentStep;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onJumpTo(idx)}
              aria-label={`Go to ${SCENE_LABELS[idx] ?? `scene ${idx + 1}`}`}
              title={SCENE_LABELS[idx]}
              className="flex items-center justify-center py-1.5 px-1 sm:px-1.5 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a37] rounded-full"
            >
              <span
                className={`block h-1.5 sm:h-2 rounded-full transition-all duration-300 ${active ? `w-4 sm:w-6 ${dotActive}` : `w-1.5 sm:w-2 ${dotIdle}`
                  }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Right compact sound + personalize menu */}
      <div
        ref={menuWrapRef}
        className="flex-1 min-w-0 flex items-center justify-end relative pointer-events-auto"
      >
        <button
          type="button"
          onClick={() => {
            if (menuOpen) closeMenu();
            else setMenuOpen(true);
          }}
          aria-label="Sound and personalization settings"
          aria-expanded={menuOpen}
          className={`inline-flex items-center justify-center gap-1.5 min-w-[36px] min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full border backdrop-blur-md text-xs font-medium transition-colors cursor-pointer touch-manipulation ${inkClass}`}
        >
          {soundEnabled && isPlaying ? (
            <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={2} />
          ) : (
            <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={2} />
          )}
          <span className="hidden sm:inline">{soundEnabled && isPlaying ? 'On' : 'Sound'}</span>
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="absolute top-11 right-0 w-[min(16.5rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl bg-[#fffaf4] text-[#2b211f] border border-[#e3cec0] shadow-[0_20px_52px_rgba(40,20,18,0.22)] p-4"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <p className="font-serif text-base font-semibold truncate">{trackLabel}</p>
                  <p className="text-[11px] text-[#8d7973] truncate">{config.music.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close menu"
                  className="p-1.5 text-[#9c847b] hover:text-[#2b211f] cursor-pointer touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#f5e7dc] hover:bg-[#eed9c9] text-xs font-medium text-[#2b211f] transition-colors cursor-pointer touch-manipulation"
                >
                  {soundEnabled && isPlaying ? 'Mute Sound & Music' : 'Turn Sound On'}
                </button>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#dfccc0] hover:border-[#ee522e] text-xs text-[#6c5b55] transition-colors cursor-pointer touch-manipulation"
                >
                  <Upload className="w-3.5 h-3.5 text-[#ee522e]" />
                  <span>Use Your Own Song</span>
                </button>

                <div className="pt-2 border-t border-[#eddcd0]">
                  {!showPasswordPrompt ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordPrompt(true);
                        setPasswordError('');
                      }}
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#2b211f] hover:bg-[#433330] text-xs font-medium text-white transition-colors cursor-pointer touch-manipulation"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Enter Password</span>
                    </button>
                  ) : (
                    <form onSubmit={handlePasswordSubmit} className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="password"
                          inputMode="numeric"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (passwordError) setPasswordError('');
                          }}
                          placeholder="Enter password"
                          aria-label="Enter password to edit"
                          autoFocus
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#dfccc0] bg-white text-base sm:text-sm text-[#2b211f] focus:outline-none focus:border-[#ee522e]"
                        />
                        <button
                          type="submit"
                          aria-label="Unlock editing"
                          className="shrink-0 min-w-[40px] min-h-[40px] rounded-xl bg-[#2b211f] hover:bg-[#433330] text-white inline-flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                      {passwordError && (
                        <p className="text-[11px] text-[#d94336] font-medium pl-1">
                          {passwordError}
                        </p>
                      )}
                    </form>
                  )}
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      onUploadSong(f);
                      closeMenu();
                    }
                  }}
                  className="hidden"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
