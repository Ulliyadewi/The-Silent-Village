import {
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Settings,
  Shirt,
} from 'lucide-react';
import { PlayerProgress, ScreenRoute, XpGainEvent } from '../game/types';
import { XpBadge } from './XpBadge';
import { soundEngine } from '../game/sound';

interface MainMenuProps {
  progress: PlayerProgress;
  recentGains: XpGainEvent[];
  onNavigate: (route: ScreenRoute) => void;
}

function AlexCreamPixelAvatar() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="w-7 h-7"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Cream backdrop */}
      <rect width="16" height="16" fill="#f7ebd0" />
      {/* Dark pixel hair */}
      <rect x="4" y="1" width="8" height="2" fill="#2b1d14" />
      <rect x="3" y="2" width="10" height="2" fill="#2b1d14" />
      <rect x="3" y="4" width="2" height="2" fill="#2b1d14" />
      <rect x="11" y="4" width="2" height="2" fill="#2b1d14" />
      {/* Face */}
      <rect x="5" y="4" width="6" height="5" fill="#efc196" />
      {/* Eyes */}
      <rect x="6" y="5" width="1" height="2" fill="#24170f" />
      <rect x="9" y="5" width="1" height="2" fill="#24170f" />
      {/* Warm smile */}
      <rect x="7" y="8" width="2" height="1" fill="#9c513e" />
      {/* Cream explorer tunic + amber scarf collar */}
      <rect x="3" y="10" width="10" height="5" fill="#fff7e2" />
      <rect x="3" y="10" width="1" height="5" fill="#c9b07e" />
      <rect x="12" y="10" width="1" height="5" fill="#c9b07e" />
      <rect x="5" y="9" width="6" height="2" fill="#d98a1e" />
      <rect x="7" y="11" width="2" height="4" fill="#e6b450" />
    </svg>
  );
}

export function MainMenu({ progress, recentGains, onNavigate }: MainMenuProps) {
  const completedCount = progress.completedLevels.length;

  const menuItems: {
    route: ScreenRoute;
    title: string;
    subtitle: string;
    icon?: typeof BookOpen;
    useMcAvatar?: boolean;
    primary?: boolean;
  }[] = [
    {
      route: 'adventure',
      title: 'Mulai Petualangan',
      subtitle: progress.hasStarted
        ? `Lanjutkan atau pilih peta (${completedCount}/3 wilayah selesai)`
        : 'Mulai petualangan budaya dari Kampung Jawa (Level 1)',
      useMcAvatar: true,
      primary: true,
    },
    {
      route: 'how-to-play',
      title: 'Cara Bermain',
      subtitle: 'Panduan lengkap kontrol desktop/HP, misi, kuis & sistem XP',
      icon: HelpCircle,
    },
    {
      route: 'wardrobe',
      title: 'Item & Kustomisasi MC',
      subtitle: `Koleksi & Toko Pakaian Adat Alex (${progress.ownedItemIds.length} item dimiliki)`,
      icon: Shirt,
    },
    {
      route: 'dictionary',
      title: 'Kamus BISINDO',
      subtitle: `Pelajari gerakan isyarat resmi (${progress.learnedSigns.length} kosakata dikuasai)`,
      icon: BookOpen,
    },
    {
      route: 'settings',
      title: 'Pengaturan',
      subtitle: 'Audio gamelan, kualitas grafis 3D, sensitivitas & reset progres',
      icon: Settings,
    },
  ];

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between p-5 md:p-8 pointer-events-none">
      {/* Top Bar: Title Screen back button + XP Counter */}
      <div className="flex items-center justify-between gap-4 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('title');
          }}
          className="pixel-btn-cream inline-flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 text-[#8f4a07]" />
          Title Screen
        </button>

        <XpBadge xp={progress.xp} recentGains={recentGains} />
      </div>

      {/* Left-aligned Pixel RPG Menu Rail leaving right 3D village panorama open */}
      <div className="my-auto w-full max-w-[460px] flex flex-col gap-3 pointer-events-auto">
        <div className="pixel-box-tight px-5 py-3.5">
          <h1
            className="font-display font-bold text-lg md:text-xl text-[#24170f] leading-snug"
            style={{ textShadow: '2px 2px 0 #d9a13b' }}
          >
            THE SILENT VILLAGE
          </h1>
          <p className="text-xs md:text-sm font-bold text-[#7c4308] mt-1">
            A Journey Through Indonesian Culture · Menu Utama
          </p>
        </div>

        <nav className="flex flex-col gap-2.5" aria-label="Menu Utama">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  soundEngine.unlockAudio();
                  soundEngine.playClick();
                  onNavigate(item.route);
                }}
                className={`group text-left px-4 py-3 cursor-pointer flex items-center gap-3.5 ${
                  item.primary ? 'pixel-btn-primary' : 'pixel-btn-cream'
                }`}
              >
                <div
                  className={`w-10 h-10 pixel-icon-frame flex items-center justify-center shrink-0 ${
                    item.primary
                      ? 'bg-[#f7ebd0] text-[#24170f]'
                      : 'bg-[#ead7ad] text-[#7c4308] group-hover:bg-[#f0b840] group-hover:text-[#24170f]'
                  }`}
                >
                  {item.useMcAvatar ? (
                    <AlexCreamPixelAvatar />
                  ) : (
                    Icon && <Icon className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-sm leading-tight text-[#24170f]">
                    {item.title}
                  </div>
                  <div className="text-xs mt-1 truncate font-medium text-[#593f2b]">
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Clean spacer at bottom so 3D panorama stays unobstructed */}
      <div />
    </div>
  );
}
