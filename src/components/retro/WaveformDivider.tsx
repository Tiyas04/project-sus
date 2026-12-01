export function WaveformDivider({ label = "CH1 // 1.24 kHz" }: { label?: string }) {
  return (
    <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 sm:px-6" aria-hidden="true">
      <div className="h-[2px] flex-1 bg-teal/45" />
      <div className="flex items-center gap-3 border-2 border-ink bg-warm-white px-3.5 py-1 shadow-[3px_3px_0_#2A1B18]">
        <svg viewBox="0 0 110 24" className="h-4 w-24 overflow-visible" fill="none">
          <path
            d="M0 12 H14 L20 4 L28 20 L36 3 L44 21 L52 7 L58 12 H74 L80 6 L88 18 L94 12 H110"
            stroke="#1E6F68"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-wave-dash"
          />
        </svg>
        <span className="border-l border-ink/25 pl-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-cobalt">
          {label}
        </span>
      </div>
      <div className="h-[2px] flex-1 bg-orange/55" />
    </div>
  );
}
