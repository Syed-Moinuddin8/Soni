import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { birthdayConfig, BirthdayConfig } from '../data/birthdayConfig';

const STORAGE_KEY = 'birthday_story_config_v6';

interface BirthdayContextValue {
  config: BirthdayConfig;
  updateConfig: (patch: Partial<BirthdayConfig>) => void;
  resetConfig: () => void;
  hasCustomizations: boolean;
}

const BirthdayContext = createContext<BirthdayContextValue | null>(null);

export function BirthdayProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<BirthdayConfig>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BirthdayConfig>;
        return {
          ...birthdayConfig,
          ...parsed,
          balloonReasons: parsed.balloonReasons ?? birthdayConfig.balloonReasons,
          hiddenBalloon: parsed.hiddenBalloon ?? birthdayConfig.hiddenBalloon,
          photoFilter: parsed.photoFilter ?? birthdayConfig.photoFilter,
          photos: parsed.photos ?? birthdayConfig.photos,
          letterParagraphs: parsed.letterParagraphs ?? birthdayConfig.letterParagraphs,
          hiddenNote: parsed.hiddenNote ?? birthdayConfig.hiddenNote,
          music: parsed.music ?? birthdayConfig.music,
        };
      }
    } catch {
      // Fallback cleanly to default config
    }
    return birthdayConfig;
  });

  const [hasCustomizations, setHasCustomizations] = useState(false);

  useEffect(() => {
    try {
      setHasCustomizations(Boolean(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      setHasCustomizations(false);
    }
  }, [config]);

  const updateConfig = (patch: Partial<BirthdayConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const resetConfig = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setConfig(birthdayConfig);
    setHasCustomizations(false);
  };

  return (
    <BirthdayContext.Provider value={{ config, updateConfig, resetConfig, hasCustomizations }}>
      {children}
    </BirthdayContext.Provider>
  );
}

export function useBirthday() {
  const ctx = useContext(BirthdayContext);
  if (!ctx) {
    throw new Error('useBirthday must be used inside BirthdayProvider');
  }
  return ctx;
}
