"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Send, Lock } from "lucide-react";
import { ChatMessage, Companion } from "@/data/companions";
import { maskSensitiveText } from "@/lib/utils";

interface MaskedChatViewProps {
  companions: Companion[];
  chats: Record<string, ChatMessage[]>;
  initialCompanionId?: string | null;
  onSendMessage: (companionId: string, msg: ChatMessage) => void;
}

export function MaskedChatView({
  companions,
  chats,
  initialCompanionId,
  onSendMessage,
}: MaskedChatViewProps) {
  const activeCompanions = companions.filter(
    (c) => Boolean(chats[c.id]) || c.id === initialCompanionId
  );
  const [selectedId, setSelectedId] = useState(
    initialCompanionId || activeCompanions[0]?.id || companions[0]?.id || ""
  );
  const [draft, setDraft] = useState("");
  const [maskNotice, setMaskNotice] = useState(false);
  const [syncedMessages, setSyncedMessages] = useState<ChatMessage[] | null>(null);

  useEffect(() => {
    if (initialCompanionId) {
      setSelectedId(initialCompanionId);
    }
  }, [initialCompanionId]);

  const selectedCompanion =
    companions.find((c) => c.id === selectedId) ?? activeCompanions[0] ?? null;
  const messages = syncedMessages ?? (selectedId ? chats[selectedId] ?? [] : []);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    const sync = async () => {
      try {
        const res = await fetch(`/api/chat?companionId=${selectedId}`);
        const data = await res.json();
        if (active && Array.isArray(data.messages)) {
          setSyncedMessages(data.messages);
        }
      } catch {
        // Ignore transient sync error
      }
    };
    sync();
    const timer = setInterval(sync, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selectedId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const { masked, didMask } = maskSensitiveText(trimmed);
    if (didMask) {
      setMaskNotice(true);
      setTimeout(() => setMaskNotice(false), 3500);
    }

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: masked,
      time: "Just now",
    };

    onSendMessage(selectedId, msg);
    setSyncedMessages((prev) => [...(prev ?? messages), msg]);
    setDraft("");

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companionId: selectedId, text: trimmed }),
    }).catch(() => {});
  };

  if (!selectedCompanion) {
    return (
      <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-2xs">
        <Shield className="mx-auto h-8 w-8 text-[#4F46E5]" />
        <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
          No Active Meetup Chats Yet
        </h3>
        <p className="mt-1 text-xs text-[#475569]">
          Book a verified companion to unlock in-app masked chat (numbers &amp; handles auto-blocked).
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-11rem)] flex-col pb-4">
      {/* Companion Switcher */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3">
        {activeCompanions.map((comp) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => setSelectedId(comp.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              selectedId === comp.id
                ? "border-[#0F172A] bg-[#0F172A] text-white"
                : "border-[#0F172A]/10 bg-white text-[#0F172A]"
            }`}
          >
            <img
              src={comp.photos[0]}
              alt={comp.name}
              className="h-5 w-5 rounded-full object-cover"
            />
            {comp.name.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Masked Chat Container */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-[#0F172A]/8 bg-white shadow-xs">
        {/* Safety Header */}
        <div className="flex items-center justify-between border-b border-[#0F172A]/8 bg-[#E6F7F5]/70 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <img
              src={selectedCompanion.photos[0]}
              alt={selectedCompanion.name}
              className="h-8 w-8 rounded-full object-cover"
            />
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                {selectedCompanion.name}
              </p>
              <p className="flex items-center gap-1 text-[10px] font-medium text-[#0D9488]">
                <Lock className="h-2.5 w-2.5" />
                In-App Masked Chat • Numbers Blocked
              </p>
            </div>
          </div>
          <Shield className="h-4 w-4 text-[#0D9488]" />
        </div>

        {/* Messages */}
        <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m) =>
            m.sender === "system" ? (
              <div
                key={m.id}
                className="mx-auto max-w-xs rounded-2xl bg-[#EEF1F6] px-3.5 py-2 text-center text-[11px] leading-relaxed text-[#475569]"
              >
                {m.text}
              </div>
            ) : (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "rounded-br-sm bg-[#4F46E5] text-white"
                      : "rounded-bl-sm bg-[#EEF1F6] text-[#0F172A]"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 text-[10px] text-[#64748B]">{m.time}</span>
              </div>
            )
          )}
        </div>

        {/* Auto-Mask Notice */}
        {maskNotice && (
          <div className="bg-[#EEF2FF] px-4 py-1.5 text-center text-[11px] font-medium text-[#3730A3]">
            Phone numbers, @handles, UPI &amp; links were auto-masked to protect your privacy.
          </div>
        )}

        {/* Icebreaker Prompts */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#0F172A]/6 bg-[#F7F8FA]/80 px-3 py-2">
          {[
            "Hey! Best coffee spot near you?",
            "What movies or shows do you enjoy?",
            "Are you free at our public venue?",
            "Weekend city walk plan?",
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setDraft(prompt)}
              className="shrink-0 rounded-full border border-[#4F46E5]/20 bg-white px-2.5 py-1 text-[11px] font-medium text-[#4F46E5] transition hover:bg-[#EEF2FF]"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-[#0F172A]/8 p-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message (try typing a 10-digit number to test masking)..."
            className="flex-1 rounded-2xl bg-[#EEF1F6] px-3.5 py-2.5 text-xs text-[#0F172A] outline-none placeholder:text-[#64748B]"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.92 }}
            aria-label="Send message"
            className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#4F46E5] text-white shadow-sm"
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
