import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, RotateCcw, Check } from 'lucide-react';
import { useBirthday } from '../context/BirthdayContext';

interface PersonalizeDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function PersonalizeDrawer({ open, onClose }: PersonalizeDrawerProps) {
  const { config, updateConfig, resetConfig, hasCustomizations } = useBirthday();
  const [name, setName] = useState(config.personName);
  const [age, setAge] = useState(config.age);
  const [sender, setSender] = useState(config.senderName);
  const [dateLabel, setDateLabel] = useState(config.displayDate);
  const [letterText, setLetterText] = useState(config.letterParagraphs.join('\n\n'));
  const [reasons, setReasons] = useState(config.balloonReasons.map((r) => r.reason));
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(config.personName);
    setAge(config.age);
    setSender(config.senderName);
    setDateLabel(config.displayDate);
    setLetterText(config.letterParagraphs.join('\n\n'));
    setReasons(config.balloonReasons.map((r) => r.reason));
  }, [open, config]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Soni';
    const cleanAge = age.replace(/[^0-9]/g, '').slice(0, 3) || '23';
    const paragraphs = letterText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    updateConfig({
      personName: cleanName,
      age: cleanAge,
      senderName: sender.trim() || 'Your forever bestie',
      displayDate: dateLabel.trim() || 'December 28',
      letterGreeting: `Dear ${cleanName},`,
      letterParagraphs: paragraphs.length > 0 ? paragraphs : config.letterParagraphs,
      balloonReasons: config.balloonReasons.map((b, i) => ({
        ...b,
        reason: reasons[i]?.trim() || b.reason,
      })),
    });

    setSavedToast(true);
    window.setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 650);
  };

  const handleReset = () => {
    resetConfig();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex justify-end"
        >
          <motion.form
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="w-full max-w-md h-[100dvh] max-h-[100dvh] bg-[#fffaf4] text-[#2b211f] shadow-2xl border-l border-[#e7d4c6] flex flex-col"
          >
            <div
              className="px-4 sm:px-6 pb-4 border-b border-[#eddcd0] flex items-center justify-between gap-2"
              style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
            >
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold">Personalize Gift</h2>
                <p className="text-xs text-[#8d7973] mt-0.5">
                  Updates every scene instantly and saves in this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close personalization panel"
                className="p-2.5 rounded-full text-[#8d7973] hover:text-[#2b211f] hover:bg-[#f4e6da] cursor-pointer touch-manipulation shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 space-y-5">
              <div className="grid grid-cols-1 min-[360px]:grid-cols-[1fr_5.5rem] gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6c5b55]">
                  Birthday Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] focus:outline-none focus:border-[#ee522e]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6c5b55]">
                  Cake Age
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] tabular-nums focus:outline-none focus:border-[#ee522e]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6c5b55]">
                  Signed By
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] focus:outline-none focus:border-[#ee522e]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6c5b55]">
                  Date Label
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] focus:outline-none focus:border-[#ee522e]"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#6c5b55]">5 Balloon Reasons</p>
                {reasons.map((reason, i) => (
                  <input
                    key={i}
                    type="text"
                    value={reason}
                    onChange={(e) =>
                      setReasons((prev) => prev.map((item, idx) => (idx === i ? e.target.value : item)))
                    }
                    placeholder={`Reason No. ${i + 1}`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] focus:outline-none focus:border-[#ee522e]"
                  />
                ))}
              </div>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6c5b55]">
                Birthday Letter Paragraphs (blank line between paragraphs)
                <textarea
                  rows={6}
                  value={letterText}
                  onChange={(e) => setLetterText(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm text-[#2b211f] leading-relaxed focus:outline-none focus:border-[#ee522e] resize-none"
                />
              </label>
            </div>

            <div
              className="px-4 sm:px-6 pt-4 border-t border-[#eddcd0] bg-[#fbf4eb] flex items-center justify-between gap-3"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
            >
              {hasCustomizations ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-[#8d7973] hover:text-[#d94336] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              ) : (
                <span className="text-xs text-[#9c847b]">Editable anytime</span>
              )}

              <button
                type="submit"
                className="btn-coral inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                {savedToast ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
