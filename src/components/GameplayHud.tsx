import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Coins,
  HelpCircle,
  Home,
  Lightbulb,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Settings,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { BISINDO_ENTRIES } from '../game/bisindoData';
import { LEVELS, WARDROBE_ITEMS, XP_REWARDS } from '../game/data';
import {
  EquippedLoadout,
  GameSettings,
  PlayerProgress,
  WardrobeItem,
  XpGainEvent,
} from '../game/types';
import { ProximityTarget } from '../game/VillageScene';
import { XpBadge } from './XpBadge';
import { BisindoSignViewer } from './BisindoSignViewer';
import { BisindoDictionary } from './BisindoDictionary';
import { WardrobeShop } from './WardrobeShop';
import { SettingsScreen } from './SettingsScreen';
import { soundEngine } from '../game/sound';

type PauseSubView = 'menu' | 'dictionary' | 'wardrobe' | 'settings';

const NPC_DIALOGUES: Record<string, { greeting: string; phrase: string; meaning: string; topic: string; signId: string }> = {
  'Pak Joko': { greeting: 'Sugeng rawuh, Alex. Saya sedang merawat halaman pendopo. Di desa, pekerjaan kecil seperti menyapu dan menata halaman dilakukan bersama.', phrase: 'Aku arep nyapu latar dhisik.', meaning: 'Saya akan menyapu halaman dahulu.', topic: 'Gotong royong menjaga lingkungan', signId: 'rumah' },
  'Bu Rini': { greeting: 'Halo, Alex. Saya baru selesai menyiapkan sayuran dari kebun untuk dimasak. Hasil kebun biasanya dibagi dengan tetangga.', phrase: 'Aku lagi masak sayur.', meaning: 'Saya sedang memasak sayur.', topic: 'Memasak dan berbagi hasil kebun', signId: 'makan' },
  'Mas Darto': { greeting: 'Pagi, Alex. Saya hendak ke sawah untuk memeriksa saluran air. Kalau aliran lancar, tanaman padi bisa tumbuh baik.', phrase: 'Aku arep menyang sawah.', meaning: 'Saya akan pergi ke sawah.', topic: 'Merawat sawah dan saluran air', signId: 'jalan' },
  'Uni Sari': { greeting: 'Selamat datang di rumah gadang, Alex. Saya sedang menyiapkan benang untuk menenun. Motif songket diwariskan dan dikerjakan dengan teliti.', phrase: 'Ambo sadang manatun.', meaning: 'Saya sedang menenun.', topic: 'Menenun songket', signId: 'kain' },
  'Uni Laila': { greeting: 'Hai, Alex. Saya baru pulang dari pasar membawa bahan untuk makan siang keluarga. Di nagari, kabar tetangga sering bertukar saat berbelanja.', phrase: 'Ambo ka pasa.', meaning: 'Saya pergi ke pasar.', topic: 'Belanja kebutuhan keluarga', signId: 'ibu' },
  'Uda Rafi': { greeting: 'Salamaik datang, Alex. Saya sedang memperbaiki pagar kebun agar tanaman tidak dimakan ternak.', phrase: 'Ambo mancaliak kabun.', meaning: 'Saya sedang melihat kebun.', topic: 'Menjaga kebun dan ternak', signId: 'belajar' },
  'Bli Made': { greeting: 'Om Swastiastu, Alex. Saya sedang menata perlengkapan untuk kegiatan banjar. Warga saling membantu menyiapkan kebutuhan bersama.', phrase: 'Tiang jagi ka banjar.', meaning: 'Saya akan pergi ke banjar.', topic: 'Kegiatan bersama di banjar', signId: 'terima-kasih' },
  'Ni Luh': { greeting: 'Halo, Alex. Saya sedang menyiram tanaman kamboja di halaman. Tanaman dirawat agar halaman tetap asri.', phrase: 'Tiang nyiram don.', meaning: 'Saya sedang menyiram tanaman.', topic: 'Merawat tanaman halaman', signId: 'buku' },
  'Wayan': { greeting: 'Selamat datang, Alex. Saya baru selesai membantu menyiapkan perlengkapan upacara bersama warga.', phrase: 'Tiang nulung ring banjar.', meaning: 'Saya membantu di banjar.', topic: 'Membantu kegiatan warga', signId: 'minum' },
};




type NpcLesson = { signId: string; local: string; indonesia: string };
const NPC_LESSONS: Record<string, NpcLesson[]> = {"Pak Joko":[{"signId":"rumah","local":"Aku lagi nang omah.","indonesia":"Saya sedang berada di rumah."},{"signId":"makan","local":"Aku mangan bareng kulawarga.","indonesia":"Saya makan bersama keluarga."},{"signId":"jalan","local":"Aku mlaku menyang sawah.","indonesia":"Saya berjalan menuju sawah."},{"signId":"belajar","local":"Aku sinau maca buku.","indonesia":"Saya belajar membaca buku."},{"signId":"terima-kasih","local":"Matur nuwun wis mbantu.","indonesia":"Terima kasih sudah membantu."}],"Bu Rini":[{"signId":"makan","local":"Dina iki aku masak sayur lodeh.","indonesia":"Hari ini saya memasak sayur lodeh."},{"signId":"minum","local":"Aku ngombe wedang jahe.","indonesia":"Saya minum wedang jahe."},{"signId":"ibu","local":"Ibu lagi nyiapake panganan.","indonesia":"Ibu sedang menyiapkan makanan."},{"signId":"rumah","local":"Omahku cedhak kebon.","indonesia":"Rumah saya dekat kebun."},{"signId":"sama-sama","local":"Padha-padha, ayo padha mangan.","indonesia":"Sama-sama, mari kita makan."}],"Mas Darto":[{"signId":"jalan","local":"Aku mlaku menyang sawah.","indonesia":"Saya berjalan menuju sawah."},{"signId":"kiri","local":"Belok kiwa ing prapatan.","indonesia":"Belok kiri di perempatan."},{"signId":"kanan","local":"Omahku ana ing sisih tengen.","indonesia":"Rumah saya berada di sebelah kanan."},{"signId":"tolong","local":"Tulung bukak lawang irigasi.","indonesia":"Tolong buka pintu irigasi."},{"signId":"belajar","local":"Aku sinau nandur pari.","indonesia":"Saya belajar menanam padi."}],"Uni Sari":[{"signId":"kain","local":"Ambo sadang manenun kain.","indonesia":"Saya sedang menenun kain."},{"signId":"rumah","local":"Rumah gadang ko rumah kami.","indonesia":"Rumah gadang ini rumah kami."},{"signId":"makan","local":"Ambo makan jo keluarga.","indonesia":"Saya makan bersama keluarga."},{"signId":"belajar","local":"Ambo baraja manjaik.","indonesia":"Saya belajar menjahit."},{"signId":"terima-kasih","local":"Tarimo kasih lah datang.","indonesia":"Terima kasih sudah datang."}],"Uni Laila":[{"signId":"ibu","local":"Amak sadang di dapua.","indonesia":"Ibu sedang berada di dapur."},{"signId":"jalan","local":"Ambo pai ka pasa.","indonesia":"Saya pergi ke pasar."},{"signId":"makan","local":"Kito makan basamo.","indonesia":"Kita makan bersama."},{"signId":"rumah","local":"Rumah ambo dakek surau.","indonesia":"Rumah saya dekat surau."},{"signId":"tolong","local":"Tolong ambiak lado di laman.","indonesia":"Tolong ambil cabai di halaman."}],"Uda Rafi":[{"signId":"belajar","local":"Ambo baraja di surau.","indonesia":"Saya belajar di surau."},{"signId":"jalan","local":"Ambo pai ka sawah.","indonesia":"Saya pergi ke sawah."},{"signId":"minum","local":"Aia di sumua masih janiah.","indonesia":"Air di sumur masih jernih."},{"signId":"ibu","local":"Keluarga kami tingga di kampuang.","indonesia":"Keluarga kami tinggal di kampung."},{"signId":"terima-kasih","local":"Tarimo kasih banyak, kawan.","indonesia":"Terima kasih banyak, teman."}],"Bli Made":[{"signId":"terima-kasih","local":"Suksma sampun rauh.","indonesia":"Terima kasih sudah datang."},{"signId":"rumah","local":"Puniki umah tiange.","indonesia":"Ini rumah saya."},{"signId":"jalan","local":"Tiang jagi ka banjar.","indonesia":"Saya akan pergi ke banjar."},{"signId":"makan","local":"Tiang jagi ngajeng.","indonesia":"Saya akan makan."},{"signId":"belajar","local":"Tiang malajah basa Bali.","indonesia":"Saya belajar bahasa Bali."}],"Ni Luh":[{"signId":"buku","local":"Tiang maca buku ring bale.","indonesia":"Saya membaca buku di bale."},{"signId":"minum","local":"Tiang nginem yeh.","indonesia":"Saya minum air."},{"signId":"ibu","local":" meme rauh saking pasar.","indonesia":"Ibu datang dari pasar."},{"signId":"rumah","local":"Umah tiange asri.","indonesia":"Rumah saya asri."},{"signId":"terima-kasih","local":"Suksma sampun nulung.","indonesia":"Terima kasih sudah membantu."}],"Wayan":[{"signId":"makan","local":"Tiang ngajeng ring umah.","indonesia":"Saya makan di rumah."},{"signId":"jalan","local":"Tiang melali ring desa.","indonesia":"Saya berjalan-jalan di desa."},{"signId":"ibu","local":"Kulawarga tiange ring umah.","indonesia":"Keluarga saya ada di rumah."},{"signId":"belajar","local":"Tiang malajah nari Bali.","indonesia":"Saya belajar menari Bali."},{"signId":"tolong","local":"Tulung bukak pintu puniki.","indonesia":"Tolong buka pintu ini."}]};

interface GameplayHudProps {
  levelId: number;
  progress: PlayerProgress;
  recentGains: XpGainEvent[];
  proximity: ProximityTarget | null;
  activeDialogueLevelId: number | null;
  activeNpcName: string | null;
  previewLoadout: EquippedLoadout;
  onCloseDialogue: () => void;
  onTriggerInteract: () => void;
  onTriggerJump: () => void;
  onTouchMove: (x: number, y: number) => void;
  onLearnSign: (signId: string) => void;
  onAwardXp: (amount: number, reason: string) => void;
  onCompleteLevel: (levelId: number) => void;
  onPauseModeChange: (pausedForPreview: boolean) => void;
  onPreviewChange: (loadout: EquippedLoadout) => void;
  onEquipItem: (item: WardrobeItem) => void;
  onPurchaseItem: (item: WardrobeItem) => boolean;
  onRotatePreview?: (deltaYaw: number) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onMarkLearned: (id: string) => void;
  onExitToAdventure: () => void;
  onExitToMenu: () => void;
}

export function GameplayHud({
  levelId,
  progress,
  recentGains,
  proximity,
  activeDialogueLevelId,
  activeNpcName,
  previewLoadout,
  onCloseDialogue,
  onTriggerInteract,
  onTriggerJump,
  onTouchMove,
  onLearnSign,
  onAwardXp,
  onCompleteLevel,
  onPauseModeChange,
  onPreviewChange,
  onEquipItem,
  onPurchaseItem,
  onRotatePreview,
  onUpdateSettings,
  onResetProgress,
  onMarkLearned,
  onExitToAdventure,
  onExitToMenu,
}: GameplayHudProps) {
  const [paused, setPaused] = useState(false);
  const [pauseSubView, setPauseSubView] = useState<PauseSubView>('menu');

  // NPC Dialogue & Quiz state
  const [dialogStep, setDialogStep] = useState<'learn' | 'quiz' | 'done'>('learn');
  const [signIdx, setSignIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const dialogLevel = activeDialogueLevelId
    ? LEVELS.find((l) => l.id === activeDialogueLevelId) || level
    : null;

  const foundCount = level.collectibles.filter((c) =>
    progress.foundCollectibles.includes(c.id),
  ).length;
  const isLevelCompleted = progress.completedLevels.includes(level.id);

  // Reset dialogue state when opened
  useEffect(() => {
    if (activeDialogueLevelId !== null) {
      setDialogStep('learn');
      setSignIdx(0);
      setQuizIdx(0);
      setUsedHint(false);
      setQuizFeedback(null);
    }
  }, [activeDialogueLevelId]);

  // Esc key toggles Pause Menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        if (activeDialogueLevelId !== null) {
          onCloseDialogue();
        } else if (paused && pauseSubView !== 'menu') {
          setPauseSubView('menu');
          onPauseModeChange(false);
        } else {
          setPaused((prev) => {
            const next = !prev;
            if (!next) {
              setPauseSubView('menu');
              onPauseModeChange(false);
            }
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeDialogueLevelId, paused, pauseSubView, onCloseDialogue, onPauseModeChange]);

  const npcLessons = activeNpcName ? NPC_LESSONS[activeNpcName] || [] : [];
  const taughtSigns = npcLessons.length
    ? npcLessons.map((lesson) => BISINDO_ENTRIES.find((entry) => entry.id === lesson.signId)).filter((e): e is NonNullable<typeof e> => Boolean(e))
    : dialogLevel
    ? dialogLevel.taughtSignIds
        .map((id) => BISINDO_ENTRIES.find((e) => e.id === id))
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
    : [];

  const npcStory = activeNpcName ? NPC_DIALOGUES[activeNpcName] : undefined;
  const currentSign = taughtSigns[signIdx];
  const currentNpcLesson = npcLessons[signIdx];
  const currentQuiz = dialogLevel?.quizzes[quizIdx];

  const handleSelectAnswer = (optIndex: number) => {
    if (!currentQuiz || !dialogLevel || quizFeedback?.ok) return;
    if (optIndex === currentQuiz.correctIndex) {
      const gained = usedHint ? XP_REWARDS.QUIZ_CORRECT_HINT : XP_REWARDS.QUIZ_CORRECT;
      onAwardXp(gained, usedHint ? 'Kuis Benar (Petunjuk)' : 'Kuis Benar');
      soundEngine.playSuccess();
      setQuizFeedback({
        ok: true,
        text: `Tepat sekali! Anda memperoleh +${gained} XP.`,
      });

      window.setTimeout(() => {
        if (quizIdx + 1 < dialogLevel.quizzes.length) {
          setQuizIdx((q) => q + 1);
          setUsedHint(false);
          setQuizFeedback(null);
        } else {
          onCompleteLevel(dialogLevel.id);
          setDialogStep('done');
        }
      }, 950);
    } else {
      soundEngine.playError();
      setQuizFeedback({
        ok: false,
        text: 'Belum tepat. Coba perhatikan kembali gerakan isyarat atau gunakan petunjuk.',
      });
    }
  };

  // Pause Subviews (Kamus, Kustomisasi Alex, Pengaturan)
  if (paused && pauseSubView === 'dictionary') {
    return (
      <BisindoDictionary
        learnedSigns={progress.learnedSigns}
        onMarkLearned={onMarkLearned}
        onBack={() => {
          setPauseSubView('menu');
        }}
        backLabel="Kembali ke Jeda"
      />
    );
  }

  if (paused && pauseSubView === 'wardrobe') {
    return (
      <WardrobeShop
        progress={progress}
        recentGains={recentGains}
        previewLoadout={previewLoadout}
        onPreviewChange={onPreviewChange}
        onEquipItem={onEquipItem}
        onPurchaseItem={onPurchaseItem}
        onRotatePreview={onRotatePreview}
        onBack={() => {
          onPauseModeChange(false);
          setPauseSubView('menu');
        }}
        backLabel="Kembali ke Jeda"
      />
    );
  }

  if (paused && pauseSubView === 'settings') {
    return (
      <SettingsScreen
        settings={progress.settings}
        onUpdateSettings={onUpdateSettings}
        onResetProgress={onResetProgress}
        onBack={() => {
          setPauseSubView('menu');
        }}
        backLabel="Kembali ke Jeda"
      />
    );
  }

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 md:p-6 pointer-events-none select-none">
      {/* Top HUD Bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Compact Cream Pixel Mission Box */}
        <div className="pixel-box-tight px-4 py-2.5 max-w-xs pointer-events-auto space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8f4a07]">
            <MapPin className="w-3.5 h-3.5" />
            <span>{level.title}</span>
          </div>
          <div className="text-xs font-bold text-[#24170f] leading-snug">
            {level.missionTitle}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#593f2b] font-bold font-mono-tabular">
            <span>
              Benda: {foundCount}/{level.collectibles.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className={isLevelCompleted ? 'text-[#1d6b42]' : ''}>
              {isLevelCompleted ? 'Misi Selesai' : `Temui ${level.npcName}`}
            </span>
          </div>
        </div>

        {/* Top-Right XP + Pause */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <XpBadge xp={progress.xp} recentGains={recentGains} />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPaused(true);
              setPauseSubView('menu');
            }}
            className="pixel-btn-cream inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Pause className="w-4 h-4 text-[#8f4a07]" />
            <span className="hidden sm:inline">Jeda (Esc)</span>
          </button>
        </div>
      </div>

      {/* Bottom Interaction Prompt + Touch Controls + Control Hint */}
      <div className="flex items-end justify-between gap-4">
        {/* Touch D-Pad (visible on small/touch viewports) */}
        <div className="md:hidden grid grid-cols-3 gap-1 w-28 h-28 pointer-events-auto">
          <div />
          <button
            type="button"
            onPointerDown={() => onTouchMove(0, -1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="pixel-btn-cream flex items-center justify-center"
            aria-label="Maju"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => onTouchMove(-1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="pixel-btn-cream flex items-center justify-center"
            aria-label="Kiri"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => onTouchMove(1, 0)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="pixel-btn-cream flex items-center justify-center"
            aria-label="Kanan"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => onTouchMove(0, 1)}
            onPointerUp={() => onTouchMove(0, 0)}
            onPointerLeave={() => onTouchMove(0, 0)}
            className="pixel-btn-cream flex items-center justify-center"
            aria-label="Mundur"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <div />
        </div>

        {/* Center Contextual Interaction Prompt + Flat Pixel Hint Line */}
        <div className="mx-auto flex flex-col items-center gap-2">
          {proximity && !activeDialogueLevelId && !paused && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onTriggerInteract();
              }}
              className="pointer-events-auto pixel-btn-primary inline-flex items-center gap-2.5 px-5 py-2.5 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              [E] {proximity.label}
            </button>
          )}
          <div className="hidden md:block pixel-box-tight px-3.5 py-1.5 text-[11px] font-bold text-[#3a2619]">
            {progress.settings.controlScheme === 'wasd' ? 'WASD' : 'Panah'} Gerak · Spasi Lompat · E Interaksi · Esc Jeda
          </div>
        </div>

        {/* Mobile Action Buttons */}
        <div className="md:hidden flex flex-col gap-2 pointer-events-auto">
          {proximity && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onTriggerInteract();
              }}
              className="pixel-btn-primary px-4 py-3 font-bold text-xs"
            >
              Interaksi
            </button>
          )}
          <button
            type="button"
            onClick={onTriggerJump}
            className="pixel-btn-cream px-4 py-3 text-xs font-bold"
          >
            Lompat
          </button>
        </div>
      </div>

      {/* NPC Dialogue, BISINDO Lesson & Quiz Modal */}
      {dialogLevel && (
        <div className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-4 pointer-events-auto">
          <div className="max-w-2xl w-full pixel-box p-5 md:p-6 space-y-4 max-h-[90vh] overflow-y-auto custom-scroll">
            <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#c9b07e]">
              <div>
                <div className="text-xs font-bold text-[#8f4a07]">
                  {activeNpcName || dialogLevel.npcName} · {dialogLevel.npcRole}
                </div>
                <h2 className="font-display text-sm md:text-base text-[#24170f] mt-1">
                  {dialogStep === 'learn'
                    ? 'Pelajaran Bahasa Isyarat BISINDO'
                    : dialogStep === 'quiz'
                      ? `Kuis BISINDO (${quizIdx + 1}/${dialogLevel.quizzes.length})`
                      : 'Misi Wilayah Selesai!'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onCloseDialogue();
                }}
                className="pixel-btn-cream px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {dialogStep === 'learn' && currentSign && (
              <div className="space-y-4">
                <div className="pixel-box-inner p-3.5 space-y-2">
                  <p className="text-xs md:text-sm text-[#24170f] leading-relaxed font-semibold">
                    &ldquo;{npcStory?.greeting || dialogLevel.npcGreeting}&rdquo;
                  </p>
                  <div className="border-t border-[#c9b07e] pt-2 text-xs space-y-1">
                    <div className="font-bold text-[#8f4a07]">Cerita warga · {npcStory?.topic || 'Kehidupan sehari-hari'}</div>
                    {npcStory && <><p className="font-bold text-[#24170f]">{npcStory.phrase}</p><p className="text-[#593f2b]">Artinya: “{npcStory.meaning}”</p></>}
                    <div className="font-bold text-[#8f4a07]">Sapaan bahasa daerah</div>
                    {dialogLevel.id === 1 && <><p className="font-bold text-[#24170f]">Jawa: “Sugeng rawuh, piye kabare?”</p><p className="text-[#593f2b]">Artinya: “Selamat datang, apa kabar?”</p></>}
                    {dialogLevel.id === 2 && <><p className="font-bold text-[#24170f]">Minangkabau: “Apo kaba, uda/uni?”</p><p className="text-[#593f2b]">Artinya: “Apa kabar, kakak?”</p></>}
                    {dialogLevel.id === 3 && <><p className="font-bold text-[#24170f]">Bali: “Om Swastiastu. Kenken kabare?”</p><p className="text-[#593f2b]">Artinya: “Salam sejahtera. Apa kabar?”</p></>}
                    <p className="text-[10px] text-[#795b42]">Alex menjawab menggunakan BISINDO. Bahasa daerah ditampilkan sebagai kosakata lisan dan teks, bukan sebagai bahasa isyarat tersendiri.</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#8f4a07]">
                    Kosakata {signIdx + 1} dari {taughtSigns.length}: {currentSign.word} ({currentSign.english})
                  </span>
                  <span className="font-semibold text-[#593f2b]">{currentSign.category}</span>
                </div>

                <BisindoSignViewer entry={currentSign} compact />
                {currentNpcLesson && <div className="rounded border border-[#c9b07e] bg-[#fff5df] p-3 text-xs space-y-2"><p><strong>Bahasa daerah:</strong> “{currentNpcLesson.local}”</p><p><strong>Bahasa Indonesia:</strong> “{currentNpcLesson.indonesia}”</p></div>}
                <p className="text-[10px] text-[#795b42]">Animasi 3D prototipe kosakata. Gerakan perlu divalidasi bersama penutur Tuli/Juru Bahasa Isyarat sebelum dinyatakan sebagai materi BISINDO yang tervalidasi.</p>

                <div className="text-xs text-[#4a3323] font-medium">
                  <strong className="text-[#24170f]">Arti:</strong> {currentSign.meaning}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={signIdx === 0}
                    onClick={() => {
                      soundEngine.playClick();
                      setSignIdx((i) => Math.max(0, i - 1));
                    }}
                    className="pixel-btn-cream px-4 py-2 text-xs font-bold disabled:opacity-45 cursor-pointer"
                  >
                    Sebelumnya
                  </button>

                  {signIdx + 1 < taughtSigns.length ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onLearnSign(currentSign.id);
                        setSignIdx((i) => i + 1);
                      }}
                      className="pixel-btn-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Pelajari Kata Berikutnya
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onLearnSign(currentSign.id);
                        setDialogStep('quiz');
                      }}
                      className="pixel-btn-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Selesai mempelajari 5 gerakan
                    </button>
                  )}
                </div>
              </div>
            )}

            {dialogStep === 'quiz' && currentQuiz && (
              <div className="space-y-4">
                <p className="text-sm font-bold text-[#24170f] leading-relaxed">
                  {currentQuiz.prompt}
                </p>

                {usedHint && (
                  <div className="bg-[#fff5d6] border-2 border-[#8f4a07] p-3 text-xs font-bold text-[#6e3a0a] flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#8f4a07]" />
                    <span>Petunjuk: {currentQuiz.hint}</span>
                  </div>
                )}

                <div className="flex flex-col gap-2.5">
                  {currentQuiz.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectAnswer(idx)}
                      className="pixel-btn-cream w-full text-left px-4 py-3 text-xs md:text-sm font-bold cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {quizFeedback && (
                  <div
                    className={`px-4 py-2.5 border-2 border-[#2b1d14] text-xs font-bold ${
                      quizFeedback.ok
                        ? 'bg-[#d1e7dd] text-[#0f5132]'
                        : 'bg-[#f8d7da] text-[#842029]'
                    }`}
                  >
                    {quizFeedback.text}
                  </div>
                )}

                {!usedHint && !quizFeedback?.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setUsedHint(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8f4a07] hover:underline cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Gunakan Petunjuk (Hadiah menjadi +50 XP)
                  </button>
                )}
              </div>
            )}

            {dialogStep === 'done' && (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 bg-[#3f915c] pixel-icon-frame text-[#fffaf0] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base text-[#24170f]">
                    Selamat, Alex!
                  </h3>
                  <p className="text-xs font-medium text-[#4a3323] max-w-md mx-auto leading-relaxed">
                    Anda telah menguasai materi BISINDO di {dialogLevel.regionName}.
                  </p>
                </div>

                <div className="pixel-box-inner p-4 text-xs space-y-2 max-w-sm mx-auto">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#593f2b]">Bonus Misi Selesai</span>
                    <span className="font-mono-tabular font-bold text-[#8f4a07]">
                      +{XP_REWARDS.MISSION_COMPLETE} XP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#593f2b]">Bonus Penyelesaian Level</span>
                    <span className="font-mono-tabular font-bold text-[#8f4a07]">
                      +{XP_REWARDS.LEVEL_COMPLETE} XP
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t-2 border-[#c9b07e]">
                    <span className="font-semibold text-[#593f2b]">Hadiah Item Khusus</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#1d6b42]">
                      <Sparkles className="w-3.5 h-3.5" />
                      {WARDROBE_ITEMS.find((i) => i.id === dialogLevel.rewardItemId)?.name}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onCloseDialogue();
                    }}
                    className="pixel-btn-cream px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Lanjut Jelajahi Desa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onCloseDialogue();
                      onExitToAdventure();
                    }}
                    className="pixel-btn-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Pilih Wilayah Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pause Menu Modal */}
      {paused && pauseSubView === 'menu' && (
        <div className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-4 pointer-events-auto">
          <div className="max-w-md w-full pixel-box p-6 space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#c9b07e] pb-3">
              <div>
                <div className="text-xs font-bold text-[#8f4a07]">Menu Jeda</div>
                <h2 className="font-display text-sm text-[#24170f] mt-1">
                  {level.title}
                </h2>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-bold text-[#8f4a07]">
                <Coins className="w-4 h-4" />
                {progress.xp} XP
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPaused(false);
                }}
                className="pixel-btn-primary w-full py-3 px-4 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Lanjutkan Bermain
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPauseModeChange(true);
                  setPauseSubView('wardrobe');
                }}
                className="pixel-btn-cream w-full py-2.5 px-4 text-xs font-bold flex items-center gap-3 cursor-pointer"
              >
                <Shirt className="w-4 h-4 text-[#8f4a07]" />
                Item &amp; Kustomisasi Alex
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPauseSubView('dictionary');
                }}
                className="pixel-btn-cream w-full py-2.5 px-4 text-xs font-bold flex items-center gap-3 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#8f4a07]" />
                Kamus BISINDO
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPauseSubView('settings');
                }}
                className="pixel-btn-cream w-full py-2.5 px-4 text-xs font-bold flex items-center gap-3 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#8f4a07]" />
                Pengaturan
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t-2 border-[#c9b07e]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPaused(false);
                    onExitToAdventure();
                  }}
                  className="pixel-btn-cream py-2.5 px-3 text-xs font-bold cursor-pointer"
                >
                  Pilih Wilayah
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPaused(false);
                    onExitToMenu();
                  }}
                  className="pixel-btn-cream py-2.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  Menu Utama
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
