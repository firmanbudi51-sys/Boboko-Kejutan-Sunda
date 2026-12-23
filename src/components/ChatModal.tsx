import {
  CHAT_COOLDOWN_SECONDS,
  CHAT_REWARD,
  GOLD_MULTIPLIER,
  getCharacterTemplate,
  type CharacterSlotState,
  type SundaConversation,
} from '../gameData';

export interface ActiveChatState {
  slotIndex: number;
  character: CharacterSlotState;
  conversation: SundaConversation;
  options: string[];
  selectedOption: string | null;
  isCorrect: boolean | null;
  isNewMastery: boolean;
}

interface ChatModalProps {
  chat: ActiveChatState;
  masteredCount: number;
  totalConversations: number;
  onSelectOption: (option: string) => void;
  onClose: () => void;
}

export function ChatModal({
  chat,
  masteredCount,
  totalConversations,
  onSelectOption,
  onClose,
}: ChatModalProps) {
  const tpl = getCharacterTemplate(chat.character.templateId);
  const answered = chat.selectedOption !== null;
  const gainIncomeText = chat.character.isGold
    ? `+1 dasar (Emas ×${GOLD_MULTIPLIER} = +${GOLD_MULTIPLIER}/dtk)`
    : '+1/dtk';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e140b]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-dialog-title"
    >
      <div className="animate-modal-rise w-full max-w-lg overflow-hidden rounded-t-[28px] border-2 border-[#6b451c] bg-[#fbf7ee] shadow-[0_-10px_40px_rgba(30,20,10,0.28)] sm:rounded-[28px] sm:shadow-[0_24px_60px_rgba(30,20,10,0.38)]">
        {/* Handle visual untuk HP */}
        <div className="bamboo-weave-dark flex items-center justify-between px-5 py-3.5 text-[#fff8eb]">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b text-2xl shadow-md ${
                chat.character.isGold ? 'from-yellow-200 to-amber-400' : tpl.bgTone
              }`}
            >
              <span role="img" aria-label={chat.character.name}>
                {tpl.emoji}
              </span>
            </div>
            <div>
              <h2
                id="chat-dialog-title"
                className="font-display text-lg font-extrabold leading-tight text-white"
              >
                {chat.character.name}
                {chat.character.isGold ? ' (Emas)' : ''}
              </h2>
              <div className="text-xs font-medium text-[#fef3c7] tabular-nums">
                Lv.{chat.character.level} · Progres {masteredCount}/{totalConversations}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#4d2f12]/40 text-lg font-bold text-white transition-colors hover:bg-[#4d2f12]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            aria-label="Tutup percakapan"
          >
            ✕
          </button>
        </div>

        {/* Isi Percakapan */}
        <div className="space-y-4 p-5 sm:p-6">
          {/* Balon Ucapan Sunda */}
          <div className="rounded-2xl border-2 border-[#d4b079] bg-[#fffdf8] p-4 text-center shadow-[inset_0_2px_0_rgba(255,255,255,0.9)]">
            <p className="text-xs font-semibold text-[#7a5429]">
              {chat.character.name} menyapa dalam bahasa Sunda:
            </p>
            <p className="mt-1.5 font-display text-2xl font-extrabold leading-snug text-[#2b1d12] text-balance sm:text-[1.75rem]">
              “{chat.conversation.question}”
            </p>
          </div>

          {/* 3 Pilihan Jawaban */}
          <div className="space-y-2.5">
            {chat.options.map((option) => {
              const isSelected = chat.selectedOption === option;
              const isRightOption = option === chat.conversation.correct;

              let btnStyle =
                'border-[#c79d5e] bg-white text-[#2b1d12] hover:border-[#c85527] hover:bg-[#fff6e8] shadow-[0_3px_0_#c79d5e] active:translate-y-[2px] active:shadow-[0_1px_0_#c79d5e]';

              if (answered) {
                if (isRightOption) {
                  btnStyle =
                    'border-emerald-700 bg-emerald-50 text-emerald-950 shadow-[0_3px_0_#15803d]';
                } else if (isSelected && !isRightOption) {
                  btnStyle =
                    'border-amber-700 bg-amber-50 text-amber-950 shadow-[0_3px_0_#b45309]';
                } else {
                  btnStyle = 'border-[#e0ccb0] bg-[#f5ede0] text-[#7c6650] opacity-75';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  onClick={() => onSelectOption(option)}
                  className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527] ${btnStyle}`}
                >
                  <span>{option}</span>
                  {answered && isRightOption && (
                    <span className="shrink-0 text-sm font-extrabold text-emerald-700">Benar</span>
                  )}
                  {answered && isSelected && !isRightOption && (
                    <span className="shrink-0 text-sm font-extrabold text-amber-700">Pilihanmu</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Hasil & Arti */}
          {answered && (
            <div
              className={`rounded-2xl border-2 p-4 ${
                chat.isCorrect
                  ? 'border-emerald-600/50 bg-emerald-50 text-emerald-950'
                  : 'border-amber-600/50 bg-amber-50 text-[#3c2411]'
              }`}
            >
              {chat.isCorrect ? (
                <>
                  <div className="font-display text-lg font-extrabold text-emerald-800">
                    Saé pisan! Jawaban benar
                  </div>
                  <p className="mt-1 text-sm font-medium text-emerald-900">
                    +{CHAT_REWARD} koin · Level naik ke Lv.{chat.character.level + 1} · Penghasilan{' '}
                    {gainIncomeText}
                  </p>
                  <p className="mt-2 border-t border-emerald-700/15 pt-2 text-sm text-emerald-950">
                    <span className="font-bold">Arti:</span> {chat.conversation.meaning}
                  </p>
                  {chat.isNewMastery && (
                    <p className="mt-1 text-xs font-bold text-emerald-800">
                      Percakapan baru dikuasai ({masteredCount}/{totalConversations}).
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="font-display text-lg font-extrabold text-amber-900">
                    Tidak apa-apa, yuk dihafalkan!
                  </div>
                  <p className="mt-1 text-sm">
                    <span className="font-bold">Jawaban benar:</span>{' '}
                    <span className="font-bold text-emerald-800">{chat.conversation.correct}</span>
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="font-bold">Arti:</span> {chat.conversation.meaning}
                  </p>
                  <p className="mt-1.5 text-xs text-[#705030]">
                    Tanpa hukuman koin. {chat.character.name} istirahat {CHAT_COOLDOWN_SECONDS} detik dulu ya.
                  </p>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="btn-3d-primary mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#c85527] px-5 py-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85527]"
              >
                Lanjut Main
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
