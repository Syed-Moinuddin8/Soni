import { motion } from 'framer-motion';
import { useBirthday } from '../../context/BirthdayContext';

interface InvitationSceneProps {
  onUnwrap: () => void;
}

export function InvitationScene({ onUnwrap }: InvitationSceneProps) {
  const { config } = useBirthday();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full min-h-[100dvh] bg-scene-cream flex items-center justify-center px-4 sm:px-5 overflow-x-clip"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Subtle warm ambient light pools */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-12 left-[14%] w-72 h-72 rounded-full bg-[#ffd4c6]/40 blur-[85px] animate-float-gentle"
        />
        <div
          className="absolute bottom-10 right-[12%] w-80 h-80 rounded-full bg-[#ffe6b8]/38 blur-[95px] animate-float-gentle"
          style={{ '--float-delay': '2s' } as React.CSSProperties}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[468px] rounded-[24px] sm:rounded-[28px] bg-white/95 backdrop-blur-sm px-6 py-9 sm:px-12 sm:py-14 text-center shadow-[0_36px_84px_-24px_rgba(116,62,48,0.24)] border border-[#eeded2]"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 sm:mb-5 w-11 h-11 rounded-full bg-[#fff0eb] border border-[#ffd8cd] flex items-center justify-center"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#f05a37] animate-heartbeat">
            <path d="M12 20.6l-1.35-1.22C5.4 14.66 2 11.58 2 7.8 2 4.72 4.42 2.3 7.5 2.3c1.74 0 3.41.81 4.5 2.09C13.09 3.11 14.76 2.3 16.5 2.3 19.58 2.3 22 4.72 22 7.8c0 3.78-3.4 6.86-8.65 11.59L12 20.6z" />
          </svg>
        </div>

        <h1 className="font-serif text-[2.15rem] min-[380px]:text-[2.5rem] sm:text-[2.95rem] font-semibold tracking-tight text-[#d94336] leading-[1.08] mb-4 sm:mb-5 break-words">
          Dear {config.personName},
        </h1>

        <p className="text-[14px] sm:text-base text-[#6c5b55] leading-relaxed max-w-[33ch] mx-auto mb-3.5 sm:mb-4">
          {config.invitationLine}
        </p>

        <p className="font-serif italic text-sm text-[#9c847b] mb-7 sm:mb-9">
          {config.invitationHint}
        </p>

        <button
          type="button"
          onClick={onUnwrap}
          className="btn-coral w-full min-h-[48px] py-3.5 sm:py-4 px-6 sm:px-8 rounded-2xl text-base font-semibold tracking-wide cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f05a37] focus-visible:ring-offset-2"
        >
          {config.invitationButton}
        </button>

        <p className="mt-4 sm:mt-5 text-[11px] text-[#ab958d]">{config.displayDate}</p>
      </motion.div>
    </motion.section>
  );
}
