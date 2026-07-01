import React from "react";
import { Scale, History, Sparkles } from "lucide-react";

interface HeaderProps {
  onToggleHistory: () => void;
  savedCount: number;
}

export default function Header({ onToggleHistory, savedCount }: HeaderProps) {
  return (
    <header className="border-b border-[#2A2A2A] bg-[#0A0A0A] sticky top-0 z-30 px-6 py-6 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none italic uppercase text-white">
            The Tie<span className="text-[#00FF41]">breaker</span>
          </h1>
          <p className="text-[#666] mt-2 font-mono text-[10px] sm:text-xs uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00FF41]" /> AI-Driven Conflict Resolution Engine v2.4
          </p>
        </div>

        <div className="flex items-center gap-4 text-right self-stretch sm:self-auto justify-between sm:justify-end">
          <div className="hidden xs:block">
            <div className="bg-[#00FF41] text-black text-[10px] font-bold px-2.5 py-1 mb-1.5 inline-block uppercase tracking-wider">
              STATUS: ONLINE
            </div>
            <div className="text-[11px] text-white/50 font-serif italic">Neutral Conflict Resolution</div>
          </div>

          <button
            onClick={onToggleHistory}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-black bg-[#00FF41] hover:bg-white border-none transition-all cursor-pointer relative"
          >
            <History className="w-3.5 h-3.5" />
            <span>Vault</span>
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-white text-black text-[9px] font-mono font-black w-5 h-5 rounded-none flex items-center justify-center border border-black">
                {savedCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

