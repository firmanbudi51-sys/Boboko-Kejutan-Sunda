import { Download, Lock } from 'lucide-react';
import {
  AUTHOR_NAME,
  AWARDING_COIN_TARGET,
  formatCoins,
  getRankForLevel,
} from '../gameData';

interface AwardingLontarModalProps {
  unlocked: boolean;
  unlockedByCoins: boolean;
  timeExpired?: boolean;
  playerName: string;
  playerLevel: number;
  masteredCount: number;
  totalConversations: number;
  coins: number;
  totalCorrect: number;
  totalBobokoOpened: number;
  editionLabel: string;
  completedAt: string | null;
  onDownloaded?: () => void;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function AwardingLontarModal({
  unlocked,
  unlockedByCoins,
  timeExpired = false,
  playerName,
  playerLevel,
  masteredCount,
  totalConversations,
  coins,
  totalCorrect,
  totalBobokoOpened,
  editionLabel,
  completedAt,
  onDownloaded,
  onClose,
}: AwardingLontarModalProps) {
  const displayName = playerName.trim() || 'Peserta Ngobrol Sunda';
  const completionDate = completedAt ?? editionLabel;
  const rank = getRankForLevel(playerLevel);

  const achievementLine = unlockedByCoins && masteredCount >= totalConversations
    ? `Telah mencapai ${formatCoins(AWARDING_COIN_TARGET)} koin & menyelesaikan semua ${totalConversations} percakapan`
    : timeExpired
    ? `Telah mencapai target ${formatCoins(AWARDING_COIN_TARGET)} koin (sesi 30 menit selesai)`
    : `Telah mencapai target ${formatCoins(AWARDING_COIN_TARGET)} koin`;

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#4f3216');
    bgGrad.addColorStop(0.5, '#6b451c');
    bgGrad.addColorStop(1, '#3d250f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255, 232, 185, 0.08)';
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    const rodGrad = ctx.createLinearGradient(0, 0, 60, 0);
    rodGrad.addColorStop(0, '#4b2c0f');
    rodGrad.addColorStop(0.5, '#a46f35');
    rodGrad.addColorStop(1, '#3c220a');
    ctx.fillStyle = rodGrad;
    drawRoundedRect(ctx, 56, 62, 42, 696, 20);
    ctx.fill();
    drawRoundedRect(ctx, 1182, 62, 42, 696, 20);
    ctx.fill();

    const leafGrad = ctx.createLinearGradient(98, 92, 1182, 728);
    leafGrad.addColorStop(0, '#f7e6bd');
    leafGrad.addColorStop(0.5, '#ebd098');
    leafGrad.addColorStop(1, '#dcc080');
    ctx.fillStyle = leafGrad;
    drawRoundedRect(ctx, 94, 92, 1092, 636, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 86, 32, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 122; y < 710; y += 24) {
      ctx.beginPath();
      ctx.moveTo(116, y);
      ctx.lineTo(1164, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#6f4518';
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, 122, 120, 1036, 580, 12);
    ctx.stroke();

    ctx.strokeStyle = '#a26b2a';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 138, 136, 1004, 548, 8);
    ctx.stroke();

    const dots = [
      [164, 162],
      [1116, 162],
      [164, 658],
      [1116, 658],
    ];
    dots.forEach(([dx, dy]) => {
      ctx.fillStyle = '#8b3516';
      ctx.beginPath();
      ctx.arc(dx, dy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6dfab';
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a3212';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('PIAGAM PENGHARGAAN · KERTAS LONTAR', 640, 206);

    ctx.fillStyle = '#3b220d';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('Boboko Kejutan: Ngobrol Sunda', 640, 270);

    ctx.strokeStyle = '#8d5b24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(310, 296);
    ctx.lineTo(970, 296);
    ctx.stroke();

    ctx.fillStyle = '#5c3a19';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('Dengan bangga diberikan kepada:', 640, 344);

    ctx.fillStyle = '#1f4d20';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText(displayName, 640, 412);

    ctx.strokeStyle = '#b48341';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(340, 430);
    ctx.lineTo(940, 430);
    ctx.stroke();

    // Rank & Level highlight
    ctx.fillStyle = '#8a3212';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`Rank: ${rank.title} · Level ${playerLevel}`, 640, 474);

    ctx.fillStyle = '#472c12';
    ctx.font = '23px Georgia, serif';
    ctx.fillText(achievementLine, 640, 514);
    ctx.fillText(`pada ${editionLabel} dengan penuh semangat.`, 640, 546);

    ctx.fillStyle = '#6f4419';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(
      `Koin: ${formatCoins(coins)}   ·   Benar: ${totalCorrect}   ·   Ngobrol: ${masteredCount}/${totalConversations}   ·   Boboko: ${totalBobokoOpened}`,
      640,
      594
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5a3816';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Tanggal: ${completionDate}`, 196, 654);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#5a3816';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Author', 1084, 630);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#3b220d';
    ctx.fillText(AUTHOR_NAME, 1084, 660);

    const safeFileName = displayName
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32);

    const link = document.createElement('a');
    link.download = `Awarding_Boboko_Kejutan_${safeFileName || 'Pemain'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    onDownloaded?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140b]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="awarding-title"
    >
      <div className="animate-modal-rise relative w-full max-w-xl">
        <div className="mx-auto flex h-5 w-[104%] -translate-x-[2%] items-center justify-between rounded-full border-2 border-[#3f250d] bg-gradient-to-b from-[#b78446] via-[#8c5a24] to-[#523210] px-2 shadow-md">
          <span className="h-2 w-8 rounded-full bg-[#e6c382]/45" />
          <span className="h-2 w-8 rounded-full bg-[#e6c382]/45" />
        </div>

        <div className="lontar-paper relative mx-auto border-x-4 border-[#6f4518] px-5 py-6 text-center shadow-[0_18px_40px_rgba(25,15,5,0.45)] sm:px-8 sm:py-7">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#8d612a]/40 bg-[#f6e8c8]/80 text-base font-bold text-[#4e3113] hover:bg-[#ecd7a8]"
            aria-label="Tutup kertas lontar"
          >
            ✕
          </button>

          <div className="text-xs font-extrabold tracking-[0.14em] text-[#8a3212] uppercase">
            Piagam Lontar · {editionLabel}
          </div>

          <h2
            id="awarding-title"
            className="mt-2 font-display text-2xl font-extrabold leading-tight text-[#3b220d] sm:text-3xl"
          >
            Boboko Kejutan: Ngobrol Sunda
          </h2>

          {unlocked ? (
            <>
              <p className="mt-3 text-sm font-medium text-[#5f3d19]">
                Dengan bangga diberikan kepada:
              </p>
              <div className="mx-auto mt-1 max-w-md border-b-2 border-[#a87837] pb-1.5 font-display text-2xl font-extrabold text-emerald-900 sm:text-3xl">
                {displayName}
              </div>

              <div className="mt-2.5 text-sm font-extrabold text-[#8a3212] tabular-nums">
                {rank.emoji} Rank: {rank.title} · Level {playerLevel}
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#4f3316]">
                {achievementLine}.
              </p>

              <div className="mt-4 grid grid-cols-3 divide-x divide-[#b48a4c]/50 rounded-2xl border border-[#9f7236]/45 bg-[#fbf1d9]/75 py-2.5 tabular-nums">
                <div>
                  <div className="font-display text-lg font-extrabold text-amber-800">
                    {formatCoins(coins)}
                  </div>
                  <div className="text-[11px] font-semibold text-[#6b4720]">Koin</div>
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold text-emerald-800">
                    {masteredCount}/{totalConversations}
                  </div>
                  <div className="text-[11px] font-semibold text-[#6b4720]">Ngobrol</div>
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold text-[#a13c15]">
                    {totalBobokoOpened}
                  </div>
                  <div className="text-[11px] font-semibold text-[#6b4720]">Boboko</div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#aa7e40]/40 pt-3 text-xs text-[#5d3c18]">
                <span>Tanggal: {completionDate}</span>
                <span>
                  Author: <strong>{AUTHOR_NAME}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="btn-3d-primary mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#c85527] px-5 py-3 text-base font-extrabold text-white"
              >
                <Download className="h-5 w-5" />
                <span>Unduh Awarding (PNG)</span>
              </button>
            </>
          ) : (
            <div className="py-5">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#8b6029]/45 bg-[#efe0bc] text-[#6d4519]">
                <Lock className="h-8 w-8" />
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#3b220d]">
                Awarding Masih Terkunci
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5c3c1b]">
                {timeExpired ? (
                  <>
                    Waktu 30 menit telah habis sebelum koin mencapai{' '}
                    <strong className="tabular-nums">{formatCoins(AWARDING_COIN_TARGET)} koin</strong>. Awarding tetap terkunci sampai target koin tercapai.
                  </>
                ) : (
                  <>
                    Kumpulkan hingga{' '}
                    <strong className="tabular-nums">{formatCoins(AWARDING_COIN_TARGET)} koin</strong> untuk membuka &amp; mengunduh kertas lontar atas nama{' '}
                    <strong>{displayName}</strong>. Sebelum itu, awarding masih terkunci.
                  </>
                )}
              </p>

              <div className="mx-auto mt-4 max-w-xs">
                <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-amber-900 tabular-nums">
                  <span>Progres Koin</span>
                  <span>
                    {formatCoins(coins)} / {formatCoins(AWARDING_COIN_TARGET)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#d8c196]">
                  <div
                    className="h-full origin-left rounded-full bg-amber-600 transition-transform duration-300"
                    style={{
                      transform: `scaleX(${Math.min(1, Math.max(0, coins / AWARDING_COIN_TARGET))})`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-3 text-xs font-bold text-emerald-900 tabular-nums">
                Ngobrol: {masteredCount} / {totalConversations} · {rank.emoji} {rank.title} (Lv.{playerLevel})
              </div>

              <p className="mt-3 text-xs text-[#734e26]">
                Author: <strong>{AUTHOR_NAME}</strong>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#3d2610] px-4 py-2.5 text-sm font-bold text-[#fff8eb]"
              >
                {timeExpired ? 'Tutup' : 'Kembali Bermain'}
              </button>
            </div>
          )}
        </div>

        <div className="mx-auto flex h-5 w-[104%] -translate-x-[2%] items-center justify-between rounded-full border-2 border-[#3f250d] bg-gradient-to-b from-[#b78446] via-[#8c5a24] to-[#523210] px-2 shadow-lg">
          <span className="h-2 w-8 rounded-full bg-[#e6c382]/45" />
          <span className="h-2 w-8 rounded-full bg-[#e6c382]/45" />
        </div>
      </div>
    </div>
  );
}
