"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
  MapPin,
  Calendar,
  ArrowUpRight,
  RotateCcw,
  AlertCircle,
  Bot,
  User,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const QUICK_PROMPTS = [
  "I need 10 kg of good mango in Dhaka this month",
  "Recommend aromatic rice batches under 145 BDT/kg",
  "সুন্দরবনের খাঁটি মধু বা ঘি কোন ব্যাচে পাওয়া যাবে?",
  "Which harvest batches have the earliest harvest date?",
];

export default function AiAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am the KrishiHaat Harvest Assistant. Tell me what seasonal produce, district origin, quantity in kg, or budget in BDT you are looking for—in English or Bangla—and I will recommend live open harvest batches from verified farmer cooperatives.",
      recommendedBatches: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const sendPrompt = async (promptText) => {
    const clean = String(promptText || input || "").trim();
    if (!clean || thinking) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    const historyForApi = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);
    setErrorBanner("");

    try {
      const endpoint = user?.role === "user" ? "/ai/buyer-assist" : "/ai/chat";
      const res = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({
          message: clean,
          history: historyForApi,
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            res?.reply ||
            "Here are the closest open harvest batches currently available on KrishiHaat.",
          recommendedBatches: Array.isArray(res?.recommendedBatches)
            ? res.recommendedBatches
            : [],
          notice: res?.notice || "",
        },
      ]);
    } catch (err) {
      setErrorBanner(
        err?.message ||
          "The AI Harvest Assistant could not complete this request right now (the free-tier rate limit may have been reached). Please wait a moment and try again."
      );
    } finally {
      setThinking(false);
    }
  };

  const handleReset = () => {
    setErrorBanner("");
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Conversation cleared. Ask me about upcoming mangoes, lychees, Dinajpur rice, Sundarbans honey, river Hilsa, storage advice, or budget recommendations.",
        recommendedBatches: [],
      },
    ]);
  };

  return (
    <div className="kh-container py-10 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-500">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Google Gemini · Grounded in Live Inventory</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              KrishiHaat AI Harvest Assistant
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Ask in English or Bangla for seasonal produce recommendations, price
              comparisons, or household quantity planning backed by real open batches.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="kh-btn-secondary self-start sm:self-auto py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Reset chat</span>
          </button>
        </div>

        {/* Quick Prompt Suggestions */}
        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendPrompt(q)}
              disabled={thinking}
              className="rounded-xl border border-line bg-surface px-3 py-1.5 text-xs text-ink-soft hover:border-brand-500/40 hover:text-ink disabled:opacity-50 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Window */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="max-h-[540px] min-h-[380px] space-y-5 overflow-y-auto p-5 sm:p-6">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isUser
                        ? "bg-brand-500 text-white dark:text-[#09120B]"
                        : "bg-brand-50 text-brand-500"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Bot className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </span>

                  <div
                    className={`max-w-[85%] space-y-3 ${
                      isUser ? "items-end text-right" : ""
                    }`}
                  >
                    <div
                      className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-relaxed whitespace-pre-line ${
                        isUser
                          ? "bg-brand-500 text-white dark:text-[#09120B] font-medium"
                          : "border border-line bg-canvas text-ink"
                      }`}
                    >
                      {msg.content}
                    </div>

                    {msg.notice && (
                      <p className="text-[11px] text-ink-muted">{msg.notice}</p>
                    )}

                    {/* Grounded Live Batch Cards */}
                    {!isUser &&
                      Array.isArray(msg.recommendedBatches) &&
                      msg.recommendedBatches.length > 0 && (
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-1">
                          {msg.recommendedBatches.map((b) => (
                            <Link
                              key={b._id}
                              href={`/batches/${b._id}`}
                              className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-3 hover:border-brand-500/50 transition-colors text-left"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                                  <span className="truncate font-medium text-brand-500">
                                    {b.cropName}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 shrink-0">
                                    <MapPin className="h-3 w-3" />
                                    {b.district}
                                  </span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-xs font-semibold text-ink group-hover:text-brand-500">
                                  {b.title}
                                </p>
                              </div>

                              <div className="mt-3 border-t border-line pt-2 flex items-center justify-between text-xs">
                                <span className="font-mono font-semibold text-ink tabular-nums">
                                  {formatBDT(b.pricePerKg)}/kg
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-brand-500">
                                  <span>Order</span>
                                  <ArrowUpRight className="h-3 w-3" />
                                </span>
                              </div>
                              <p className="mt-1 flex items-center gap-1 text-[10px] text-ink-muted">
                                <Calendar className="h-2.5 w-2.5" />
                                <span>
                                  {formatDate(b.harvestDate)} · {b.availableKg} kg left
                                </span>
                              </p>
                            </Link>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              );
            })}

            {thinking && (
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                  <Bot className="h-4 w-4 animate-pulse" strokeWidth={1.75} />
                </span>
                <div className="rounded-2xl border border-line bg-canvas px-4 py-3 text-xs text-ink-soft">
                  Checking live cooperative harvest batches on KrishiHaat...
                </div>
              </div>
            )}

            {errorBanner && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorBanner}</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex items-center gap-2.5 border-t border-line bg-canvas p-3.5 sm:p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about mangoes, aromatic rice, honey, storage, or BDT budget..."
              className="kh-input flex-1"
              disabled={thinking}
            />
            <button
              type="submit"
              disabled={thinking || !input.trim()}
              className="kh-btn-primary px-4 py-2.5"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
