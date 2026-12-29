export interface AppSettings {
  useNeuralVoice: boolean;
  voiceURI: string;
  speechRate: number;
  soundEffects: boolean;
  easyMode: boolean;
  showEnglishHints: boolean;
}

export interface SavedProgress {
  stars: number;
  settings: AppSettings;
}

const STORAGE_KEY = 'slowka_polish_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  useNeuralVoice: true,
  voiceURI: '',
  speechRate: 1.0,
  soundEffects: true,
  easyMode: false,
  showEnglishHints: false,
};

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { stars: 0, settings: { ...DEFAULT_SETTINGS } };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      stars: typeof parsed.stars === 'number' && parsed.stars >= 0 ? parsed.stars : 0,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return { stars: 0, settings: { ...DEFAULT_SETTINGS } };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions so gameplay continues smoothly.
  }
}
