import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Gamepad2,
  Globe,
  Maximize2,
  Minimize2,
  Monitor,
  Music,
  RotateCcw,
  Sliders,
  Volume2,
} from 'lucide-react';
import { GameSettings } from '../game/types';
import { soundEngine } from '../game/sound';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
  backLabel?: string;
}

export function SettingsScreen({
  settings,
  onUpdateSettings,
  onResetProgress,
  onBack,
  backLabel = 'Kembali ke Menu',
}: SettingsScreenProps) {
  const [draftSettings, setDraftSettings] = useState<GameSettings>({ ...settings });
  const [savedMessage, setSavedMessage] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  );
  const [resetDoneMsg, setResetDoneMsg] = useState(false);

  useEffect(() => {
    setDraftSettings({ ...settings });
  }, [settings]);

  useEffect(() => {
    const syncFullscreenState = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  const hasUnsavedChanges = JSON.stringify(draftSettings) !== JSON.stringify(settings);

  const saveSettings = () => {
    soundEngine.playClick();
    onUpdateSettings({ ...draftSettings });
    setSavedMessage(true);
    window.setTimeout(() => setSavedMessage(false), 2500);
  };

  const toggleFullscreen = async () => {
    soundEngine.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial inside embedded iframe
    }
  };

  return (
    <div className="relative z-10 w-full h-full flex flex-col p-4 md:p-8 overflow-y-auto custom-scroll">
      <div className="max-w-3xl w-full mx-auto pixel-box p-5 md:p-7 flex flex-col gap-5 my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[#c9b07e]">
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
              {backLabel}
            </button>
            <div>
              <h1 className="font-display text-sm md:text-base text-[#24170f]">
                Pengaturan Permainan
              </h1>
              <p className="text-xs font-semibold text-[#593f2b] mt-0.5">
                Atur preferensi permainan, lalu tekan Simpan Pengaturan
              </p>
            </div>
          </div>
        </div>

        {/* Audio Settings */}
        <div className="space-y-4">
          <div className="pixel-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Music className="w-4 h-4 text-[#8f4a07]" />
                <div>
                  <div className="text-sm font-bold text-[#24170f]">Volume Musik Latar</div>
                  <div className="text-xs font-medium text-[#593f2b]">Alunan gamelan pentatonik lembut</div>
                </div>
              </div>
              <span className="font-mono-tabular text-sm font-bold text-[#8f4a07] w-12 text-right">
                {draftSettings.musicVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={draftSettings.musicVolume}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, musicVolume: Number(e.target.value) })
              }
              className="pixel-range"
            />
          </div>

          <div className="pixel-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-[#8f4a07]" />
                <div>
                  <div className="text-sm font-bold text-[#24170f]">Volume Efek Suara</div>
                  <div className="text-xs font-medium text-[#593f2b]">Suara tombol, koin XP, dan lompatan</div>
                </div>
              </div>
              <span className="font-mono-tabular text-sm font-bold text-[#8f4a07] w-12 text-right">
                {draftSettings.sfxVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={draftSettings.sfxVolume}
              onChange={(e) => {
                setDraftSettings({ ...draftSettings, sfxVolume: Number(e.target.value) });
              }}
              onPointerUp={() => soundEngine.playClick()}
              className="pixel-range"
            />
          </div>

          {/* Graphics Quality & Camera Sensitivity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="pixel-card p-4 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#24170f]">
                <Monitor className="w-4 h-4 text-[#8f4a07]" />
                Kualitas Grafis 3D
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDraftSettings({ ...draftSettings, graphicsQuality: q });
                    }}
                    className={`py-2 text-xs font-bold capitalize cursor-pointer ${
                      draftSettings.graphicsQuality === q
                        ? 'pixel-btn-primary'
                        : 'pixel-box-inner text-[#4a3323]'
                    }`}
                  >
                    {q === 'low' ? 'Ringan' : q === 'medium' ? 'Sedang' : 'Tinggi'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pixel-card p-4 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-[#24170f]">
                <span className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-[#8f4a07]" />
                  Sensitivitas Kamera
                </span>
                <span className="font-mono-tabular text-xs font-bold text-[#8f4a07]">
                  {draftSettings.cameraSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={draftSettings.cameraSensitivity}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    cameraSensitivity: Number(e.target.value),
                  })
                }
                className="pixel-range"
              />
            </div>
          </div>

          {/* Control Scheme, Fullscreen, Language */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="pixel-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#24170f]">
                <Gamepad2 className="w-4 h-4 text-[#8f4a07]" />
                Kontrol Gerak
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'wasd', label: 'WASD' },
                    { id: 'arrows', label: 'Panah' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDraftSettings({ ...draftSettings, controlScheme: c.id });
                    }}
                    className={`py-2 text-xs font-bold cursor-pointer ${
                      draftSettings.controlScheme === c.id
                        ? 'pixel-btn-primary'
                        : 'pixel-box-inner text-[#4a3323]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pixel-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#24170f]">
                <Globe className="w-4 h-4 text-[#8f4a07]" />
                Bahasa Teks
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'id', label: 'Indonesia' },
                    { id: 'en', label: 'English' },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setDraftSettings({ ...draftSettings, language: lang.id });
                    }}
                    className={`py-2 text-xs font-bold cursor-pointer ${
                      draftSettings.language === lang.id
                        ? 'pixel-btn-primary'
                        : 'pixel-box-inner text-[#4a3323]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pixel-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#24170f]">
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4 text-[#8f4a07]" />
                ) : (
                  <Maximize2 className="w-4 h-4 text-[#8f4a07]" />
                )}
                Layar Penuh
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="pixel-btn-cream w-full py-2 text-xs font-bold cursor-pointer"
              >
                {isFullscreen ? 'Keluar Layar Penuh' : 'Aktifkan Layar Penuh'}
              </button>
            </div>
          </div>

<div className="flex flex-wrap items-center justify-between gap-3 pixel-card p-4">
            <div className="text-xs font-medium text-[#593f2b]">
              {savedMessage
                ? 'Pengaturan berhasil disimpan.'
                : hasUnsavedChanges
                  ? 'Ada perubahan yang belum disimpan.'
                  : 'Semua pengaturan sudah tersimpan.'}
            </div>
            <button
              type="button"
              onClick={saveSettings}
              disabled={!hasUnsavedChanges}
              className="pixel-btn-primary px-6 py-3 text-sm font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Simpan Pengaturan
            </button>
          </div>

          {/* Reset Progress Section */}
          <div className="bg-[#f8d7da] border-3 border-[#2b1d14] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[#842029]">Reset Progres Petualangan</div>
              <div className="text-xs font-medium text-[#6e1a22]">
                Menghapus saldo XP, koleksi item, level terbuka, dan riwayat misi.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setConfirmReset(true);
              }}
              className="pixel-btn-red inline-flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Progres
            </button>
          </div>

          {resetDoneMsg && (
            <div className="text-xs font-bold text-[#1d6b42]">
              Progres permainan telah dikembalikan ke awal.
            </div>
          )}
        </div>
      </div>

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="max-w-md w-full pixel-box p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#9e2420]">
              <AlertTriangle className="w-6 h-6" />
              <h2 className="font-display text-sm text-[#24170f]">
                Konfirmasi Reset Progres
              </h2>
            </div>
            <p className="text-xs text-[#4a3323] leading-relaxed font-medium">
              Apakah Anda yakin ingin menghapus seluruh progres XP, koleksi pakaian adat, dan level yang telah diselesaikan? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setConfirmReset(false);
                }}
                className="pixel-btn-cream px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playError();
                  onResetProgress();
                  setConfirmReset(false);
                  setResetDoneMsg(true);
                }}
                className="pixel-btn-red px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Ya, Reset Semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
