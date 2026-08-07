import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LoaderCircle, Send, Sparkles } from 'lucide-react';
import type { AssistantMessage } from '@/data/models';
import type { AppealService } from '@/services/appeal-service';

const prompts = ['What should I review before submitting?', 'Show me the strongest rebuttal'];

export function AssistantPanel({ service }: { service: AppealService }) {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [message, setMessage] = useState('');
  const [isResponding, setIsResponding] = useState(false);

  const send = async (event?: FormEvent, suggested?: string) => {
    event?.preventDefault();
    const text = (suggested ?? message).trim();
    if (!text || isResponding) return;
    setMessages((current) => [...current, { id: `user-${Date.now()}`, from: 'user', text, createdAt: new Date().toISOString() }]);
    setMessage('');
    setIsResponding(true);
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    const response = await service.askAssistant(text);
    setMessages((current) => [...current, response]);
    setIsResponding(false);
  };

  return (
    <section className="fixed bottom-4 right-4 z-20 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#d5e6e9] bg-[#fffdfa] shadow-[0_18px_45px_rgba(27,70,88,.16)] md:bottom-6 md:right-6" aria-label="Appealo review assistant">
      <div className="flex items-center gap-2.5 border-b border-[#e5eef0] bg-[#f2faf9] px-4 py-3">
        <span className="grid size-8 place-items-center rounded-lg bg-[#dff1ef] text-[#247f79]"><Sparkles size={15} /></span>
        <div><p className="text-sm font-semibold text-[#1c465c]">Appealo review assistant</p><p className="text-[10px] text-[#78929b]">A second set of eyes for this record</p></div>
      </div>
      <div className="max-h-56 space-y-2 overflow-y-auto p-3" aria-live="polite">
        {messages.length === 0 && <div className="py-2"><p className="text-xs leading-5 text-[#76909b]">Ask about this case or choose a starting point.</p><div className="mt-3 flex flex-wrap gap-1.5">{prompts.map((prompt) => <button type="button" key={prompt} onClick={() => void send(undefined, prompt)} data-testid={`button-prompt-${prompt.slice(0, 8).replaceAll(' ', '-').toLowerCase()}`} className="rounded-full border border-[#cfe2e5] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#39747d] transition hover:bg-[#eef8f7]">{prompt}</button>)}</div></div>}
        {messages.map((item) => <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} key={item.id} className={`rounded-xl px-3 py-2 text-xs leading-5 ${item.from === 'user' ? 'ml-8 bg-[#eaf5f5] text-[#356773]' : 'mr-4 bg-[#f5f8f9] text-[#5d7885]'}`}>{item.text}</motion.div>)}
        <AnimatePresence>{isResponding && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mr-4 flex items-center gap-2 rounded-xl bg-[#f5f8f9] px-3 py-2 text-xs text-[#78929b]"><LoaderCircle size={13} className="animate-spin" /> Reviewing the record…</motion.div>}</AnimatePresence>
      </div>
      <form onSubmit={(event) => void send(event)} className="flex items-center gap-2 border-t border-[#e5eef0] p-2">
        <label htmlFor="assistant-message" className="sr-only">Ask about this case</label>
        <input id="assistant-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about this case…" data-testid="input-assistant-message" className="min-w-0 flex-1 bg-transparent px-2 text-xs text-[#385c6c] outline-none placeholder:text-[#9aadb5]" />
        <button type="submit" aria-label="Send message" disabled={isResponding} data-testid="button-send-assistant" className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#1b7180] text-white transition hover:bg-[#155e6b] disabled:cursor-not-allowed disabled:opacity-50"><Send size={14} /></button>
      </form>
    </section>
  );
}