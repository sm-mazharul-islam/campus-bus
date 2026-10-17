"use client";

import React, { useRef, useEffect } from "react";
import { Send } from "lucide-react";

interface StudentAiChatProps {
  chatMessages: Array<{ sender: "user" | "ai"; text: string }>;
  currentInput: string;
  setCurrentInput: (val: string) => void;
  isChatLoading: boolean;
  onSendChat: (e: React.FormEvent) => Promise<void>;
}

export default function StudentAiChat({
  chatMessages,
  currentInput,
  setCurrentInput,
  isChatLoading,
  onSendChat,
}: StudentAiChatProps) {
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  return (
    <div className="glass-panel rounded-2xl border border-white/5 h-[500px] flex flex-col overflow-hidden">
      {/* Chat Title */}
      <div className="p-4 bg-slate-950/40 border-b border-white/5 flex items-center gap-2.5">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <div>
          <h4 className="font-bold text-white text-sm">Interactive AI Schedule Chat</h4>
          <p className="text-[10px] text-slate-400">
            Ask about Nathullabad route, Bus 12 status, schedules, and active locations
          </p>
        </div>
      </div>

      {/* Chat Message list */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
        {chatMessages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === "user" ? "self-end items-end" : "self-start items-start"
            }`}
          >
            <div
              className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-[#003087] text-white border border-[#D4AF37]/30 rounded-tr-none shadow-md"
                  : "bg-slate-900 text-slate-200 border border-white/5 rounded-tl-none"
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 uppercase tracking-widest font-mono">
              {msg.sender === "user" ? "You" : "AI"}
            </span>
          </div>
        ))}
        {isChatLoading && (
          <div className="self-start flex flex-col max-w-[80%] items-start">
            <div className="bg-slate-900 border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none text-xs flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-100" />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-200" />
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={onSendChat} className="p-3 bg-slate-950/60 border-t border-white/5 flex gap-2">
        <input
          type="text"
          placeholder="Ask e.g. 'Show schedules of Nathullabad Route'..."
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          disabled={isChatLoading}
          className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]/50 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isChatLoading || !currentInput.trim()}
          className="bg-[#003087] hover:bg-[#00205c] border border-[#D4AF37]/45 text-white p-2.5 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
