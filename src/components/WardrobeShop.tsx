import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Coins,
  Eye,
  Lock,
  RotateCcw,
  RotateCw,
  Shirt,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { WARDROBE_ITEMS } from '../game/data';
import {
  EquippedLoadout,
  ItemCategory,
  PlayerProgress,
  WardrobeItem,
  XpGainEvent,
} from '../game/types';
import { XpBadge } from './XpBadge';
import { soundEngine } from '../game/sound';

interface WardrobeShopProps {
  progress: PlayerProgress;
  recentGains: XpGainEvent[];
  previewLoadout: EquippedLoadout;
  onPreviewChange: (loadout: EquippedLoadout) => void;
  onEquipItem: (item: WardrobeItem) => void;
  onPurchaseItem: (item: WardrobeItem) => boolean;
  onRotatePreview?: (deltaYaw: number) => void;
  onBack: () => void;
  backLabel?: string;
}

const CATEGORIES: ('Semua' | ItemCategory)[] = [
  'Semua',
  'Atasan',
  'Bawahan',
  'Set Pakaian Adat',
  'Penutup Kepala',
  'Aksesori',
  'Item Khusus',
];

export function WardrobeShop({
  progress,
  recentGains,
  previewLoadout,
  onPreviewChange,
  onEquipItem,
  onPurchaseItem,
  onRotatePreview,
  onBack,
  backLabel = 'Kembali ke Menu',
}: WardrobeShopProps) {
  const [tab, setTab] = useState<'collection' | 'shop'>('shop');
  const [category, setCategory] = useState<'Semua' | ItemCategory>('Semua');
  const [confirmItem, setConfirmItem] = useState<WardrobeItem | null>(null);
  const [notice, setNotice] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);

  const isOwned = (id: string) => progress.ownedItemIds.includes(id);

  const isEquipped = (item: WardrobeItem) => {
    const eq = progress.equipped;
    if (item.category === 'Set Pakaian Adat') return eq.fullSet === item.id;
    if (eq.fullSet) return false;
    if (item.category === 'Atasan') return eq.top === item.id;
    if (item.category === 'Bawahan') return eq.bottom === item.id;
    if (item.category === 'Penutup Kepala') return eq.headgear === item.id;
    if (item.category === 'Aksesori') return eq.accessory === item.id;
    if (item.category === 'Item Khusus') {
      if (item.id === 'spc-mahkota-cempaka') return eq.headgear === item.id;
      return eq.accessory === item.id;
    }
    return false;
  };

  const applyItemToLoadout = (base: EquippedLoadout, item: WardrobeItem): EquippedLoadout => {
    const next = { ...base };
    if (item.category === 'Set Pakaian Adat') {
      next.fullSet = next.fullSet === item.id ? null : item.id;
    } else if (item.category === 'Atasan') {
      next.fullSet = null;
      next.top = item.id;
    } else if (item.category === 'Bawahan') {
      next.fullSet = null;
      next.bottom = item.id;
    } else if (item.category === 'Penutup Kepala') {
      next.fullSet = null;
      next.headgear = next.headgear === item.id ? null : item.id;
    } else if (item.category === 'Aksesori') {
      next.fullSet = null;
      next.accessory = next.accessory === item.id ? null : item.id;
    } else if (item.category === 'Item Khusus') {
      next.fullSet = null;
      if (item.id === 'spc-mahkota-cempaka') {
        next.headgear = next.headgear === item.id ? null : item.id;
      } else {
        next.accessory = next.accessory === item.id ? null : item.id;
      }
    }
    return next;
  };

  const handleTryOn = (item: WardrobeItem) => {
    soundEngine.playClick();
    setPreviewItemId(item.id);
    onPreviewChange(applyItemToLoadout(progress.equipped, item));
  };

  const handleResetPreview = () => {
    soundEngine.playClick();
    setPreviewItemId(null);
    onPreviewChange(progress.equipped);
  };

  const handleRequestBuy = (item: WardrobeItem) => {
    if (progress.xp < item.price) {
      soundEngine.playError();
      setNotice({
        type: 'error',
        text: `XP tidak cukup! Butuh ${(item.price - progress.xp).toLocaleString('id-ID')} XP lagi.`,
      });
      return;
    }
    soundEngine.playClick();
    setNotice(null);
    setConfirmItem(item);
  };

  const handleConfirmPurchase = () => {
    if (!confirmItem) return;
    const ok = onPurchaseItem(confirmItem);
    if (ok) {
      soundEngine.playPurchase();
      setNotice({
        type: 'success',
        text: `${confirmItem.name} masuk ke Koleksi Item!`,
      });
      setConfirmItem(null);
    }
  };

  const filteredItems = WARDROBE_ITEMS.filter((item) => {
    if (category !== 'Semua' && item.category !== category) return false;
    if (tab === 'shop') return !item.rewardOnly && item.price > 0;
    return true;
  });

  const sortedItems =
    tab === 'collection'
      ? [...filteredItems].sort((a, b) => Number(isOwned(b.id)) - Number(isOwned(a.id)))
      : filteredItems;

  return (
    <div className="relative z-10 w-full h-full flex flex-col-reverse md:flex-row justify-between p-3 md:p-5 gap-4 pointer-events-none">
      {/* Compact Left Side Panel: Item & Kustomisasi Alex */}
      <div className="w-full md:w-[375px] lg:w-[410px] h-[54vh] md:h-full shrink-0 flex flex-col pixel-box p-3.5 md:p-4 pointer-events-auto overflow-hidden">
        {/* Top Bar inside compact drawer */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#c9b07e]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPreviewChange(progress.equipped);
              onBack();
            }}
            className="pixel-btn-cream inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#8f4a07]" />
            {backLabel}
          </button>

          <XpBadge xp={progress.xp} recentGains={recentGains} />
        </div>

        {/* Compact Title */}
        <div className="pt-2.5 pb-1">
          <h1 className="font-display font-bold text-sm text-[#24170f]">
            Kustomisasi MC Alex
          </h1>
          <p className="text-[11px] font-semibold text-[#593f2b]">
            Pilih item di sini, lihat langsung di MC sebelah kanan
          </p>
        </div>

        {/* Tabs: Toko Item vs Koleksi Item */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="inline-flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab('shop');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                tab === 'shop' ? 'pixel-btn-primary' : 'pixel-btn-cream'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Toko Item
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab('collection');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                tab === 'collection' ? 'pixel-btn-primary' : 'pixel-btn-cream'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              Koleksi ({progress.ownedItemIds.length}/{WARDROBE_ITEMS.length})
            </button>
          </div>

          {previewItemId && (
            <button
              type="button"
              onClick={handleResetPreview}
              className="pixel-btn-cream inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3 h-3 text-[#8f4a07]" />
              Reset
            </button>
          )}
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 custom-scroll shrink-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCategory(cat);
              }}
              className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'pixel-btn-primary'
                  : 'pixel-box-inner text-[#4a3323] hover:bg-[#f0dfba]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Notification Banner */}
        {notice && (
          <div
            className={`mt-1.5 px-3 py-2 text-[11px] font-bold flex items-center gap-2 border-2 border-[#2b1d14] shrink-0 ${
              notice.type === 'error'
                ? 'bg-[#f8d7da] text-[#842029]'
                : 'bg-[#d1e7dd] text-[#0f5132]'
            }`}
          >
            {notice.type === 'error' ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Compact Single-Column Scrollable Item List */}
        <div className="mt-2.5 flex-1 overflow-y-auto custom-scroll pr-1 flex flex-col gap-2.5">
          {sortedItems.map((item) => {
            const owned = isOwned(item.id);
            const equipped = isEquipped(item);
            const isPreviewing = previewItemId === item.id;

            return (
              <div
                key={item.id}
                className={`p-3 flex flex-col gap-2 ${
                  equipped
                    ? 'pixel-card border-[#1d6b42]! bg-[#e7f5ec]!'
                    : isPreviewing
                      ? 'pixel-card border-[#8f4a07]! bg-[#fff5d6]!'
                      : 'pixel-card'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 pixel-icon-frame shrink-0 flex items-center justify-center mt-0.5"
                    style={{
                      background: `linear-gradient(135deg, ${item.primaryColor} 50%, ${item.secondaryColor} 50%)`,
                    }}
                  >
                    {!owned && <Lock className="w-3 h-3 text-white drop-shadow" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-xs md:text-sm text-[#24170f] truncate">
                      {item.name}
                    </h3>
                    <div className="text-[11px] font-semibold text-[#6e4b2c]">
                      {item.category} · {item.origin}
                    </div>
                    <p className="text-[11px] text-[#4a3323] leading-snug mt-1">
                      {item.description}
                    </p>
                    {item.rewardOnly && (
                      <div className="text-[11px] font-bold text-[#8f4a07] flex items-center gap-1 mt-1">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{item.rewardSource}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t-2 border-[#d5bd8a]">
                  <button
                    type="button"
                    onClick={() => handleTryOn(item)}
                    className="pixel-btn-cream inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3 h-3 text-[#8f4a07]" />
                    Coba
                  </button>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPreviewItemId(null);
                        onEquipItem(item);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                        equipped ? 'pixel-btn-green' : 'pixel-btn-primary'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {equipped ? 'Dipakai' : 'Gunakan'}
                    </button>
                  ) : item.rewardOnly ? (
                    <span className="text-[11px] text-[#6e5641] font-bold">
                      Terkunci (Reward)
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestBuy(item)}
                      className="pixel-btn-primary inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap font-mono-tabular"
                    >
                      <Coins className="w-3 h-3" />
                      Beli {item.price} XP
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Side Open 3D MC Alex Preview Info & Quick Rotate Controls */}
      <div className="flex-1 flex flex-col justify-between items-end pointer-events-none">
        <div className="pixel-box-tight px-3.5 py-2 text-right pointer-events-auto">
          <div className="text-xs font-bold text-[#8f4a07]">
            Tampilan MC Alex
          </div>
          <div className="text-[11px] font-bold text-[#24170f] mt-0.5">
            {previewLoadout.fullSet
              ? `Set: ${WARDROBE_ITEMS.find((i) => i.id === previewLoadout.fullSet)?.name}`
              : `${WARDROBE_ITEMS.find((i) => i.id === previewLoadout.top)?.name} · ${WARDROBE_ITEMS.find((i) => i.id === previewLoadout.bottom)?.name}`}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 pixel-box-tight px-3 py-2 pointer-events-auto">
          <span className="text-[11px] font-bold text-[#4a3323]">
            Geser layar atau putar Alex:
          </span>
          {onRotatePreview && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onRotatePreview(-0.55);
                }}
                className="pixel-btn-cream p-1.5 cursor-pointer"
                aria-label="Putar kiri"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#24170f]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onRotatePreview(0.55);
                }}
                className="pixel-btn-cream p-1.5 cursor-pointer"
                aria-label="Putar kanan"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#24170f]" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Purchase Confirmation Modal */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 pointer-events-auto">
          <div className="max-w-md w-full pixel-box p-6 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#8f4a07]">
                Konfirmasi Pembelian Item
              </div>
              <h2 className="font-display font-bold text-sm md:text-base text-[#24170f]">
                Beli {confirmItem.name}?
              </h2>
            </div>

            <p className="text-xs text-[#4a3323] leading-relaxed font-medium">
              {confirmItem.description} Item ini berasal dari budaya{' '}
              <strong className="text-[#24170f]">{confirmItem.origin}</strong> dan akan langsung masuk ke Koleksi Item Anda.
            </p>

            <div className="pixel-box-inner p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-[#593f2b]">Saldo XP Saat Ini</span>
                <span className="font-mono-tabular font-bold text-[#24170f]">
                  {progress.xp} XP
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#593f2b]">Harga Item</span>
                <span className="font-mono-tabular font-bold text-[#8f4a07]">
                  -{confirmItem.price} XP
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t-2 border-[#c9b07e]">
                <span className="font-semibold text-[#593f2b]">Sisa Saldo Setelah Beli</span>
                <span className="font-mono-tabular font-bold text-[#1d6b42]">
                  {progress.xp - confirmItem.price} XP
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setConfirmItem(null);
                }}
                className="pixel-btn-cream px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="pixel-btn-primary px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Konfirmasi Beli
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
