export function VillageBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Matahari hangat pagi */}
      <div className="absolute -top-12 right-[12%] h-44 w-44 rounded-full bg-amber-100/80 blur-2xl" />
      <div className="absolute top-6 right-[15%] h-20 w-20 rounded-full bg-amber-200/90 shadow-[0_0_50px_rgba(253,224,71,0.55)]" />

      {/* Awan lembut */}
      <div className="animate-cloud-drift absolute top-14 left-[8%] flex items-end opacity-80">
        <div className="h-8 w-14 rounded-full bg-white/80" />
        <div className="-ml-5 h-12 w-16 rounded-full bg-white/90" />
        <div className="-ml-6 h-7 w-12 rounded-full bg-white/75" />
      </div>
      <div
        className="animate-cloud-drift absolute top-24 right-[6%] hidden items-end opacity-70 sm:flex"
        style={{ animationDelay: '-4s' }}
      >
        <div className="h-7 w-12 rounded-full bg-white/75" />
        <div className="-ml-4 h-10 w-14 rounded-full bg-white/85" />
        <div className="-ml-5 h-6 w-10 rounded-full bg-white/70" />
      </div>

      {/* Pegunungan Tatar Sunda */}
      <div className="absolute inset-x-0 bottom-[30%] h-48">
        <div className="absolute -left-24 bottom-0 h-44 w-[58%] rounded-t-[100%] bg-[#5c9460]/55" />
        <div className="absolute right-[-12%] bottom-0 h-52 w-[62%] rounded-t-[100%] bg-[#4f8754]/50" />
        <div className="absolute left-[22%] bottom-0 h-36 w-[56%] rounded-t-[100%] bg-[#6da360]/55" />
      </div>

      {/* Terasering Sawah Bertingkat */}
      <div className="sawah-stripe absolute -left-[10%] bottom-[16%] h-40 w-[120%] -rotate-2 rounded-t-[60%] bg-gradient-to-b from-[#98d15e] to-[#74b644] shadow-[inset_0_8px_0_rgba(255,248,185,0.3)]" />
      <div className="sawah-stripe absolute -left-[8%] bottom-[7%] h-36 w-[116%] rotate-1 rounded-t-[55%] bg-gradient-to-b from-[#7ec24d] to-[#5d9d37] shadow-[inset_0_8px_0_rgba(217,249,157,0.28)]" />
      <div className="sawah-stripe absolute -left-[6%] -bottom-8 h-36 w-[112%] -rotate-1 rounded-t-[50%] bg-gradient-to-b from-[#66a93d] to-[#467d27] shadow-[inset_0_6px_0_rgba(205,242,135,0.22)]" />

      {/* Siluet Batang Bambu di Tepi Desktop */}
      <div className="absolute top-0 left-3 hidden h-full w-4 flex-col justify-between bg-gradient-to-r from-[#3f6f24] via-[#6ba23d] to-[#3f6f24] opacity-35 lg:flex">
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
      </div>
      <div className="absolute top-0 right-3 hidden h-full w-4 flex-col justify-between bg-gradient-to-r from-[#3f6f24] via-[#6ba23d] to-[#3f6f24] opacity-35 lg:flex">
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
        <div className="h-1 w-full bg-[#d9f99d]/60" />
      </div>
    </div>
  );
}
