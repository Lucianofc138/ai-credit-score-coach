"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useEffect, useState, useMemo } from "react";
import Markdown from "react-markdown";
import type { FinancialSnapshot } from "@/types/financialSnapshot";
import type { FullAnalysis } from "@/lib/schemas/analysis";

type Props = {
  snapshot: FinancialSnapshot;
  analysis: FullAnalysis;
  pendingQuestion?: string | null;
  onQuestionSent?: () => void;
};

function getTextContent(parts: Array<{ type: string; text?: string }>): string {
  return parts
    .filter((p) => p.type === "text" && p.text)
    .map((p) => p.text)
    .join("");
}

const SUGGESTED_QUESTIONS = [
  "Should I pay off my highest balance or highest interest card first?",
  "How does closing a card affect my score?",
  "What's the fastest way to improve my score?",
];

export function ChatPanel({ snapshot, analysis, pendingQuestion, onQuestionSent }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState("");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { snapshot, analysis },
      }),
    [snapshot, analysis],
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
  });

  const isLoading = status === "streaming" || status === "submitted";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (pendingQuestion && !isLoading) {
      sendMessage({ text: pendingQuestion });
      onQuestionSent?.();
    }
  }, [pendingQuestion, isLoading, sendMessage, onQuestionSent]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || isLoading) return;
    setInputValue("");
    sendMessage({ text });
  }

  function handleSuggestion(q: string) {
    if (isLoading) return;
    sendMessage({ text: q });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-surface-border mb-3">
        <div className="w-2 h-2 rounded-full bg-emerald-400" />
        <h3 className="text-sm font-semibold text-text-primary">Warren</h3>
        <span className="text-xs text-text-muted ml-auto">
          Your AI Credit Coach
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="space-y-3 py-4">
            <span className="text-xs font-medium text-brand-400 block mb-1">
              Warren
            </span>
            <p className="text-sm text-text-secondary leading-relaxed">
              Hey {snapshot.name.split(" ")[0]}! I&apos;m <span className="font-semibold text-text-primary">Warren</span>, your AI credit coach. I&apos;ve reviewed your full profile and put together a plan to help you <span className="italic">{snapshot.goal.toLowerCase()}</span>.
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              Feel free to ask me anything — whether it&apos;s about a specific action, a strategy you&apos;re curious about, or just where to start.
            </p>
            <p className="text-xs text-text-muted mt-1">
              Here are some ideas:
            </p>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSuggestion(q)}
                  className="block w-full text-left text-xs text-text-secondary hover:text-text-primary bg-surface hover:bg-surface-hover rounded-lg px-3 py-2 transition-colors cursor-pointer border border-surface-border"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const text = getTextContent(msg.parts as Array<{ type: string; text?: string }>);
          if (!text && msg.role === "assistant") return null;

          return (
            <div
              key={msg.id}
              className={`text-sm ${
                msg.role === "user"
                  ? "ml-8 bg-brand-600/20 text-text-primary rounded-xl rounded-br-sm px-3 py-2"
                  : "mr-4 text-text-secondary leading-relaxed"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="text-xs font-medium text-brand-400 block mb-1">
                  Warren
                </span>
              )}
              {msg.role === "assistant" ? (
                <div className="prose prose-invert prose-xs max-w-none [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-4 [&_ul]:pl-4 [&_li]:my-0.5 [&_p]:my-1 [&_strong]:text-text-primary">
                  <Markdown>{text}</Markdown>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{text}</div>
              )}
            </div>
          );
        })}

        {isLoading && (messages.length === 0 || (() => {
          const last = messages[messages.length - 1];
          return last?.role === "user" || getTextContent((last?.parts ?? []) as Array<{ type: string; text?: string }>) === "";
        })()) && (
          <div className="text-sm text-text-muted">
            <span className="text-xs font-medium text-brand-400 block mb-1">
              Warren
            </span>
            <span className="inline-flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 px-1">
            Something went wrong. Try sending your message again.
          </p>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="mt-3 pt-3 border-t border-surface-border"
      >
        <div className="flex gap-2">
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question..."
            disabled={isLoading}
            className="flex-1 rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="rounded-lg bg-brand-600 hover:bg-brand-500 disabled:opacity-30 disabled:cursor-default px-3 py-2 transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
