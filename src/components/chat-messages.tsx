import type { Message } from "ai";
import { Bot, User, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ToolCallDisplay } from "./tool-call-display";

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
            <Bot size={24} />
          </div>
          <h2 className="text-lg font-semibold text-gray-800">
            Appeal Letter Assistant
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            I can help you analyze the case packet, evaluate policy criteria against
            clinical evidence, and generate a defensible appeal letter. Try one of the
            suggested prompts below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="mx-auto max-w-3xl space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Loader2 size={14} className="animate-spin" />
            <span>Thinking...</span>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <Bot size={14} />
        </div>
      )}
      <div
        className={`max-w-[85%] ${
          isUser
            ? "rounded-2xl rounded-br-md bg-brand-500 px-4 py-2.5 text-white"
            : "space-y-3"
        }`}
      >
        {isUser ? (
          <p className="text-sm">{message.content}</p>
        ) : (
          <>
            {/* Render tool invocations and text parts */}
            {message.parts?.map((part, index) => {
              if (part.type === "tool-invocation") {
                return (
                  <ToolCallDisplay
                    key={`tool-${index}`}
                    toolInvocation={part.toolInvocation as {
                      toolName: string;
                      args: Record<string, unknown>;
                      state: string;
                      result?: unknown;
                    }}
                  />
                );
              }
              if (part.type === "text" && (part as { type: "text"; text: string }).text) {
                return (
                  <div
                    key={`text-${index}`}
                    className="prose prose-sm max-w-none prose-headings:text-gray-800 prose-p:text-gray-700 prose-strong:text-gray-800 prose-li:text-gray-700"
                  >
                    <ReactMarkdown>{(part as { type: "text"; text: string }).text}</ReactMarkdown>
                  </div>
                );
              }
              return null;
            })}
            {/* Fallback for messages without parts */}
            {(!message.parts || message.parts.length === 0) && message.content && (
              <div className="prose prose-sm max-w-none prose-headings:text-gray-800 prose-p:text-gray-700 prose-strong:text-gray-800 prose-li:text-gray-700">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )}
          </>
        )}
      </div>
      {isUser && (
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
          <User size={14} />
        </div>
      )}
    </div>
  );
}
