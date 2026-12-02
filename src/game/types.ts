export type ScreenRoute =
  | 'title'
  | 'menu'
  | 'adventure'
  | 'how-to-play'
  | 'wardrobe'
  | 'dictionary'
  | 'settings'
  | 'gameplay';

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type ControlScheme = 'wasd' | 'arrows';
export type LanguageOption = 'id' | 'en';

export interface GameSettings {
  musicVolume: number; // 0..100
  sfxVolume: number; // 0..100
  graphicsQuality: GraphicsQuality;
  cameraSensitivity: number; // 0.5..2.0
  controlScheme: ControlScheme;
  language: LanguageOption;
}

export type ItemCategory =
  | 'Atasan'
  | 'Bawahan'
  | 'Set Pakaian Adat'
  | 'Penutup Kepala'
  | 'Aksesori'
  | 'Item Khusus';

export type CulturalOrigin =
  | 'Jawa'
  | 'Minangkabau'
  | 'Bali'
  | 'Nusantara';

export interface WardrobeItem {
  id: string;
  name: string;
  category: ItemCategory;
  origin: CulturalOrigin;
  price: number; // 0 if reward-only or default
  rewardOnly?: boolean;
  rewardSource?: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  styleTag: string;
}

export interface EquippedLoadout {
  top: string;
  bottom: string;
  headgear: string | null;
  accessory: string | null;
  fullSet: string | null;
}

export type BisindoCategory =
  | 'Salam dan perkenalan'
  | 'Keluarga'
  | 'Aktivitas sehari-hari'
  | 'Benda'
  | 'Tempat'
  | 'Makanan dan minuman'
  | 'Angka'
  | 'Arah dan lokasi'
  | 'Meminta bantuan'
  | 'Ungkapan sederhana';

export type HandPosePreset =
  | 'wave'
  | 'palm-chest'
  | 'chin-forward'
  | 'chin-tap'
  | 'thumb-cheek'
  | 'thumb-forehead'
  | 'eat-mouth'
  | 'drink-cup'
  | 'roof-hands'
  | 'index-point'
  | 'one-finger'
  | 'two-fingers'
  | 'three-fingers'
  | 'four-fingers'
  | 'five-fingers'
  | 'selamat-pagi'
  | 'sampai-jumpa'
  | 'kakak'
  | 'adik'
  | 'keluarga'
  | 'berlari'
  | 'membaca'
  | 'menulis'
  | 'kursi'
  | 'meja'
  | 'tas'
  | 'sekolah'
  | 'pasar'
  | 'masjid'
  | 'nasi'
  | 'buah'
  | 'teh'
  | 'depan'
  | 'belakang'
  | 'jauh'
  | 'permisi'
  | 'bantu-saya'
  | 'ulang'
  | 'ya'
  | 'tidak'
  | 'apa-kabar'
  | 'left-sweep'
  | 'right-sweep'
  | 'help-palm'
  | 'flat-cross'
  | 'fist-circle'
  | 'pinch-open'
  | 'cup-hands';

export interface BisindoEntry {
  id: string;
  word: string;
  english: string;
  category: BisindoCategory;
  meaning: string;
  context: string;
  handMovement: string;
  posePreset: HandPosePreset;
  videoPlaceholderCode: string;
  levelUnlock?: number;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint: string;
  bisindoId: string;
  options: string[];
  correctIndex: number;
}

export interface LevelConfig {
  id: number;
  title: string;
  regionName: string;
  culture: CulturalOrigin;
  subtitle: string;
  description: string;
  npcName: string;
  npcRole: string;
  npcGreeting: string;
  missionTitle: string;
  missionDescription: string;
  spawnPos: [number, number, number];
  npcPos: [number, number, number];
  collectibles: {
    id: string;
    name: string;
    description: string;
    pos: [number, number, number];
  }[];
  taughtSignIds: string[];
  quizzes: QuizQuestion[];
  rewardItemId: string;
}

export interface PlayerProgress {
  xp: number;
  hasStarted: boolean;
  ownedItemIds: string[];
  equipped: EquippedLoadout;
  unlockedLevels: number[];
  completedLevels: number[];
  completedMissions: string[];
  foundCollectibles: string[];
  learnedSigns: string[];
  settings: GameSettings;
}

export interface XpGainEvent {
  id: number;
  amount: number;
  reason: string;
}
