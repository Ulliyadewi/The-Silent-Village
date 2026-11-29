import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Play,
  Sparkles,
} from 'lucide-react';
import { LEVELS, WARDROBE_ITEMS } from '../game/data';
import { PlayerProgress, XpGainEvent } from '../game/types';
import { XpBadge } from './XpBadge';
import { soundEngine } from '../game/sound';

interface AdventureSelectProps {
  progress: PlayerProgress;
  recentGains: XpGainEvent[];
  onStartLevel: (levelId: number) => void;
  onBack: () => void;
}

export function AdventureSelect({
  progress,
  recentGains,
  onStartLevel,
  onBack,
}: AdventureSelectProps) {
  const [showNewIntro, setShowNewIntro] = useState(!progress.hasStarted);

  const highestUnlocked = Math.max(...progress.unlockedLevels, 1);

  return (
    <div className="relative z-10 w-full h-full flex flex-col p-4 md:p-8 overflow-y-auto custom-scroll">
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-5 my-auto">
        {/* Header */}
        <div className="pixel-box-tight p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBack();
              }}
              className="pixel-btn-cream inline-flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 text-[#8f4a07]" />
              Kembali ke Menu
            </button>
            <div>
              <h1 className="font-display text-sm md:text-base text-[#24170f]">
                Pemilihan Wilayah Petualangan
              </h1>
              <p className="text-xs font-semibold text-[#593f2b] mt-0.5">
                Jelajahi tiga kawasan budaya Nusantara dan kuasai BISINDO
              </p>
            </div>
          </div>

          <XpBadge xp={progress.xp} recentGains={recentGains} />
        </div>

        {/* New Player Brief Intro Banner OR Returning Player Quick Continue */}
        {showNewIntro ? (
          <div className="pixel-box p-6 md:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-bold text-[#8f4a07]">
                Pengantar Petualangan Baru
              </div>
              <h2 className="font-display text-base md:text-lg text-[#24170f]">
                Selamat Datang di Desa Sunyi, Alex!
              </h2>
              <p className="text-sm text-[#4a3323] leading-relaxed font-medium">
                Di desa yang damai ini, suara tidak selalu dibutuhkan untuk saling memahami. Bersama warga dari Jawa, Minangkabau, dan Bali, kamu akan belajar bahasa isyarat BISINDO, menemukan benda pusaka tersembunyi, dan mengumpulkan XP untuk mengenakan busana adat Nusantara.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartLevel(1);
                }}
                className="pixel-btn-primary inline-flex items-center gap-2 px-6 py-3 font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Mulai dari Level 1
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowNewIntro(false);
                }}
                className="pixel-btn-cream px-4 py-3 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Lihat 3 Peta Wilayah
              </button>
            </div>
          </div>
        ) : (
          <div className="pixel-box p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#f0b840] pixel-icon-frame text-[#24170f] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#24170f]">
                  Progres Tersimpan: {progress.completedLevels.length} dari 3 Wilayah Selesai
                </div>
                <div className="text-xs font-medium text-[#593f2b]">
                  Lanjutkan langsung ke wilayah aktif terakhir atau pilih peta di bawah.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartLevel(highestUnlocked);
              }}
              className="pixel-btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Lanjutkan Level {highestUnlocked}
            </button>
          </div>
        )}

        {/* 3 Cultural Maps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEVELS.map((lvl) => {
            const isUnlocked = progress.unlockedLevels.includes(lvl.id);
            const isCompleted = progress.completedLevels.includes(lvl.id);
            const foundInLevel = lvl.collectibles.filter((c) =>
              progress.foundCollectibles.includes(c.id),
            ).length;
            const rewardItem = WARDROBE_ITEMS.find((i) => i.id === lvl.rewardItemId);

            return (
              <div
                key={lvl.id}
                className={`p-5 flex flex-col justify-between gap-4 ${
                  isUnlocked
                    ? 'pixel-box'
                    : 'pixel-box-inner opacity-80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#8f4a07] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {lvl.culture}
                    </span>
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[#1d6b42] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-[#24170f] font-bold">Terbuka</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#664b36] font-bold">
                        <Lock className="w-3.5 h-3.5" />
                        Terkunci
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-sm text-[#24170f] leading-snug">
                      {lvl.title}
                    </h3>
                    <div className="text-xs font-bold text-[#6e4b2c] mt-1">{lvl.regionName}</div>
                  </div>

                  <p className="text-xs text-[#4a3323] leading-relaxed font-medium">
                    {lvl.description}
                  </p>

                  <div className="pt-2 border-t-2 border-[#c9b07e] space-y-1.5 text-xs text-[#593f2b]">
                    <div className="flex justify-between">
                      <span>Tokoh Adat</span>
                      <span className="text-[#24170f] font-bold">{lvl.npcName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Benda Tersembunyi</span>
                      <span className="font-mono-tabular font-bold text-[#24170f]">
                        {foundInLevel}/{lvl.collectibles.length} ditemukan
                      </span>
                    </div>
                    {rewardItem && (
                      <div className="flex items-center justify-between gap-2">
                        <span>Hadiah Misi</span>
                        <span className="inline-flex items-center gap-1 text-[#8f4a07] font-bold truncate">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          {rewardItem.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    soundEngine.playClick();
                    onStartLevel(lvl.id);
                  }}
                  className={`w-full py-2.5 px-4 font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap ${
                    isUnlocked
                      ? 'pixel-btn-primary cursor-pointer'
                      : 'pixel-box-inner text-[#6e5641] cursor-not-allowed'
                  }`}
                >
                  {isUnlocked ? (
                    <>
                      <Play className="w-4 h-4" />
                      {isCompleted ? 'Jelajahi Ulang' : 'Masuk ke Wilayah'}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Selesaikan Level {lvl.id - 1}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
