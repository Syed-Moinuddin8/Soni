import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X, Plus, Upload, Trash2 } from 'lucide-react';
import { PhotoFilter, PhotoMemory } from '../../data/birthdayConfig';
import { useBirthday } from '../../context/BirthdayContext';
import { SafeImage } from '../SafeImage';

interface PolaroidSceneProps {
  onNext: () => void;
}

const TILTS = [-4.2, 2.8, -2.2, 3.6, -3.1, 2.4];

const FILTER_OPTIONS: { id: PhotoFilter; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'cinematic', label: 'Warm Cinematic' },
];

export function PolaroidScene({ onNext }: PolaroidSceneProps) {
  const { config, updateConfig } = useBirthday();
  const photos = config.photos;
  const activeGalleryFilter: PhotoFilter = config.photoFilter ?? 'original';

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newSrc, setNewSrc] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; scrollLeft: number; moved: boolean } | null>(null);
  const touchSwipeRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null);
      if (e.key === 'ArrowRight') setSelectedIdx((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft')
        setSelectedIdx((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIdx, photos.length]);

  const scrollStrip = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  // Mouse drag-to-scroll on desktop
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !scrollRef.current) return;
    dragStartRef.current = {
      x: e.clientX,
      scrollLeft: scrollRef.current.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !scrollRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) dragStartRef.current.moved = true;
    scrollRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    setIsDragging(false);
    window.setTimeout(() => {
      dragStartRef.current = null;
    }, 30);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setNewSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrc.trim()) return;
    const created: PhotoMemory = {
      id: `mem-${Date.now()}`,
      src: newSrc.trim(),
      caption: newCaption.trim() || 'Another favorite moment',
      date: newDate.trim() || 'Memory',
      location: 'Together',
      alt: newCaption.trim() || 'Uploaded memory photo',
    };
    updateConfig({ photos: [...photos, created] });
    setNewCaption('');
    setNewDate('');
    setNewSrc('');
    setAdding(false);
  };

  const handleRemove = (id: string) => {
    updateConfig({ photos: photos.filter((p) => p.id !== id) });
    setSelectedIdx(null);
  };

  const handleSetGalleryFilter = (filter: PhotoFilter) => {
    // Switching gallery preset clears per-photo overrides so the chosen look previews cleanly on all cards
    updateConfig({
      photoFilter: filter,
      photos: photos.map((p) => ({ ...p, filter: undefined })),
    });
  };

  const handleSetPhotoFilter = (id: string, filter: PhotoFilter) => {
    updateConfig({
      photos: photos.map((p) => (p.id === id ? { ...p, filter } : p)),
    });
  };

  const resolveFilter = (photo: PhotoMemory): PhotoFilter =>
    photo.filter ?? activeGalleryFilter;

  const activePhoto = selectedIdx !== null ? photos[selectedIdx] : null;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      className="relative w-full min-h-[100dvh] bg-scene-polaroid flex flex-col items-center justify-center text-white overflow-x-clip"
      style={{
        paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top) + 3.75rem))',
        paddingBottom: 'max(2.25rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Header */}
      <div className="relative z-10 text-center px-4 sm:px-6 mb-4 sm:mb-5 w-full">
        <h2 className="font-serif text-[1.75rem] sm:text-4xl font-semibold text-white mb-1.5 sm:mb-2">
          A walk down memory lane
        </h2>
        <p className="text-xs sm:text-sm text-[#e8cfc8]/85 tracking-wide mb-4 sm:mb-5">
          swipe, drag, or tap any photo
        </p>

        {/* Segmented film filter control */}
        <div
          role="group"
          aria-label="Photo filter style"
          className="inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-full bg-black/30 backdrop-blur-md border border-white/15 max-w-full"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeGalleryFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSetGalleryFilter(opt.id)}
                className={`px-2.5 min-[380px]:px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd58a] ${
                  isActive
                    ? 'bg-[#fffaf4] text-[#2b211f] shadow-sm'
                    : 'text-[#f2dfd6]/85 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Polaroid Clothesline with catenary curve */}
      <div className="relative w-full mt-4 mb-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-[54px] pointer-events-none z-0"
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

        {/* Scrollable & draggable Polaroid strip */}
        <div
          ref={scrollRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className={`no-scrollbar overscroll-x-contain flex items-start gap-6 sm:gap-9 overflow-x-auto px-[13vw] sm:px-16 pt-7 pb-10 sm:pb-12 snap-x snap-mandatory select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {photos.map((photo, idx) => {
            const tilt = TILTS[idx % TILTS.length];
            const hangOffset = idx % 2 === 0 ? 4 : 16;
            return (
              <motion.figure
                key={photo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx, 6) * 0.06, duration: 0.55 }}
                className="relative shrink-0 snap-center animate-polaroid-sway group"
                style={
                  {
                    marginTop: `${hangOffset}px`,
                    '--tilt': `${tilt}deg`,
                    '--sway-duration': `${5.5 + (idx % 3) * 1.1}s`,
                    '--sway-delay': `${idx * 0.4}s`,
                  } as React.CSSProperties
                }
              >
                {/* Wooden clothespin */}
                <div
                  aria-hidden="true"
                  className="mx-auto -mb-2.5 w-4 h-7 rounded-sm bg-gradient-to-b from-[#dcb689] to-[#a67c52] shadow-md border border-[#8e6740]/50 relative z-20"
                />

                <button
                  type="button"
                  onClick={() => {
                    if (dragStartRef.current?.moved) return;
                    setSelectedIdx(idx);
                  }}
                  className="relative w-[min(74vw,244px)] sm:w-[254px] bg-[#fffcf7] p-2.5 sm:p-3 pb-4 sm:pb-5 rounded-[4px] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.62)] hover:shadow-[0_32px_62px_-10px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-[1.045] cursor-pointer touch-manipulation text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd58a]"
                >
                  <div className="relative w-full aspect-[4/4.6] overflow-hidden bg-[#2b1f29] rounded-[2px]">
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      fallbackTitle={photo.caption}
                      className={`w-full h-full object-cover pointer-events-none transition-[filter,opacity] duration-500 photo-filter-${resolveFilter(photo)}`}
                    />
                    {resolveFilter(photo) === 'vintage' && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none photo-overlay-vintage"
                      />
                    )}
                    {resolveFilter(photo) === 'cinematic' && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none photo-overlay-cinematic"
                      />
                    )}
                  </div>
                  <figcaption className="mt-3.5 text-center">
                    <p className="font-serif italic text-[15px] text-[#3a2b28] leading-snug">
                      {photo.caption}
                    </p>
                    <p className="text-[11px] text-[#8d7973] mt-0.5">{photo.date}</p>
                  </figcaption>
                </button>
              </motion.figure>
            );
          })}
        </div>

        {/* Desktop scroll arrows */}
        <button
          type="button"
          onClick={() => scrollStrip(-1)}
          aria-label="Scroll memories left"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 border border-white/20 items-center justify-center text-white cursor-pointer z-20"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollStrip(1)}
          aria-label="Scroll memories right"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 border border-white/20 items-center justify-center text-white cursor-pointer z-20"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-5">
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="w-full max-w-[240px] sm:w-auto sm:max-w-none min-h-[42px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer touch-manipulation"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Add a Photo</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="btn-coral w-full max-w-[240px] sm:w-auto sm:max-w-none min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold cursor-pointer touch-manipulation"
        >
          <span>One last note</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* Add Photo Modal */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAdding(false)}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAdd}
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#fffaf4] text-[#2b211f] p-5 sm:p-7 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold">Add a Polaroid</h3>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  aria-label="Close"
                  className="p-2 text-[#8d7973] hover:text-[#2b211f] cursor-pointer touch-manipulation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full min-h-[48px] py-3 rounded-xl border border-dashed border-[#c9b2a4] bg-[#f7ede4] text-sm text-[#6c5b55] hover:border-[#ee522e] flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
              >
                <Upload className="w-4 h-4 text-[#ee522e]" />
                <span>{newSrc ? 'Photo selected!' : 'Choose Photo from Device'}</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />

              <input
                type="text"
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                placeholder="Caption (e.g. Best afternoon ever)"
                className="w-full px-4 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm focus:outline-none focus:border-[#ee522e]"
              />
              <input
                type="text"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                placeholder="Date or season (e.g. Summer 2026)"
                className="w-full px-4 py-2.5 rounded-xl border border-[#dfd0c4] bg-white text-base sm:text-sm focus:outline-none focus:border-[#ee522e]"
              />

              <button
                type="submit"
                disabled={!newSrc}
                className="btn-coral w-full min-h-[46px] py-3 rounded-xl text-sm font-semibold disabled:opacity-45 cursor-pointer touch-manipulation"
              >
                Hang on the line
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Lightbox */}
      <AnimatePresence>
        {activePhoto && selectedIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-5"
            style={{
              paddingTop: 'max(3.75rem, calc(env(safe-area-inset-top) + 2.5rem))',
              paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="Close photo"
              className="fixed z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer touch-manipulation"
              style={{
                top: 'max(0.75rem, env(safe-area-inset-top))',
                right: 'max(0.75rem, env(safe-area-inset-right))',
              }}
            >
              <X className="w-5 h-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length);
                  }}
                  aria-label="Previous photo"
                  className="hidden sm:flex fixed left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/12 hover:bg-white/24 items-center justify-center text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx((selectedIdx + 1) % photos.length);
                  }}
                  aria-label="Next photo"
                  className="hidden sm:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/12 hover:bg-white/24 items-center justify-center text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                touchSwipeRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchSwipeRef.current === null || photos.length <= 1) return;
                const endX = e.changedTouches[0]?.clientX ?? touchSwipeRef.current;
                const dx = endX - touchSwipeRef.current;
                touchSwipeRef.current = null;
                if (Math.abs(dx) > 48) {
                  setSelectedIdx((i) => {
                    if (i === null) return null;
                    return dx < 0 ? (i + 1) % photos.length : (i - 1 + photos.length) % photos.length;
                  });
                }
              }}
              className="bg-[#fffcf7] p-3 pb-5 sm:p-4 sm:pb-6 rounded-md max-w-lg w-full max-h-[calc(100dvh-7.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto shadow-2xl text-[#2b211f]"
            >
              <div className="relative max-h-[48dvh] sm:max-h-[60vh] overflow-hidden rounded-sm">
                <SafeImage
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fallbackTitle={activePhoto.caption}
                  className={`w-full h-full max-h-[48dvh] sm:max-h-[60vh] object-contain mx-auto transition-[filter,opacity] duration-500 photo-filter-${resolveFilter(activePhoto)}`}
                />
                {resolveFilter(activePhoto) === 'vintage' && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none photo-overlay-vintage"
                  />
                )}
                {resolveFilter(activePhoto) === 'cinematic' && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none photo-overlay-cinematic"
                  />
                )}
              </div>

              <div className="mt-3.5 sm:mt-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-serif italic text-lg sm:text-xl leading-snug break-words">
                      {activePhoto.caption}
                    </p>
                    <p className="text-xs text-[#8d7973] mt-0.5 tabular-nums">
                      {activePhoto.date} · {selectedIdx + 1} / {photos.length}
                    </p>
                  </div>
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemove(activePhoto.id)}
                      aria-label="Remove photo"
                      className="p-2 text-[#a88f86] hover:text-[#d94336] cursor-pointer touch-manipulation shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Per-photo filter toggle */}
                <div
                  role="group"
                  aria-label="Filter for this photo"
                  className="pt-3 border-t border-[#eddcd0] flex flex-wrap items-center justify-center sm:justify-between gap-2"
                >
                  <span className="text-[11px] text-[#8d7973]">This photo</span>
                  <div className="inline-flex items-center gap-0.5 sm:gap-1 p-0.5 rounded-full bg-[#f4e7dc] max-w-full">
                    {FILTER_OPTIONS.map((opt) => {
                      const active = resolveFilter(activePhoto) === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSetPhotoFilter(activePhoto.id, opt.id)}
                          className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer touch-manipulation ${
                            active
                              ? 'bg-[#2b211f] text-white'
                              : 'text-[#6c5b55] hover:text-[#2b211f]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mobile unobstructed prev / next controls */}
            {photos.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex sm:hidden items-center justify-center gap-6 mt-3.5"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length)}
                  aria-label="Previous photo"
                  className="w-11 h-11 rounded-full bg-white/15 active:bg-white/30 flex items-center justify-center text-white cursor-pointer touch-manipulation"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs text-white/75 tabular-nums">
                  {selectedIdx + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((selectedIdx + 1) % photos.length)}
                  aria-label="Next photo"
                  className="w-11 h-11 rounded-full bg-white/15 active:bg-white/30 flex items-center justify-center text-white cursor-pointer touch-manipulation"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
