import { ConfettiBurst } from './ConfettiBurst';
import { AUTHOR_NAME, AWARDING_COIN_TARGET, formatCoins } from '../gameData';

interface VictoryModalProps {
  coins: number;
  totalCorrect: number;
  totalBobokoOpened: number;
  totalConversations: number;
  onOpenAwarding: () => void;
  onContinue: () => void;
  onReset: () => void;
}

export function VictoryModal({
  coins,
  totalCorrect,
  totalBobokoOpened,
  totalConversations,
  onOpenAwarding,
  onContinue,
  onReset,
}: VictoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140b]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="animate-modal-rise relative w-full max-w-md overflow-hidden rounded-[28px] border-2 border-amber-700 bg-[#fbf7ee] p-6 text-center shadow-[0_24px_60px_rgba(30,20,10,0.42)]">
        <div className="pointer-events-none absolute inset-x-0 top-16">
          <ConfettiBurst seed={777} isGold count={38} radius={165} />
        </div>

        <div className="relative z-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-yellow-200 to-amber-400 text-5xl shadow-[0_8px_18px_rgba(180,83,9,0.3)]">
            🏆
          </div>

          <h2
            id="victory-title"
            className="mt-4 font-display text-3xl font-extrabold leading-tight text-[#2b1d12] text-balance"
          >
            Wilujeng! Kamu Menang
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5c3f24]">
            Semua {totalConversations} percakapan bahasa Sunda sudah berhasil dijawab dengan benar. Hatur nuhun sudah bermain!
          </p>

          <div className="mt-5 grid grid-cols-3 divide-x divide-[#d9be94] rounded-2xl border border-[#d9be94] bg-[#fffdf8] py-3 tabular-nums">
            <div className="px-2">
              <div className="font-display text-xl font-extrabold text-amber-700">
                {formatCoins(coins)}
              </div>
              <div className="text-[11px] font-semibold text-[#6b4824]">Koin</div>
            </div>
            <div className="px-2">
              <div className="font-display text-xl font-extrabold text-emerald-700">
                {totalCorrect}
              </div>
              <div className="text-[11px] font-semibold text-[#6b4824]">Benar</div>
            </div>
            <div className="px-2">
              <div className="font-display text-xl font-extrabold text-[#c85527]">
                {totalBobokoOpened}
              </div>
              <div className="text-[11px] font-semibold text-[#6b4824]">Boboko</div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={onOpenAwarding}
              className="btn-3d-primary flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#c85527] px-5 py-3 text-base font-extrabold text-white"
            >
              {coins >= AWARDING_COIN_TARGET
                ? '📜 Buka & Unduh Awarding'
                : `🔒 Awarding (Butuh ${formatCoins(AWARDING_COIN_TARGET)} koin)`}
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl border-2 border-[#b88f54] bg-[#f4e7ce] px-5 py-2.5 text-sm font-bold text-[#5d3a16] transition-colors hover:bg-[#ebd7b1]"
            >
              Lanjut Koleksi Warga
            </button>
            <button
              type="button"
              onClick={onReset}
              className="flex min-h-[42px] w-full items-center justify-center rounded-xl px-5 py-2 text-xs font-bold text-[#755029] hover:bg-[#efe3c8]"
            >
              Main Dari Awal
            </button>
          </div>

          <p className="mt-3 text-[11px] font-medium text-[#7b5832]">
            Author: {AUTHOR_NAME}
          </p>
        </div>
      </div>
    </div>
  );
}
