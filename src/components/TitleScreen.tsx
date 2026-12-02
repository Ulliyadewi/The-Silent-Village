import { useEffect } from 'react';
import { soundEngine } from '../game/sound';

interface TitleScreenProps {
  onEnterMenu: () => void;
}

export function TitleScreen({ onEnterMenu }: TitleScreenProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.unlockAudio();
        soundEngine.playClick();
        onEnterMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEnterMenu]);

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 md:p-8 pointer-events-none select-none">
      {/* Top quiet cultural subtitle in cream pixel plaque */}
      <div className="flex items-center justify-between gap-3">
        <div className="pixel-box-tight px-3 py-1.5 text-xs font-bold text-[#6e3a0a]">
          A Journey Through Indonesian Culture
        </div>
        <div className="hidden sm:block pixel-box-tight px-3 py-1.5 text-xs font-bold text-[#3f2b1d]">
          Jawa · Minangkabau · Bali
        </div>
      </div>

      {/* Compact Centered Cream Pixel Hero Box */}
      <div className="relative my-auto max-w-md w-full mx-auto text-center flex flex-col items-center gap-3 px-5 py-5 md:px-7 md:py-6 pixel-box pointer-events-auto">
        {/* Stepped 8-bit Corner Studs */}
        <span className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 bg-[#8f4a07]" />
        <span className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 bg-[#8f4a07]" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-2 h-2 bg-[#8f4a07]" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 bg-[#8f4a07]" />

        <img
          src="https://raw.githubusercontent.com/Ulliyadewi/The-Silent-Village/main/logo_title.png"
          alt="The Silent Village"
          className="w-[min(100%,280px)] max-h-[150px] object-contain drop-shadow-[3px_4px_0_rgba(43,29,20,0.35)]"
          draggable={false}
        />

        <div className="w-36 h-1 bg-[#2b1d14]" />

        <p className="text-sm md:text-base text-[#3a2619] font-bold text-balance">
          &ldquo;When the world is quiet, hands tell the story.&rdquo;
        </p>

        <p className="text-xs text-[#593f2b] leading-relaxed font-medium">
          Jelajahi desa adat Nusantara dalam dunia 3D Pixel Art, pelajari bahasa isyarat BISINDO, dan kumpulkan XP bersama Alex.
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.unlockAudio();
            soundEngine.playClick();
            onEnterMenu();
          }}
          className="mt-1 pixel-btn-primary px-6 py-2.5 font-display font-bold text-xs sm:text-sm tracking-wide cursor-pointer whitespace-nowrap"
        >
          Masuk ke Menu Utama
        </button>

        <div className="text-[11px] font-semibold text-[#664b36]">
          Enter / Klik Mulai · WASD · Spasi Lompat · E Interaksi
        </div>
      </div>

      {/* Bottom pixel bar */}
      <div className="flex justify-center">
        <div className="pixel-box-tight px-3 py-1 text-[11px] font-bold text-[#4a3323]">
          3D Cultural Adventure &amp; BISINDO Learning Experience
        </div>
      </div>
    </div>
  );
}
