import { getCharacterTemplate, type SundaConversation } from '../gameData';

interface PhrasebookModalProps {
  conversations: SundaConversation[];
  masteredIds: string[];
  onClose: () => void;
}

export function PhrasebookModal({
  conversations,
  masteredIds,
  onClose,
}: PhrasebookModalProps) {
  const masteredSet = new Set(masteredIds);
  const masteredCount = conversations.filter((c) => masteredSet.has(c.id)).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e140b]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phrasebook-title"
    >
      <div className="animate-modal-rise flex max-h-[85svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border-2 border-[#6b451c] bg-[#fbf7ee] shadow-2xl sm:rounded-[28px]">
        <div className="bamboo-weave-dark flex items-center justify-between px-5 py-3.5 text-white">
          <div>
            <h2 id="phrasebook-title" className="font-display text-lg font-extrabold">
              Catatan Ngobrol Sunda
            </h2>
            <p className="text-xs text-[#fef3c7] tabular-nums">
              Dikuasai {masteredCount}/{conversations.length} percakapan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#4d2f12]/40 text-lg font-bold text-white hover:bg-[#4d2f12]/65"
            aria-label="Tutup catatan"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 divide-y divide-[#e3cfa8] overflow-y-auto px-5 py-2">
          {conversations.map((item, idx) => {
            const done = masteredSet.has(item.id);
            const char = getCharacterTemplate(item.characterId);
            return (
              <div key={item.id} className="flex items-start gap-3 py-3.5">
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums ${
                    done ? 'bg-emerald-700 text-white' : 'bg-[#e9d7b6] text-[#6d4b26]'
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-[#7a5228]">
                    {char.emoji} {char.name}
                  </div>
                  {done ? (
                    <>
                      <div className="font-display text-base font-bold text-[#2b1d12]">
                        {item.question}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-emerald-800">
                        → {item.correct}
                      </div>
                      <div className="mt-0.5 text-xs text-[#6e5030]">{item.meaning}</div>
                    </>
                  ) : (
                    <div className="text-sm font-medium text-[#7b5b36]">
                      Belum terjawab · Ngobrol dengan {char.name} untuk membuka kalimat ini
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-[#e0c89f] bg-[#f6ecd7] p-4">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#c85527] px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#8a3212]"
          >
            Kembali ke Kampung
          </button>
        </div>
      </div>
    </div>
  );
}
