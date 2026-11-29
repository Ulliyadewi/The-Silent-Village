import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { BISINDO_CATEGORIES, BISINDO_ENTRIES } from '../game/bisindoData';
import { BisindoCategory, BisindoEntry } from '../game/types';
import { BisindoSignViewer } from './BisindoSignViewer';
import { soundEngine } from '../game/sound';

interface BisindoDictionaryProps {
  learnedSigns: string[];
  onMarkLearned: (id: string) => void;
  onBack: () => void;
  backLabel?: string;
}

export function BisindoDictionary({
  learnedSigns,
  onMarkLearned,
  onBack,
  backLabel = 'Kembali ke Menu',
}: BisindoDictionaryProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<'Semua' | BisindoCategory>('Semua');
  const [selectedEntry, setSelectedEntry] = useState<BisindoEntry>(BISINDO_ENTRIES[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BISINDO_ENTRIES.filter((entry) => {
      if (selectedCat !== 'Semua' && entry.category !== selectedCat) return false;
      if (!q) return true;
      return (
        entry.word.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCat]);

  const isLearned = learnedSigns.includes(selectedEntry.id);

  return (
    <div className="relative z-10 w-full h-full flex flex-col p-4 md:p-8 overflow-hidden">
      <div className="max-w-6xl w-full h-full mx-auto pixel-box p-5 md:p-6 flex flex-col gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#c9b07e] shrink-0">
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
                Kamus BISINDO Nusantara
              </h1>
              <p className="text-xs font-semibold text-[#593f2b] mt-0.5">
                Bahasa Isyarat Indonesia · {BISINDO_ENTRIES.length} kosakata dalam 10 kategori
              </p>
            </div>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#6e4b2c] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kosakata..."
              className="pixel-input w-full pl-9 pr-3 py-2 text-xs font-semibold placeholder:text-[#8c6b43]"
            />
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scroll shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedCat('Semua');
            }}
            className={`px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCat === 'Semua'
                ? 'pixel-btn-primary'
                : 'pixel-box-inner text-[#4a3323] hover:bg-[#f0dfba]'
            }`}
          >
            Semua Kategori
          </button>
          {BISINDO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedCat(cat);
              }}
              className={`px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCat === cat
                  ? 'pixel-btn-primary'
                  : 'pixel-box-inner text-[#4a3323] hover:bg-[#f0dfba]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main split: Word List + Sign Detail Viewer */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Vocabulary List */}
          <div className="md:col-span-5 overflow-y-auto custom-scroll pr-1 flex flex-col gap-2">
            {filtered.length === 0 ? (
              <div className="pixel-box-inner p-6 text-center text-xs font-semibold text-[#593f2b]">
                Tidak ada kosakata yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filtered.map((entry) => {
                const active = selectedEntry.id === entry.id;
                const mastered = learnedSigns.includes(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedEntry(entry);
                    }}
                    className={`w-full text-left px-4 py-3 cursor-pointer flex items-center justify-between gap-2 ${
                      active ? 'pixel-btn-primary' : 'pixel-card hover:bg-[#fff6de]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#24170f] truncate">
                        {entry.word}
                      </div>
                      <div className="text-[11px] font-semibold text-[#593f2b] truncate">
                        {entry.category} · {entry.english}
                      </div>
                    </div>
                    {mastered && (
                      <CheckCircle2 className="w-4 h-4 text-[#1d6b42] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Panel */}
          <div className="md:col-span-7 overflow-y-auto custom-scroll pr-1 flex flex-col gap-4">
            <div className="pixel-card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-[#8f4a07] font-bold">
                    {selectedEntry.category} · {selectedEntry.english}
                  </div>
                  <h2 className="font-display text-base md:text-lg text-[#24170f] mt-1">
                    {selectedEntry.word}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onMarkLearned(selectedEntry.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                    isLearned ? 'pixel-btn-green' : 'pixel-btn-primary'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {isLearned ? 'Sudah Dipelajari' : 'Tandai Dipelajari'}
                </button>
              </div>

              <BisindoSignViewer entry={selectedEntry} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="pixel-box-inner p-3.5 space-y-1">
                  <div className="text-[#8f4a07] font-bold">Arti Bahasa Indonesia</div>
                  <p className="text-[#24170f] font-medium leading-relaxed">{selectedEntry.meaning}</p>
                </div>
                <div className="pixel-box-inner p-3.5 space-y-1">
                  <div className="text-[#8f4a07] font-bold">Konteks Penggunaan</div>
                  <p className="text-[#4a3323] font-medium leading-relaxed">{selectedEntry.context}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
