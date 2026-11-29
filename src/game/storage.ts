import { GameSettings, PlayerProgress } from './types';

const STORAGE_KEY = 'silent_village_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 45,
  sfxVolume: 75,
  graphicsQuality: 'high',
  cameraSensitivity: 1.0,
  controlScheme: 'wasd',
  language: 'id',
};

export const INITIAL_PROGRESS: PlayerProgress = {
  xp: 250, // Starting allowance so players can experience customizing or save up
  hasStarted: false,
  ownedItemIds: ['top-kaos-petualang', 'bot-celana-kain'],
  equipped: {
    top: 'top-kaos-petualang',
    bottom: 'bot-celana-kain',
    headgear: null,
    accessory: null,
    fullSet: null,
  },
  unlockedLevels: [1],
  completedLevels: [],
  completedMissions: [],
  foundCollectibles: [],
  learnedSigns: ['halo', 'terima-kasih'],
  settings: DEFAULT_SETTINGS,
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      equipped: {
        ...INITIAL_PROGRESS.equipped,
        ...(parsed.equipped || {}),
      },
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
      ownedItemIds: Array.isArray(parsed.ownedItemIds)
        ? Array.from(
            new Set([
              ...INITIAL_PROGRESS.ownedItemIds,
              ...parsed.ownedItemIds,
            ]),
          )
        : INITIAL_PROGRESS.ownedItemIds,
      unlockedLevels:
        Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
          ? parsed.unlockedLevels
          : [1],
      completedLevels: Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels
        : [],
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions
        : [],
      foundCollectibles: Array.isArray(parsed.foundCollectibles)
        ? parsed.foundCollectibles
        : [],
      learnedSigns: Array.isArray(parsed.learnedSigns)
        ? parsed.learnedSigns
        : INITIAL_PROGRESS.learnedSigns,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function resetProgressStorage(): PlayerProgress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  const fresh: PlayerProgress = {
    ...INITIAL_PROGRESS,
    equipped: { ...INITIAL_PROGRESS.equipped },
    settings: { ...DEFAULT_SETTINGS },
    ownedItemIds: [...INITIAL_PROGRESS.ownedItemIds],
    unlockedLevels: [...INITIAL_PROGRESS.unlockedLevels],
    completedLevels: [],
    completedMissions: [],
    foundCollectibles: [],
    learnedSigns: [...INITIAL_PROGRESS.learnedSigns],
  };
  saveProgress(fresh);
  return fresh;
}
