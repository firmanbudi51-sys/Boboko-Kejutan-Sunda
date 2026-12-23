import { Award, Trophy } from 'lucide-react';
import {
  AWARDING_COIN_TARGET,
  RANK_TIERS,
  formatCoins,
  getNextRank,
  getRankForLevel,
  type RankEntry,
} from '../gameData';

interface RankModalProps {
  playerName: string;
  playerLevel: number;
  coins: number;
  masteredCount: number;
  totalConversations: number;
  rankBoard: RankEntry[];
  onClose: () => void;
}

export function RankModal({
  playerName,
  playerLevel,
  coins,
  masteredCount,
  totalConversations,
  rankBoard,
  onClose,
}: RankModalProps) {
  const currentRank = getRankForLevel(playerLevel);
  const nextRank = getNextRank(playerLevel);
  const levelPct = nextRank
    ? Math.min(
        100,
        Math.round(
          ((playerLevel - currentRank.minLevel) /
            Math.max(1, nextRank.minLevel - currentRank.minLevel)) *
            100
        )
      )
    : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e140b]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-modal-title"
    >
      <div className="animate-modal-rise flex max-h-[88svh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border-2 border-[#6b451c] bg-[#fbf7ee] shadow-2xl sm:rounded-[28px]">
        {/* Header */}
        <div className="bamboo-weave-dark flex items-center justify-between gap-3 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-amber-200" />
            <div>
              <h2 id="rank-modal-title" className="font-display text-lg font-extrabold">
                Rank Semua Level
              </h2>
              <p className="text-xs text-[#fef3c7] tabular-nums">
                {currentRank.emoji} {currentRank.title} · Lv.{playerLevel} · {formatCoins(coins)} koin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#4d2f12]/40 text-lg font-bold text-white hover:bg-[#4d2f12]/65"
            aria-label="Tutup papan rank"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Ringkasan Rank Pemain Aktif */}
          <div className="rounded-2xl border-2 border-[#c79d5e] bg-[#fffdf8] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-100 to-amber-300 text-3xl shadow-sm">
                <span aria-hidden="true">{currentRank.emoji}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#7a5228]">{playerName}</div>
                <div className="font-display text-xl font-extrabold leading-tight text-[#2b1d12]">
                  {currentRank.title}
                </div>
                <div className="text-xs font-semibold text-emerald-800 tabular-nums">
                  Lv.{playerLevel} · {formatCoins(coins)} / {formatCoins(AWARDING_COIN_TARGET)} koin awarding
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#6b4824] tabular-nums">
                <span>
                  {nextRank
                    ? `Menuju ${nextRank.title} (Lv.${nextRank.minLevel})`
                    : 'Rank tertinggi telah tercapai!'}
                </span>
                <span>{levelPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6d5b6]">
                <div
                  className="h-full origin-left rounded-full bg-emerald-700 transition-transform duration-300"
                  style={{ transform: `scaleX(${levelPct / 100})` }}
                />
              </div>
            </div>
          </div>

          {/* Daftar Semua Tingkatan Rank */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 font-display text-base font-extrabold text-[#3d2610]">
              <Award className="h-4 w-4 text-[#c85527]" />
              <span>Daftar Tingkatan Rank</span>
            </h3>
            <div className="divide-y divide-[#e3cfa8] overflow-hidden rounded-2xl border border-[#d9bf93] bg-[#fffdf8]">
              {RANK_TIERS.map((tier) => {
                const isCurrent = tier.id === currentRank.id;
                const isReached = playerLevel >= tier.minLevel;
                const levelLabel = tier.maxLevel
                  ? `Lv.${tier.minLevel}–${tier.maxLevel}`
                  : `Lv.${tier.minLevel}+`;

                return (
                  <div
                    key={tier.id}
                    className={`flex items-center gap-3 px-3.5 py-2.5 ${
                      isCurrent ? 'bg-amber-50' : ''
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {tier.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-sm font-extrabold text-[#2b1d12]">
                          {tier.title}
                        </span>
                        <span className="text-xs font-semibold text-[#755027] tabular-nums">
                          · {levelLabel}
                        </span>
                        {isCurrent && (
                          <span className="text-[11px] font-extrabold text-[#c85527]">
                            · Posisimu
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6a4c2b]">{tier.description}</p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-extrabold ${
                        isReached ? 'text-emerald-700' : 'text-[#9d815d]'
                      }`}
                    >
                      {isReached ? 'Tercapai' : 'Belum'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Papan Peringkat Pemain (Semua yang Mengerjakan) */}
          <section>
            <h3 className="mb-2.5 font-display text-base font-extrabold text-[#3d2610]">
              Peringkat Pemain
            </h3>
            <div className="divide-y divide-[#e3cfa8] overflow-hidden rounded-2xl border border-[#d9bf93] bg-[#fffdf8]">
              {rankBoard.length === 0 ? (
                <div className="px-4 py-4 text-center text-xs text-[#6e5030]">
                  Data peringkat akan muncul otomatis saat kamu bermain.
                </div>
              ) : (
                rankBoard.slice(0, 15).map((entry, idx) => {
                  const isMe =
                    entry.playerName.trim().toLowerCase() === playerName.trim().toLowerCase();
                  return (
                    <div
                      key={`${entry.playerName}_${idx}`}
                      className={`flex items-center gap-3 px-3.5 py-2.5 ${
                        isMe ? 'bg-emerald-50/70' : ''
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                          idx === 0
                            ? 'bg-amber-400 text-[#3b220d]'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-900'
                            : idx === 2
                            ? 'bg-orange-300 text-[#3b220d]'
                            : 'bg-[#efe2c6] text-[#5d3d1c]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-sm font-extrabold text-[#2b1d12]">
                          {entry.playerName}
                          {isMe ? ' (Kamu)' : ''}
                        </div>
                        <div className="text-[11px] font-semibold text-[#6f4f2b] tabular-nums">
                          {entry.rankEmoji} {entry.rankTitle} · Lv.{entry.level} ·{' '}
                          {entry.masteredCount}/{entry.totalConversations || totalConversations} ngobrol
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-display text-sm font-extrabold text-amber-800 tabular-nums">
                        {formatCoins(entry.coins)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <p className="mt-2 text-center text-[11px] text-[#75532c]">
              Peringkat disusun berdasarkan koin tertinggi, level, dan percakapan dikuasai ({masteredCount}/{totalConversations} saat ini).
            </p>
          </section>
        </div>

        <div className="border-t border-[#e0c89f] bg-[#f6ecd7] p-4">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#c85527] px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#8a3212]"
          >
            Kembali Bermain
          </button>
        </div>
      </div>
    </div>
  );
}
