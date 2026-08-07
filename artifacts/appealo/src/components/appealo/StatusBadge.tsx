import type { ReactNode } from 'react';

type BadgeTone = 'teal' | 'amber' | 'slate' | 'rose';

export function StatusBadge({ children, tone = 'teal' }: { children: ReactNode; tone?: BadgeTone }) {
  const tones: Record<BadgeTone, string> = {
    teal: 'bg-[#e2f3ef] text-[#277d72]',
    amber: 'bg-[#fff1df] text-[#98642e]',
    slate: 'bg-[#edf2f4] text-[#627b8b]',
    rose: 'bg-[#f8e9e6] text-[#a15148]',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}