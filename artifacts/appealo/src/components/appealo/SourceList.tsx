import { ChevronRight, FileText } from 'lucide-react';
import type { DocumentSource } from '@/data/models';

export function SourceList({ documents, onOpen }: { documents: DocumentSource[]; onOpen: (document: DocumentSource) => void }) {
  return (
    <section className="rounded-2xl border border-[#dce9ed] bg-[#fffdfa] p-5" aria-labelledby="source-documents-heading">
      <div className="flex items-center justify-between"><h2 id="source-documents-heading" className="font-semibold text-[#1d4058]">Source documents</h2><span className="text-xs text-[#8195a0]">{documents.length} reviewed</span></div>
      <div className="mt-3 divide-y divide-[#e7eff1]">
        {documents.map((document) => <button type="button" key={document.id} onClick={() => onOpen(document)} data-testid={`button-open-document-${document.id}`} className="focus-ring flex w-full items-center gap-3 py-3 text-left transition hover:bg-[#f8fbfb]">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#edf5f7] text-[#287784]"><FileText size={17} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#274a5e]">{document.title}</span><span className="mt-1 block text-xs text-[#8195a0]">{document.meta} · {document.pages} pages</span></span>
          <ChevronRight size={16} className="shrink-0 text-[#9cafb8]" />
        </button>)}
      </div>
    </section>
  );
}