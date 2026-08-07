import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, FileText, X } from 'lucide-react';
import type { DocumentSource } from '@/data/models';
import { StatusBadge } from './StatusBadge';

export function DocumentDrawer({ document, onClose }: { document: DocumentSource | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {document && (
        <motion.div className="fixed inset-0 z-30 bg-[#17324a]/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="presentation">
          <motion.aside
            className="absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col overflow-y-auto bg-[#fffdfa] p-6 shadow-[-18px_0_55px_rgba(26,73,88,.14)] sm:p-8"
            initial={{ x: 500 }} animate={{ x: 0 }} exit={{ x: 500 }} transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label={`Source document: ${document.title}`} onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <StatusBadge>{document.kind}</StatusBadge>
                <h2 className="mt-4 text-xl font-semibold leading-tight text-[#193f59]" data-testid={`text-document-title-${document.id}`}>{document.title}</h2>
                <p className="mt-1 text-xs text-[#8095a0]">{document.meta} · {document.pages} pages</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close source document" data-testid="button-close-document" className="focus-ring rounded-lg p-2 text-[#6e8792] transition hover:bg-[#eff6f7] hover:text-[#1b7180]"><X size={18} /></button>
            </div>
            <div className="mt-8 rounded-2xl border border-[#d3e7e5] bg-[#eff9f6] p-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#3b8b83]"><FileText size={13} /> Highlighted excerpt</div>
              <p className="mt-4 font-serif text-[22px] leading-8 text-[#416877]" data-testid="text-highlighted-excerpt">“{document.excerpt}”</p>
            </div>
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#8ca0a9]">Document context</p>
              <p className="mt-3 text-sm leading-6 text-[#5e7885]">{document.body}</p>
            </div>
            <div className="mt-7 border-t border-[#e5edef] pt-5">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#8ca0a9]">Matched language</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {document.highlights.map((highlight) => <span key={highlight} className="rounded-md bg-[#f4eee2] px-2.5 py-1.5 text-xs font-medium text-[#856840]">{highlight}</span>)}
              </div>
            </div>
            <div className="mt-auto pt-10">
              <button type="button" onClick={onClose} data-testid="button-return-to-review" className="flex items-center gap-2 text-sm font-semibold text-[#1d747d]"><ExternalLink size={15} /> Return to review</button>
              <p className="mt-3 text-xs leading-5 text-[#8a9da5]">This view surfaces a relevant excerpt. Review the complete source and applicable plan language before submission.</p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}