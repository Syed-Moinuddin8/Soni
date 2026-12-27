import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BirthdayProvider, useBirthday } from './context/BirthdayContext';
import { MusicBoxSynth } from './utils/musicBox';
import { StoryControls } from './components/StoryControls';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';
import { InvitationScene } from './components/scenes/InvitationScene';
import { CupidScene } from './components/scenes/CupidScene';
import { SplashScene } from './components/scenes/SplashScene';
import { HeartTreeScene } from './components/scenes/HeartTreeScene';
import { CakeScene } from './components/scenes/CakeScene';
import { BalloonScene } from './components/scenes/BalloonScene';
import { PolaroidScene } from './components/scenes/PolaroidScene';
import { LetterFinaleScene } from './components/scenes/LetterFinaleScene';
import { PosterScene } from './components/scenes/PosterScene';

const TOTAL_SCENES = 9;
const DARK_SCENES = new Set([2, 4, 5, 6, 8]); // Splash, Cake, Balloons, Polaroid, Poster

function BirthdayStoryApp() {
  const { config } = useBirthday();
  const [scene, setScene] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackLabel, setTrackLabel] = useState(config.music.title);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [heartWipe, setHeartWipe] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<MusicBoxSynth | null>(null);

  const startMusic = useCallback(async () => {
    if (!synthRef.current) {
      synthRef.current = new MusicBoxSynth();
    }
    if (customUrl && audioRef.current) {
      synthRef.current.stop();
      audioRef.current.volume = 0.5;
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fall back to music box
      }
    }
    synthRef.current.start(0.48);
    setIsPlaying(true);
  }, [customUrl]);

  const stopMusic = useCallback(() => {
    audioRef.current?.pause();
    synthRef.current?.stop();
    setIsPlaying(false);
  }, []);

  const handleToggleSound = () => {
    if (soundEnabled && isPlaying) {
      setSoundEnabled(false);
      stopMusic();
    } else {
      setSoundEnabled(true);
      void startMusic();
    }
  };

  const handleUploadSong = (file: File) => {
    if (customUrl) URL.revokeObjectURL(customUrl);
    const url = URL.createObjectURL(file);
    setCustomUrl(url);
    setTrackLabel(file.name.replace(/\.[^/.]+$/, ''));
    setSoundEnabled(true);
    synthRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.volume = 0.55;
      void audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleStartMusicIfAllowed = () => {
    if (soundEnabled && !isPlaying) {
      void startMusic();
    }
  };

  const handleUnwrap = () => {
    handleStartMusicIfAllowed();
    setScene(1);
  };

  const goToLetterWithHeartIris = () => {
    setHeartWipe(true);
    window.setTimeout(() => {
      setScene(7);
    }, 340);
    window.setTimeout(() => {
      setHeartWipe(false);
    }, 820);
  };

  useEffect(() => {
    document.title = `Hey Bestie, Happiest Birthday ${config.personName}!`;
  }, [config.personName]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [scene]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (personalizeOpen) return;
      if (e.key === 'ArrowRight' && scene > 0 && scene < TOTAL_SCENES - 1) {
        if (scene === 6) goToLetterWithHeartIris();
        else setScene((s) => Math.min(TOTAL_SCENES - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && scene > 0) {
        setScene((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, personalizeOpen]);

  useEffect(() => {
    return () => {
      stopMusic();
      if (customUrl) URL.revokeObjectURL(customUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-full min-h-[100dvh] overflow-x-clip">
      <audio
        ref={audioRef}
        src={customUrl ?? config.music.filePath}
        loop
        preload="none"
      />

      <StoryControls
        currentStep={scene}
        totalSteps={TOTAL_SCENES}
        isDarkScene={DARK_SCENES.has(scene)}
        soundEnabled={soundEnabled}
        isPlaying={isPlaying}
        trackLabel={trackLabel}
        onJumpTo={(idx) => setScene(Math.max(0, Math.min(TOTAL_SCENES - 1, idx)))}
        onToggleSound={handleToggleSound}
        onUploadSong={handleUploadSong}
        onOpenPersonalize={() => setPersonalizeOpen(true)}
      />

      <PersonalizeDrawer
        open={personalizeOpen}
        onClose={() => setPersonalizeOpen(false)}
      />

      {/* Charming heart-iris wipe transition into the final letter */}
      <AnimatePresence>
        {heartWipe && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.25 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.25, 1.3, 18, 22] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, times: [0, 0.28, 0.72, 1], ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 z-[90] flex items-center justify-center pointer-events-none overflow-hidden"
          >
            <svg viewBox="0 0 100 100" className="w-36 h-36 fill-[#ff6d8d]">
              <path d="M50 88 C50 88 10 60 10 31 C10 15 22 6 35 6 C43 6 48 11 50 18 C52 11 57 6 65 6 C78 6 90 15 90 31 C90 60 50 88 50 88 Z" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {scene === 0 && (
          <InvitationScene key="scene-0" onUnwrap={handleUnwrap} />
        )}
        {scene === 1 && (
          <CupidScene
            key="scene-1"
            soundEnabled={soundEnabled}
            onComplete={() => setScene(2)}
          />
        )}
        {scene === 2 && (
          <SplashScene
            key="scene-2"
            soundEnabled={soundEnabled}
            onNext={() => setScene(3)}
          />
        )}
        {scene === 3 && (
          <HeartTreeScene
            key="scene-3"
            soundEnabled={soundEnabled}
            onStartMusic={handleStartMusicIfAllowed}
            onNext={() => setScene(4)}
          />
        )}
        {scene === 4 && (
          <CakeScene
            key="scene-4"
            soundEnabled={soundEnabled}
            onNext={() => setScene(5)}
          />
        )}
        {scene === 5 && (
          <BalloonScene
            key="scene-5"
            soundEnabled={soundEnabled}
            onNext={() => setScene(6)}
          />
        )}
        {scene === 6 && (
          <PolaroidScene key="scene-6" onNext={goToLetterWithHeartIris} />
        )}
        {scene === 7 && (
          <LetterFinaleScene
            key="scene-7"
            soundEnabled={soundEnabled}
            onNext={() => setScene(8)}
            onReplay={() => setScene(0)}
          />
        )}
        {scene === 8 && (
          <PosterScene key="scene-8" onReplay={() => setScene(0)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BirthdayProvider>
        <BirthdayStoryApp />
      </BirthdayProvider>
    </MotionConfig>
  );
}
