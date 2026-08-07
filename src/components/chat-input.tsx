"use client";

import { Send, Square } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";

interface ChatInputProps {
  input: string;
  isLoading: boolean;
  suggestedPrompts?: string[];
  onInputChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onStop: () => void;
}

export function ChatInput({
  input,
  isLoading,
  suggestedPrompts,
  onInputChange,
  onSubmit,
  onStop,
}: ChatInputProps) {
  return (
    <div className="shrink-0 border-t border-gray-200 bg-white p-4">
      {/* Suggested prompts */}
      {suggestedPrompts && suggestedPrompts.length > 0 && (
        <div className="mx-auto mb-3 max-w-3xl">
          <p className="mb-2 text-xs font-medium text-gray-400">
            Try asking:
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                onClick={() => {
                  // Programmatically submit the prompt
                  const fakeEvent = {
                    target: { value: prompt },
                  } as ChangeEvent<HTMLTextAreaElement>;
                  onInputChange(fakeEvent);
                  // Defer the submit to next tick so the state updates
                  setTimeout(() => {
                    const form = document.getElementById(
                      "chat-form"
                    ) as HTMLFormElement;
                    if (form) form.requestSubmit();
                  }, 0);
                }}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        id="chat-form"
        onSubmit={onSubmit}
        className="mx-auto flex max-w-3xl items-end gap-2"
      >
        <textarea
          value={input}
          onChange={onInputChange}
          placeholder="Ask about the case, policy criteria, or generate an appeal letter..."
          rows={1}
          className="flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const form = e.currentTarget.form;
              if (form) form.requestSubmit();
            }
          }}
        />
        {isLoading ? (
          <button
            type="button"
            onClick={onStop}
            className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100"
            aria-label="Stop generating"
          >
            <Square size={16} />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="flex size-10 items-center justify-center rounded-xl bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        )}
      </form>
      <p className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-gray-400">
        Review all clinical claims before submission. This assistant does not submit appeals.
      </p>
    </div>
  );
}
