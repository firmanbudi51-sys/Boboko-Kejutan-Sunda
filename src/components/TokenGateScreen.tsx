import { useState, type FormEvent } from 'react';
import { ACCESS_TOKEN, AUTHOR_NAME, BOBOKO_COST, INITIAL_COINS } from '../gameData';
import { BobokoBasket } from './BobokoBasket';
import { VillageBackdrop } from './VillageBackdrop';

interface TokenGateScreenProps {
  initialName?: string;
  onUnlock: (playerName: string) => void;
}

export function TokenGateScreen({ initialName = '', onUnlock }: TokenGateScreenProps) {
  const [fullName, setFullName] = useState(initialName);
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedToken = token.trim();

    if (trimmedName.length < 2) {
      setError('Mohon isi nama lengkap terlebih dahulu (minimal 2 huruf).');
      return;
    }

    if (trimmedToken !== ACCESS_TOKEN) {
      setError('Token tidak sesuai. Periksa kembali huruf besar dan kecilnya.');
      return;
    }

    setError(null);
    onUnlock(trimmedName);
  };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center p-4 sm:p-6">
      <VillageBackdrop />

      <div className="animate-modal-rise w-full max-w-md overflow-hidden rounded-[28px] border-[3px] border-[#6b451c] bg-[#fbf7ee]/96 shadow-[0_20px_50px_rgba(32,54,18,0.34)]">
        <div className="bamboo-weave-dark px-6 pt-5 pb-4 text-center text-white">
          <div className="mx-auto mb-1 flex justify-center">
            <BobokoBasket ready />
          </div>
          <h1 className="font-display text-2xl font-extrabold leading-tight text-balance sm:text-[1.75rem]">
            Boboko Kejutan: Ngobrol Sunda
          </h1>
          <p className="mt-1 text-xs font-medium text-[#fef3c7]">
            Durasi 30 menit · Modal awal {INITIAL_COINS} koin · Beli boboko {BOBOKO_COST} koin · Karya {AUTHOR_NAME}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-center text-sm leading-relaxed text-[#583b1e]">
            Isi <strong>Nama Lengkap</strong> (untuk sertifikat Awarding) dan <strong>Token</strong> sebelum memulai permainan.
          </p>

          <div>
            <label
              htmlFor="player-full-name"
              className="mb-1.5 block text-xs font-bold text-[#4e3113]"
            >
              Nama Lengkap
            </label>
            <input
              id="player-full-name"
              type="text"
              autoComplete="name"
              maxLength={60}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Dina Rahmawati"
              className="min-h-[48px] w-full rounded-xl border-2 border-[#c79d5e] bg-white px-4 text-sm font-medium text-[#2b1d12] placeholder:text-[#9c7f5a] focus:border-[#c85527] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="game-access-token"
              className="mb-1.5 block text-xs font-bold text-[#4e3113]"
            >
              Token Permainan
            </label>
            <input
              id="game-access-token"
              type="text"
              autoComplete="off"
              maxLength={40}
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan token permainan"
              className="min-h-[48px] w-full rounded-xl border-2 border-[#c79d5e] bg-white px-4 text-sm font-bold tracking-wide text-[#2b1d12] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#9c7f5a] focus:border-[#c85527] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-amber-700/40 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-950"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-3d-primary flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#c85527] px-5 py-3 text-base font-extrabold text-white"
          >
            Mulai Bermain
          </button>

          <p className="pt-1 text-center text-xs font-medium text-[#75532c]">
            Musik kecapi suling &amp; efek suara otomatis aktif saat permainan dimulai.
          </p>
        </form>
      </div>
    </div>
  );
}
