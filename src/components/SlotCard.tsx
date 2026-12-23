import {
  BOBOKO_COST,
  BOBOKO_WAIT_SECONDS,
  CHAT_COOLDOWN_SECONDS,
  CHAT_REWARD,
  SELL_REWARD,
  formatCoins,
  getCharacterIncomePerSec,
  getCharacterTemplate,
  type SlotItem,
} from '../gameData';
import { BobokoBasket } from './BobokoBasket';
import { ConfettiBurst } from './ConfettiBurst';

export interface FloatingPopup {
  id: number;
  slotIndex: number;
  text: string;
  tone: 'coin' | 'gold' | 'bonus' | 'sell';
}

interface SlotCardProps {
  index: number;
  item: SlotItem;
  now: number;
  locked?: boolean;
  isSlotUnlocked?: boolean;
  isNextToUnlock?: boolean;
  unlockCost?: number;
  canAffordUnlock?: boolean;
  onUnlockSlot?: () => void;
  popups: FloatingPopup[];
  confettiSeed: number | null;
  confettiGold: boolean;
  onBuyHere: () => void;
  canAffordBoboko: boolean;
  onOpenBoboko: (index: number) => void;
  onChatCharacter: (index: number) => void;
  onSellCharacter: (index: number) => void;
}

export function SlotCard({
  index,
  item,
  now,
  locked = false,
  isSlotUnlocked = true,
  isNextToUnlock = false,
  unlockCost = 0,
  canAffordUnlock = false,
  onUnlockSlot,
  popups,
  confettiSeed,
  confettiGold,
  onBuyHere,
  canAffordBoboko,
  onOpenBoboko,
  onChatCharacter,
  onSellCharacter,
}: SlotCardProps) {
  const popupLayer = (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
      {popups.map((popup) => {
        const toneClass =
          popup.tone === 'gold'
            ? 'text-amber-700 drop-shadow-[0_1px_0_rgba(255,255,255,0.95)] text-base font-extrabold'
            : popup.tone === 'bonus'
            ? 'text-emerald-700 drop-shadow-[0_1px_0_rgba(255,255,255,0.95)] text-lg font-extrabold'
            : popup.tone === 'sell'
            ? 'text-orange-800 drop-shadow-[0_1px_0_rgba(255,255,255,0.95)] text-base font-extrabold'
            : 'text-amber-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.9)] text-sm font-bold';
        return (
          <span
            key={popup.id}
            className={`animate-coin-float absolute left-1/2 top-6 whitespace-nowrap tabular-nums ${toneClass}`}
          >
            {popup.text}
          </span>
        );
      })}
    </div>
  );

  // SLOT BELUM DIBUKA (HARGA ×3 TIAP SLOT BARU)
  if (!item && !isSlotUnlocked) {
    return (
      <div className="relative flex min-h-[206px] flex-col items-center justify-center sm:min-h-[222px]">
        {popupLayer}
        <button
          type="button"
          onClick={onUnlockSlot}
          disabled={locked || !isNextToUnlock || !canAffordUnlock}
          className={`slot-3d-empty group flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] disabled:cursor-not-allowed ${
            isNextToUnlock && !locked
              ? 'border-[#9a6322] bg-[#dfbe82]/65 hover:bg-[#e5c994]/80 disabled:opacity-75'
              : 'border-dashed border-[#7a562d]/35 bg-[#8f6f44]/25 opacity-70'
          }`}
          aria-label={
            locked
              ? `Slot ${index + 1} terkunci karena waktu habis`
              : isNextToUnlock
              ? `Buka Slot ${index + 1} seharga ${formatCoins(unlockCost)} koin`
              : `Slot ${index + 1} masih terkunci, harga ${formatCoins(unlockCost)} koin`
          }
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#7a5226]/40 bg-[#f7ead1]/70 text-2xl transition-transform duration-150 group-hover:scale-105">
            {locked ? '🔒' : isNextToUnlock ? '🔓' : '🔒'}
          </span>
          <span className="font-display text-sm font-extrabold text-[#43280d]">
            {isNextToUnlock ? `Buka Slot ${index + 1}` : `Slot ${index + 1}`}
          </span>
          <span className="font-display text-sm font-extrabold text-[#9a460b] tabular-nums">
            {formatCoins(unlockCost)} koin
          </span>
          <span className="text-[11px] font-semibold text-[#5f3e19]">
            {locked
              ? 'Waktu habis'
              : isNextToUnlock
              ? canAffordUnlock
                ? 'Ketuk untuk buka (×3)'
                : 'Koin belum cukup'
              : 'Buka slot sebelumnya dulu'}
          </span>
        </button>
      </div>
    );
  }

  // SLOT KOSONG (SUDAH TERBUKA)
  if (!item) {
    return (
      <div className="relative flex min-h-[206px] flex-col items-center justify-center sm:min-h-[222px]">
        {popupLayer}
        {confettiSeed !== null && <ConfettiBurst seed={confettiSeed} isGold={confettiGold} />}
        <button
          type="button"
          onClick={onBuyHere}
          disabled={locked || !canAffordBoboko}
          className="slot-3d-empty group flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#8a6030]/45 bg-[#be9252]/40 p-4 text-center transition-colors hover:border-[#6e471b]/70 hover:bg-[#be9252]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] disabled:cursor-not-allowed disabled:opacity-65"
          aria-label={locked ? `Slot ${index + 1} terkunci` : `Slot ${index + 1} kosong. Beli Boboko`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#7a5226]/35 bg-[#f7ead1]/55 text-2xl font-bold text-[#6b441a] transition-transform duration-150 group-hover:scale-105">
            {locked ? '🔒' : '+'}
          </span>
          <span className="text-sm font-semibold text-[#5a3917]">Slot {index + 1}</span>
          <span className="text-xs text-[#6b4821]">
            {locked ? 'Terkunci' : canAffordBoboko ? 'Ketuk untuk beli boboko' : `Butuh ${BOBOKO_COST} koin`}
          </span>
        </button>
      </div>
    );
  }

  // SLOT BOBOKO (TUNGGU 5 DETIK / SIAP / SEDANG MELEDAK)
  if (item.kind === 'boboko') {
    const remainingMs = Math.max(0, item.readyAt - now);
    const remainingSec = Math.ceil(remainingMs / 1000);
    const isReady = remainingMs <= 0;
    const progress = Math.min(1, Math.max(0, 1 - remainingMs / (BOBOKO_WAIT_SECONDS * 1000)));

    return (
      <div className="relative flex min-h-[206px] flex-col sm:min-h-[222px]">
        {popupLayer}
        {confettiSeed !== null && <ConfettiBurst seed={confettiSeed} isGold={confettiGold} />}
        <button
          type="button"
          onClick={() => onOpenBoboko(index)}
          disabled={locked || !isReady || Boolean(item.opening)}
          className={`slot-3d bamboo-weave relative flex h-full w-full flex-col items-center justify-between rounded-2xl border-2 border-[#6b451c] p-3.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] ${
            !locked && isReady && !item.opening
              ? 'boboko-ready-glow cursor-pointer'
              : 'cursor-default opacity-85'
          }`}
          aria-label={
            locked
              ? 'Waktu habis, boboko terkunci'
              : item.opening
              ? 'Membuka boboko'
              : isReady
              ? 'Boboko siap dibuka, ketuk sekarang'
              : `Boboko siap dalam ${remainingSec} detik`
          }
        >
          <div className="text-xs font-semibold text-[#553616]">
            {locked ? 'Terkunci' : item.opening ? 'Mengejutkan...' : isReady ? 'Siap Dibuka' : 'Boboko Bambu'}
          </div>

          <div className="relative flex flex-1 items-center justify-center py-1">
            <BobokoBasket ready={!locked && isReady} opening={item.opening} />
          </div>

          {locked ? (
            <div className="w-full rounded-xl bg-[#6f5a44] px-3 py-2 text-xs font-bold text-[#fffaf0]">
              Waktu Habis
            </div>
          ) : isReady && !item.opening ? (
            <div className="w-full rounded-xl bg-[#c85527] px-3 py-2 text-sm font-bold text-[#fffaf0] shadow-[0_3px_0_#8a3212]">
              Ketuk untuk Buka
            </div>
          ) : (
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4e3113] tabular-nums">
                <span>{item.opening ? 'Sebentar lagi!' : 'Menyiapkan kejutan'}</span>
                {!item.opening && <span>{remainingSec} dtk</span>}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#5f3d19]/25">
                <div
                  className="h-full origin-left rounded-full bg-emerald-700 transition-transform duration-150"
                  style={{ transform: `scaleX(${item.opening ? 1 : progress})` }}
                />
              </div>
            </div>
          )}
        </button>
      </div>
    );
  }

  // SLOT KARAKTER
  const tpl = getCharacterTemplate(item.templateId);
  const income = getCharacterIncomePerSec(item);
  const cooldownMs = Math.max(0, item.cooldownUntil - now);
  const cooldownSec = Math.ceil(cooldownMs / 1000);
  const isOnCooldown = cooldownMs > 0;
  const cooldownProgress = isOnCooldown
    ? Math.min(1, cooldownMs / (CHAT_COOLDOWN_SECONDS * 1000))
    : 0;
  const justSpawned = now - item.justSpawnedAt < 650;

  return (
    <div className="relative flex min-h-[206px] flex-col sm:min-h-[222px]">
      {popupLayer}
      {confettiSeed !== null && <ConfettiBurst seed={confettiSeed} isGold={confettiGold} count={34} radius={112} />}

      <div
        className={`slot-3d relative flex h-full w-full flex-col justify-between rounded-2xl border-2 p-3 ${
          item.isGold
            ? 'slot-3d-gold bamboo-weave-gold border-amber-700'
            : 'bamboo-weave border-[#6b451c]'
        }`}
      >
        {item.isGold && (
          <div
            className="animate-gold-shimmer pointer-events-none absolute inset-0 rounded-[14px] bg-gradient-to-tr from-yellow-200/0 via-yellow-100/40 to-amber-300/20"
            aria-hidden="true"
          />
        )}

        {/* Area Ketuk Ngobrol */}
        <button
          type="button"
          onClick={() => onChatCharacter(index)}
          disabled={locked || isOnCooldown}
          className={`group relative z-10 flex flex-1 flex-col items-center justify-center rounded-xl bg-[#fbf7ee]/90 px-2 py-2.5 text-center transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] ${
            locked || isOnCooldown ? 'cursor-default opacity-90' : 'cursor-pointer hover:bg-[#fffdf7] active:scale-[0.98]'
          }`}
          aria-label={
            locked
              ? `${item.name} terkunci karena waktu habis`
              : isOnCooldown
              ? `${item.name} sedang istirahat ${cooldownSec} detik`
              : `Ngobrol dengan ${item.name}`
          }
        >
          {/* Metadata polos tanpa pil bertumpuk */}
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#6b4621] tabular-nums">
            <span>Lv.{item.level}</span>
            <span aria-hidden="true">·</span>
            <span className={item.isGold ? 'text-amber-700' : 'text-emerald-800'}>
              +{income}/dtk{item.isGold ? ' (Emas ×3)' : ''}
            </span>
          </div>

          {/* Avatar Emoji 3D mengambang */}
          <div
            className={`relative my-0.5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b ${
              item.isGold
                ? 'from-yellow-200 via-amber-200 to-amber-400 shadow-[0_6px_14px_rgba(180,83,9,0.35),inset_0_2px_4px_rgba(255,255,255,0.85)]'
                : `${tpl.bgTone} shadow-[0_6px_12px_rgba(61,40,16,0.22),inset_0_2px_4px_rgba(255,255,255,0.75)]`
            } ${justSpawned ? 'animate-character-pop' : ''}`}
          >
            <span
              className={`select-none text-[2.35rem] leading-none ${
                !locked && !justSpawned && !isOnCooldown ? 'animate-character-float' : ''
              }`}
              role="img"
              aria-label={item.name}
            >
              {tpl.emoji}
            </span>
            <span
              className="absolute -right-1 -bottom-0.5 text-base drop-shadow-sm"
              aria-hidden="true"
            >
              {item.isGold ? '👑' : tpl.accentEmoji}
            </span>
          </div>

          <div className="mt-1 font-display text-base font-bold leading-tight text-[#2b1d12]">
            {item.name}
          </div>

          {/* Status Ngobrol / Jeda / Terkunci */}
          <div className="mt-1.5 w-full">
            {locked ? (
              <span className="inline-flex min-h-[28px] items-center justify-center rounded-lg bg-[#6f5a44] px-3 py-1 text-xs font-bold text-white">
                Terkunci
              </span>
            ) : isOnCooldown ? (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#7a5228] tabular-nums">
                  Jeda ngobrol {cooldownSec} dtk
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#8b5e2e]/20">
                  <div
                    className="h-full origin-left rounded-full bg-[#8b5e2e]/60 transition-transform duration-150"
                    style={{ transform: `scaleX(${cooldownProgress})` }}
                  />
                </div>
              </div>
            ) : (
              <span className="inline-flex min-h-[28px] items-center justify-center rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white shadow-[0_2px_0_#14532d] transition-transform group-hover:-translate-y-0.5">
                Ngobrol · +{CHAT_REWARD}
              </span>
            )}
          </div>
        </button>

        {/* Tombol Jual */}
        <button
          type="button"
          onClick={() => onSellCharacter(index)}
          disabled={locked}
          className="relative z-10 mt-2 flex min-h-[38px] w-full items-center justify-center rounded-xl border border-[#7c4d21]/35 bg-[#f2e2c4] px-3 py-1.5 text-xs font-bold text-[#6e3b12] transition-colors hover:bg-[#e8cfa2] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {locked ? 'Skor Terkunci' : `Jual (+${SELL_REWARD} koin)`}
        </button>
      </div>
    </div>
  );
}
