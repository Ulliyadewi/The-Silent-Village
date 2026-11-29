import { Coins } from 'lucide-react';
import { XpGainEvent } from '../game/types';

interface XpBadgeProps {
  xp: number;
  recentGains: XpGainEvent[];
}

export function XpBadge({ xp, recentGains }: XpBadgeProps) {
  return (
    <div className="relative inline-flex items-center gap-2.5 px-4 py-2 pixel-box-tight select-none">
      <div className="w-8 h-8 bg-[#f0b840] pixel-icon-frame flex items-center justify-center text-[#24170f]">
        <Coins className="w-4 h-4" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-[11px] font-bold text-[#6e4b2c]">Saldo XP</span>
        <span className="text-base font-bold text-[#24170f] font-mono-tabular">
          {xp.toLocaleString('id-ID')} XP
        </span>
      </div>

      {/* Floating animated XP delta */}
      <div className="pointer-events-none absolute -bottom-9 right-0 flex flex-col items-end gap-1">
        {recentGains.map((g) => (
          <div
            key={g.id}
            className="animate-xp-delta px-2.5 py-1 pixel-btn-green text-xs font-bold font-mono-tabular whitespace-nowrap"
          >
            +{g.amount} XP · {g.reason}
          </div>
        ))}
      </div>
    </div>
  );
}
