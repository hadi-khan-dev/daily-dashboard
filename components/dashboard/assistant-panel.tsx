"use client";

import { FormEvent, useRef, useState } from "react";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buildAssistantContext } from "@/lib/assistant/context";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/lib/types";

const SUGGESTIONS = [
  "What do I have planned today?",
  "What are my upcoming appointments this month?",
  "What tasks did I miss yesterday?",
  "How are my habits going today?",
];

type Message = {
  role: "user" | "assistant";
  content: string;
};

type AssistantPanelProps = {
  data: DashboardData;
};

export function AssistantPanel({ data }: AssistantPanelProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const context = buildAssistantContext(data);
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, context }),
      });

      const json = (await res.json()) as { answer?: string; error?: string };

      if (!res.ok) {
        throw new Error(json.error ?? "Request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: json.answer ?? "No response." },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: msg },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: "smooth",
        });
      });
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-12 items-center gap-2 border border-[var(--border-gold)] bg-[var(--forest)] px-4 text-[var(--gold-light)] shadow-lg transition-all hover:bg-[var(--moss)]",
          open && "pointer-events-none opacity-0"
        )}
        aria-label="Open AI assistant"
      >
        <Sparkles className="h-4 w-4" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide">Ask AI</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6">
          <button
            type="button"
            className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-label="Close assistant"
          />
          <div
            className="vintage-card lux-frame relative flex h-[min(520px,85vh)] w-full max-w-md flex-col rounded-sm"
            role="dialog"
            aria-label="AI Assistant"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-[var(--brass)]" />
                <h2 className="font-display text-lg font-medium text-[var(--charcoal)]">
                  Assistant
                </h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
            >
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-[var(--stone)]">
                    Ask about your tasks, schedule, calendar, or habits. I only
                    use what&apos;s in your dashboard.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => ask(s)}
                        className="border border-[var(--border-subtle)] bg-[var(--parchment)]/60 px-2.5 py-1.5 text-left text-[11px] text-[var(--mahogany)] transition-colors hover:border-[var(--border-gold)] hover:bg-[var(--cream)]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "max-w-[92%] rounded-sm px-3 py-2 text-sm leading-relaxed",
                      m.role === "user"
                        ? "ml-auto border border-[var(--forest)]/20 bg-[var(--forest)]/10 text-[var(--charcoal)]"
                        : "border border-[var(--border-subtle)] bg-[var(--parchment)]/80 text-[var(--charcoal)]"
                    )}
                  >
                    {m.content}
                  </div>
                ))
              )}
              {loading && (
                <div className="flex items-center gap-2 text-sm text-[var(--stone)]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex gap-2 border-t border-[var(--border)] p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your day..."
                className="flex-1 rounded-sm border border-[var(--border)] bg-[var(--parchment)]/80 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[var(--forest)]/40"
                disabled={loading}
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
