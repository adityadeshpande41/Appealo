import { Sparkles } from 'lucide-react';

export function AppLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" data-testid="brand-appealo">
      <span className="grid size-9 place-items-center rounded-xl bg-[#177e8b] text-white shadow-[0_8px_18px_rgba(23,126,139,.18)]">
        <Sparkles size={17} strokeWidth={2.2} />
      </span>
      {!compact && <span className="text-[19px] font-semibold tracking-[-.04em] text-[#173b55]">appealo</span>}
    </span>
  );
}