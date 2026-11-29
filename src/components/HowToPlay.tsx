import {
  ArrowLeft,
  ArrowUpCircle,
  BookOpen,
  Coins,
  Compass,
  Gamepad2,
  HandHeart,
  HelpCircle,
  KeyRound,
  MessageSquare,
  Shirt,
  Smartphone,
  Target,
} from 'lucide-react';
import { soundEngine } from '../game/sound';

interface HowToPlayProps {
  onBack: () => void;
}

const GUIDE_ITEMS = [
  {
    num: '01',
    title: 'Tujuan Permainan',
    desc: 'Jelajahi tiga wilayah budaya Indonesia (Jawa, Minangkabau, dan Bali), pelajari kosakata BISINDO dari warga adat, kumpulkan benda bersejarah, dan raih XP untuk mengoleksi pakaian adat Alex.',
    icon: Target,
  },
  {
    num: '02',
    title: 'Cara Menggerakkan Alex',
    desc: 'Gunakan tombol W, A, S, D (atau Tombol Panah di Pengaturan) pada komputer untuk berjalan menyusuri jalan setapak dan jembatan. Pada HP, gunakan joystick virtual di kiri bawah layar.',
    icon: Gamepad2,
  },
  {
    num: '03',
    title: 'Cara Melompat',
    desc: 'Tekan tombol Spasi pada keyboard atau ketuk tombol Lompat pada layar sentuh HP untuk melompati tepian batu, undakan pendopo, atau jembatan lengkung.',
    icon: ArrowUpCircle,
  },
  {
    num: '04',
    title: 'Cara Berinteraksi dengan NPC',
    desc: 'Dekati Pak Joko (Jawa), Uni Sari (Minangkabau), atau Bli Made (Bali) hingga muncul petunjuk di bawah layar, lalu tekan tombol E atau ketuk tombol Interaksi.',
    icon: MessageSquare,
  },
  {
    num: '05',
    title: 'Cara Mempelajari BISINDO',
    desc: 'Setiap NPC mengajarkan isyarat BISINDO bertema wilayahnya. Anda juga dapat membuka Kamus BISINDO kapan saja melalui Menu Utama maupun Menu Jeda.',
    icon: HandHeart,
  },
  {
    num: '06',
    title: 'Cara Menyelesaikan Misi',
    desc: 'Selesaikan dialog pelajaran isyarat dengan tokoh adat, temukan 2 benda budaya tersembunyi di wilayah tersebut, dan selesaikan kuis BISINDO (+150 XP bonus misi).',
    icon: Compass,
  },
  {
    num: '07',
    title: 'Cara Mengikuti Kuis',
    desc: 'Setelah berlatih gerakan isyarat bersama NPC, ikuti kuis interaktif. Menjawab benar langsung memberi +100 XP; memakai petunjuk tetap memberi +50 XP saat benar.',
    icon: HelpCircle,
  },
  {
    num: '08',
    title: 'Cara Mengumpulkan XP',
    desc: 'XP diperoleh dari kuis (+100/+50 XP), misi selesai (+150 XP), menemukan objek tersembunyi (+25 XP), dan menuntaskan level (+200 XP).',
    icon: Coins,
  },
  {
    num: '09',
    title: 'Cara Membeli & Menggunakan Item',
    desc: 'Buka menu Item & Kustomisasi MC. Coba pakaian adat langsung pada model 3D Alex sebelum membeli dengan XP, lalu pakai item dari tab Koleksi Item.',
    icon: Shirt,
  },
  {
    num: '10',
    title: 'Cara Membuka Wilayah Baru',
    desc: 'Menyelesaikan misi dan kuis di Kampung Jawa membuka akses menuju Nagari Minangkabau (Level 2), lalu berlanjut menuju Desa Adat Bali (Level 3).',
    icon: KeyRound,
  },
];

export function HowToPlay({ onBack }: HowToPlayProps) {
  return (
    <div className="relative z-10 w-full h-full flex flex-col p-4 md:p-8 overflow-y-auto custom-scroll">
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-5 pb-8">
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
                Cara Bermain The Silent Village
              </h1>
              <p className="text-xs font-semibold text-[#593f2b] mt-0.5">
                Panduan petualangan, kontrol desktop &amp; ponsel, serta sistem XP
              </p>
            </div>
          </div>
        </div>

        {/* Desktop & Mobile Controls Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="pixel-box p-5 flex items-start gap-4">
            <div className="w-11 h-11 bg-[#f0b840] pixel-icon-frame text-[#24170f] flex items-center justify-center shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div className="space-y-2 text-xs text-[#4a3323]">
              <h2 className="font-display text-xs md:text-sm text-[#24170f]">
                Kontrol Desktop
              </h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-semibold">
                <span className="text-[#6e4b2c]">Jalan:</span>
                <span className="font-mono-tabular text-[#24170f] font-bold">W A S D / Panah</span>
                <span className="text-[#6e4b2c]">Lompat:</span>
                <span className="font-mono-tabular text-[#24170f] font-bold">Spasi</span>
                <span className="text-[#6e4b2c]">Interaksi / Ambil:</span>
                <span className="font-mono-tabular text-[#24170f] font-bold">Tombol E / Klik</span>
                <span className="text-[#6e4b2c]">Menu Jeda:</span>
                <span className="font-mono-tabular text-[#24170f] font-bold">Esc</span>
              </div>
            </div>
          </div>

          <div className="pixel-box p-5 flex items-start gap-4">
            <div className="w-11 h-11 bg-[#3f915c] pixel-icon-frame text-[#fffaf0] flex items-center justify-center shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="space-y-2 text-xs text-[#4a3323]">
              <h2 className="font-display text-xs md:text-sm text-[#24170f]">
                Kontrol HP / Sentuh
              </h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-semibold">
                <span className="text-[#6e4b2c]">Arah Gerak:</span>
                <span className="text-[#24170f] font-bold">Pad arah kiri bawah</span>
                <span className="text-[#6e4b2c]">Lompat:</span>
                <span className="text-[#24170f] font-bold">Tombol Lompat kanan</span>
                <span className="text-[#6e4b2c]">Bicara / Ambil:</span>
                <span className="text-[#24170f] font-bold">Tombol Interaksi kanan</span>
                <span className="text-[#6e4b2c]">Putar Preview Alex:</span>
                <span className="text-[#24170f] font-bold">Geser layar horizontal</span>
              </div>
            </div>
          </div>
        </div>

        {/* 10 Illustrated Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="pixel-box p-4 flex items-start gap-4"
              >
                <div className="w-11 h-11 bg-[#ead7ad] pixel-icon-frame text-[#8f4a07] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#8f4a07]">
                      {item.num}.
                    </span>
                    <h3 className="font-bold text-sm md:text-base text-[#24170f]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#4a3323] leading-relaxed font-medium">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="pixel-btn-primary inline-flex items-center gap-2 px-6 py-3 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            Kembali ke Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}
